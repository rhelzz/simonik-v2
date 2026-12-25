<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ScopesStudentsByRole;
use App\Models\AspekProduktif;
use App\Models\Attendance;
use App\Models\Classes;
use App\Models\Departemen;
use App\Models\Evaluation;
use App\Models\Setting;
use App\Models\SidangResult;
use App\Models\SidangScore;
use App\Models\Student;
use App\Models\User;
use App\Services\QrCodeGenerator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Rapor Digital: kompilasi nilai teknis/non-teknis + sidang + rekap absen/jurnal
 * menjadi dokumen siap cetak (print-to-PDF) ber-QR keaslian. Admin/kaprog/wakasek
 * dapat melihat semua siswa dalam cakupannya; siswa hanya rapornya sendiri.
 */
class RaporController extends Controller
{
    use ScopesStudentsByRole;

    public function __construct(
        private readonly QrCodeGenerator $qr,
    ) {}

    /**
     * Layer 1 — daftar jurusan yang memuat siswa (aktif) dalam cakupan role.
     */
    public function index(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->hasRole('siswa')) {
            $student = $user->students;
            abort_if($student === null, 404);

            return redirect()->route('rapor.show', $student->id);
        }

        $counts = $this->scopedStudents($user)
            ->where('archived', false)
            ->selectRaw('departemen_id, count(*) as total')
            ->groupBy('departemen_id')
            ->pluck('total', 'departemen_id');

        $departemens = Departemen::query()
            ->whereIn('id', $counts->keys())
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Departemen $departemen): array => [
                'id' => $departemen->id,
                'name' => $departemen->name,
                'students' => (int) $counts->get($departemen->id, 0),
            ]);

        return Inertia::render('rapor/index', [
            'departemens' => $departemens,
            'scopeLabel' => $this->scopeLabel($user),
        ]);
    }

    /**
     * Layer 2 — daftar kelas (dalam satu jurusan) yang memuat siswa dalam cakupan.
     */
    public function classes(Request $request, Departemen $departemen): Response
    {
        /** @var User $user */
        $user = $request->user();

        $counts = $this->scopedStudents($user)
            ->where('archived', false)
            ->where('departemen_id', $departemen->id)
            ->selectRaw('class_id, count(*) as total')
            ->groupBy('class_id')
            ->pluck('total', 'class_id');

        $classes = Classes::query()
            ->whereIn('id', $counts->keys())
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Classes $class): array => [
                'id' => $class->id,
                'name' => $class->name,
                'students' => (int) $counts->get($class->id, 0),
            ]);

        return Inertia::render('rapor/classes', [
            'departemen' => ['id' => $departemen->id, 'name' => $departemen->name],
            'classes' => $classes,
        ]);
    }

    /**
     * Layer 3 — daftar murid (dalam satu kelas) untuk memilih rapor yang dicetak.
     */
    public function students(Request $request, Classes $class): Response
    {
        /** @var User $user */
        $user = $request->user();

        $search = trim((string) $request->query('search', ''));

        $scoped = $this->scopedStudents($user)
            ->where('archived', false)
            ->where('class_id', $class->id);

        $students = $scoped
            ->with(['industries:id,name'])
            ->withAvg('evaluations as avg_score', 'score')
            ->when($search !== '', fn (Builder $query) => $query->where(
                fn (Builder $q) => $q->where('name', 'like', "%{$search}%")
                    ->orWhere('nis', 'like', "%{$search}%"),
            ))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(function (Student $student): array {
                $rawAvg = $student->getAttribute('avg_score');
                $avg = $rawAvg === null ? null : (int) round((float) $rawAvg);

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'nis' => $student->nis,
                    'industry' => $student->industries?->name,
                    'avg' => $avg,
                    'grade' => Evaluation::gradeFor($avg),
                    'eligible' => $student->status_pkl === 'selesai',
                ];
            });

        $class->loadMissing('departemens:id,name');

        return Inertia::render('rapor/students', [
            'departemen' => $class->departemens
                ? ['id' => $class->departemens->id, 'name' => $class->departemens->name]
                : null,
            'class' => ['id' => $class->id, 'name' => $class->name],
            'students' => $students,
            'filters' => ['search' => $search],
        ]);
    }

    /**
     * Rapor lengkap satu siswa siap cetak.
     */
    public function show(Request $request, Student $student): Response
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->hasRole('siswa')) {
            abort_unless($student->user_id === (int) $user->id, 403);
        } else {
            abort_unless($this->scopedStudents($user)->whereKey($student->id)->exists(), 403);
        }

        $student->loadMissing([
            'classes:id,name',
            'industries:id,name,logo_path,pembimbing_id,teacher_id',
            'industries.pembimbingNormatif:id,name',
            'industries.teachers:id,name',
            'teachers:id,name',
            'departements:id,name',
            'pkl_period:id,name_period',
        ]);

        $aspects = AspekProduktif::query()
            ->orderBy('no')
            ->orderBy('id')
            ->get(['id', 'category', 'no', 'kemampuan']);

        $scores = $student->evaluations()->get(['aspek_produktif_id', 'score', 'technical_label'])->keyBy('aspek_produktif_id');

        $teknis = $this->aspectRows($aspects, $scores, AspekProduktif::CATEGORY_TEKNIS);
        $nonTeknis = $this->aspectRows($aspects, $scores, AspekProduktif::CATEGORY_NON_TEKNIS);

        $sidang = $this->sidang($student);

        $avgTeknis = $this->average(array_column($teknis, 'score'));
        $avgNonTeknis = $this->average(array_column($nonTeknis, 'score'));
        $avgSidang = $sidang['average'];
        unset($sidang['average']);

        $components = array_values(array_filter(
            [$avgTeknis, $avgNonTeknis, $avgSidang],
            fn (?int $value): bool => $value !== null,
        ));
        $final = $components === [] ? null : (int) round(array_sum($components) / \count($components));

        $setting = Setting::query()->first(['logo', 'favicon']);
        $schoolLogoUrl = $setting?->logo
            ? asset('/storage/'.ltrim($setting->logo, '/'))
            : ($setting?->favicon ? asset($setting->favicon) : null);

        $teacherName = $student->teachers->name ?? $student->industries?->teachers?->name;
        $pembimbingName = $student->industries?->pembimbingNormatif?->name;

        return Inertia::render('rapor/show', [
            'pembimbingSignatureUrl' => $this->resolvePembimbingSignatureUrl($student),
            'schoolLogoUrl' => $schoolLogoUrl,
            'industryLogoUrl' => $student->industries?->logoUrl,
            'signatories' => [
                'teacherName' => $teacherName,
                'pembimbingName' => $pembimbingName,
            ],
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'nis' => $student->nis,
                'class' => $student->classes?->name,
                'department' => $student->departements?->name,
                'industry' => $student->industries?->name,
                'period' => $student->pkl_period?->name_period,
                'startLabel' => $student->pkl_start?->locale('id')->translatedFormat('d F Y'),
                'endLabel' => $student->pkl_end?->locale('id')->translatedFormat('d F Y'),
                'eligible' => $student->status_pkl === 'selesai',
            ],
            'teknis' => $teknis,
            'nonTeknis' => $nonTeknis,
            'sidang' => $sidang,
            'attendance' => $this->attendanceRecap($student),
            'summary' => [
                'final' => $final,
                'grade' => Evaluation::gradeFor($final),
                'qualification' => Evaluation::qualificationFor($final),
            ],
            'qr' => $this->qr->verificationQr($student),
            'printedAt' => Carbon::now()->locale('id')->translatedFormat('d F Y'),
            'printedYear' => Carbon::now()->year,
        ]);
    }

    /**
     * Halaman cetak / unduh PDF massal Penilaian PKL untuk seluruh siswa
     * dalam cakupan role (dan filter jurusan/kelas opsional).
     */
    public function bulkPrint(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        abort_if($user->hasAnyRole(['siswa', 'orangtua']), 403);

        $departemenId = $request->integer('departemen_id') ?: null;
        $classId = $request->integer('class_id') ?: null;

        $students = $this->scopedStudents($user)
            ->when($departemenId !== null, fn ($query) => $query->where('departemen_id', $departemenId))
            ->when($classId !== null, fn ($query) => $query->where('class_id', $classId))
            ->with([
                'classes:id,name',
                'industries:id,name,logo_path,pembimbing_id,teacher_id',
                'industries.pembimbingNormatif:id,name',
                'industries.teachers:id,name',
                'teachers:id,name',
                'departements:id,name',
                'pkl_period:id,name_period',
                'evaluations:id,student_id,aspek_produktif_id,score,technical_label',
                'attendanceRecap',
                'attendances:id,user_id,date,status,arrivalTime,departureTime',
            ])
            ->orderBy('name')
            ->get();

        $aspects = AspekProduktif::query()
            ->orderBy('no')
            ->orderBy('id')
            ->get(['id', 'category', 'no', 'kemampuan']);

        $setting = Setting::query()->first(['logo', 'favicon']);
        $schoolLogoUrl = $setting?->logo
            ? asset('/storage/'.ltrim($setting->logo, '/'))
            : ($setting?->favicon ? asset($setting->favicon) : null);

        $industryIds = $students->pluck('industri_id')->filter()->unique()->all();
        $signaturesByIndustry = $industryIds === []
            ? collect()
            : User::query()
                ->whereNotNull('signature_path')
                ->whereHas('pembimbing.industry', fn ($q) => $q->whereIn('id', $industryIds))
                ->with('pembimbing.industry:id,pembimbing_id')
                ->get(['id', 'signature_path'])
                ->mapWithKeys(function (User $u): array {
                    $industryId = $u->pembimbing?->industry?->id;

                    return $industryId ? [$industryId => '/storage/'.ltrim((string) $u->signature_path, '/')] : [];
                });

        $printedYear = (int) now()->format('Y');

        $items = $students->map(function (Student $student) use ($aspects, $schoolLogoUrl, $signaturesByIndustry, $printedYear): array {
            $scores = $student->evaluations->keyBy('aspek_produktif_id');
            $teknis = $this->aspectRows($aspects, $scores, AspekProduktif::CATEGORY_TEKNIS);
            $nonTeknis = $this->aspectRows($aspects, $scores, AspekProduktif::CATEGORY_NON_TEKNIS);

            $recap = $student->attendanceRecap;
            if ($recap !== null) {
                $attendance = [
                    'hadir' => $recap->hadir,
                    'izin' => $recap->izin,
                    'sakit' => $recap->sakit,
                    'alpha' => $recap->alpha,
                ];
            } else {
                $attendance = [
                    'hadir' => $student->attendances
                        ->filter(fn (Attendance $att): bool => $att->countsAsPresent())
                        ->unique(fn (Attendance $att): string => $att->date->toDateString())
                        ->count(),
                    'izin' => $student->attendances
                        ->filter(fn (Attendance $att): bool => mb_strtolower((string) $att->status) === 'izin')
                        ->count(),
                    'sakit' => $student->attendances
                        ->filter(fn (Attendance $att): bool => mb_strtolower((string) $att->status) === 'sakit')
                        ->count(),
                    'alpha' => $student->attendances
                        ->filter(fn (Attendance $att): bool => mb_strtolower((string) $att->status) === 'alpha')
                        ->count(),
                ];
            }

            return [
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'nis' => $student->nis,
                    'class' => $student->classes?->name,
                    'department' => $student->departements?->name,
                    'industry' => $student->industries?->name,
                    'period' => $student->pkl_period?->name_period,
                    'startLabel' => $student->pkl_start?->locale('id')->translatedFormat('d F Y'),
                    'endLabel' => $student->pkl_end?->locale('id')->translatedFormat('d F Y'),
                ],
                'teknis' => $teknis,
                'nonTeknis' => $nonTeknis,
                'attendance' => $attendance,
                'printedYear' => $printedYear,
                'pembimbingSignatureUrl' => $student->industri_id
                    ? ($signaturesByIndustry->get($student->industri_id) ?? null)
                    : null,
                'schoolLogoUrl' => $schoolLogoUrl,
                'industryLogoUrl' => $student->industries?->logoUrl,
                'signatories' => [
                    'teacherName' => $student->teachers->name ?? $student->industries?->teachers?->name,
                    'pembimbingName' => $student->industries?->pembimbingNormatif?->name,
                ],
            ];
        })->all();

        return Inertia::render('rapor/bulk-print', [
            'items' => $items,
            'studentCount' => $students->count(),
            'filters' => [
                'departemen_id' => $departemenId ? (string) $departemenId : '',
                'class_id' => $classId ? (string) $classId : '',
            ],
        ]);
    }

    /**
     * Baris nilai satu kategori aspek (teknis/non-teknis).
     *
     * @param  Collection<int, AspekProduktif>  $aspects
     * @param  Collection<int|string, Evaluation>  $scores
     * @return array<int, array<string, mixed>>
     */
    private function aspectRows(Collection $aspects, Collection $scores, string $category): array
    {
        return $aspects
            ->where('category', $category)
            ->values()
            ->map(function (AspekProduktif $aspek) use ($scores): array {
                $evaluation = $scores->get($aspek->id);
                $score = $evaluation?->score === null ? null : (int) $evaluation->score;

                return [
                    'id' => $aspek->id,
                    'no' => $aspek->no,
                    'kemampuan' => $evaluation !== null && $evaluation->technical_label !== null
                        ? $evaluation->technical_label
                        : $aspek->kemampuan,
                    'score' => $score,
                    'grade' => Evaluation::gradeFor($score),
                    'qualification' => Evaluation::qualificationFor($score),
                ];
            })
            ->all();
    }

    /**
     * Nilai sidang siswa: daftar aspek + nilai, penguji, status, dan rata-rata.
     *
     * @return array<string, mixed>
     */
    private function sidang(Student $student): array
    {
        $rows = SidangScore::query()
            ->where('student_id', $student->id)
            ->with('aspect:id,nama_aspek')
            ->get()
            ->map(fn (SidangScore $row): array => [
                'aspek' => $row->aspect->nama_aspek,
                'nilai' => $row->nilai,
                'grade' => Evaluation::gradeFor($row->nilai),
            ])
            ->all();

        $result = SidangResult::query()->where('student_id', $student->id)->first();

        return [
            'scores' => $rows,
            'penguji1' => $result?->penguji_1,
            'penguji2' => $result?->penguji_2,
            'deskripsi' => $result?->deskripsi,
            'status' => $result?->status,
            'average' => $this->average(array_column($rows, 'nilai')),
        ];
    }

    private function resolvePembimbingSignatureUrl(Student $student): ?string
    {
        if (! $student->industri_id) {
            return null;
        }

        $path = User::query()
            ->whereNotNull('signature_path')
            ->whereHas('pembimbing.industry', fn ($q) => $q->whereKey($student->industri_id))
            ->value('signature_path');

        return $path ? '/storage/'.ltrim($path, '/') : null;
    }

    /**
     * Rekap kehadiran per status untuk seorang siswa (via attendanceRecap bila
     * sudah disesuaikan lewat import Excel, selain itu dihitung dari tabel attendances).
     *
     * @return array{hadir: int, izin: int, sakit: int, alpha: int}
     */
    private function attendanceRecap(Student $student): array
    {
        $recap = $student->attendanceRecap()->first();
        if ($recap !== null) {
            return [
                'hadir' => $recap->hadir,
                'izin' => $recap->izin,
                'sakit' => $recap->sakit,
                'alpha' => $recap->alpha,
            ];
        }

        $userId = (int) $student->user_id;

        /** @var Collection<string, int> $counts */
        $counts = Attendance::query()
            ->where('user_id', $userId)
            ->selectRaw('LOWER(status) as s, count(*) as c')
            ->groupBy('s')
            ->pluck('c', 's');

        $hadir = Attendance::query()
            ->where('user_id', $userId)
            ->countedPresent()
            ->count();
        $izin = (int) $counts->get('izin', 0);
        $sakit = (int) $counts->get('sakit', 0);
        $alpha = (int) $counts->get('alpha', 0);

        return [
            'hadir' => $hadir,
            'izin' => $izin,
            'sakit' => $sakit,
            'alpha' => $alpha,
        ];
    }

    /**
     * Rata-rata (dibulatkan) dari nilai non-null; null bila tak ada nilai.
     *
     * @param  array<int, int|null>  $values
     */
    private function average(array $values): ?int
    {
        $present = array_values(array_filter($values, fn (?int $value): bool => $value !== null));

        if ($present === []) {
            return null;
        }

        return (int) round(array_sum($present) / \count($present));
    }
}
