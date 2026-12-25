<?php

namespace App\Http\Controllers;

use App\Http\Requests\CertificateRequest;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Classes;
use App\Models\Departemen;
use App\Models\Student;
use App\Models\User;
use App\Services\QrCodeGenerator;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Sertifikat per siswa: admin/kaprog dapat menugaskan satu atau lebih
 * sertifikat (memilih template) ke seorang siswa; siswa hanya melihat
 * miliknya sendiri dan hanya dapat mencetak setelah PKL berstatus selesai.
 */
class CertificateController extends Controller
{
    public function __construct(
        private readonly QrCodeGenerator $qr,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        // Siswa diarahkan langsung ke daftar sertifikat miliknya.
        if ($user->hasRole('siswa')) {
            $student = $user->students;
            abort_if($student === null, 404);

            return redirect()->route('certificates.show', $student->id);
        }

        $filters = $this->readFilters($request);
        $industryId = $this->ownedIndustryId($user);

        $baseQuery = $this->filteredStudentsQuery($user, $filters);

        $totalCount = (clone $baseQuery)->count();
        $eligibleCount = (clone $baseQuery)
            ->where('status_pkl', 'selesai')
            ->count();
        $belumCount = $totalCount - $eligibleCount;

        $students = (clone $baseQuery)
            ->when($filters['status'] === 'selesai', fn (Builder $query) => $query->where('status_pkl', 'selesai'))
            ->when($filters['status'] === 'belum', fn (Builder $query) => $query->where(
                fn (Builder $q) => $q->where('status_pkl', '!=', 'selesai')->orWhereNull('status_pkl'),
            ))
            ->withCount('certificates')
            ->with(['classes:id,name', 'industries:id,name'])
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Student $student): array => [
                'id' => $student->id,
                'name' => $student->name,
                'nis' => $student->nis,
                'class' => $student->classes?->name,
                'industry' => $student->industries?->name,
                'eligible' => $student->status_pkl === 'selesai',
                'certificatesCount' => $student->certificates_count,
            ]);

        $templatesQuery = CertificateTemplate::query()->orderBy('name');
        if ($industryId !== null) {
            $templatesQuery->where('scope', CertificateTemplate::SCOPE_INDUSTRY)
                ->where('industry_id', $industryId);
        }

        return Inertia::render('certificates/index', [
            'students' => $students,
            'filters' => [
                'search' => $filters['search'],
                'departemen_id' => $filters['departemen_id'] ? (string) $filters['departemen_id'] : '',
                'class_id' => $filters['class_id'] ? (string) $filters['class_id'] : '',
                'template_id' => $filters['template_id'] ? (string) $filters['template_id'] : '',
                'status' => $filters['status'],
            ],
            'filterOptions' => [
                'departemens' => Departemen::query()->orderBy('name')->get(['id', 'name']),
                'classes' => Classes::query()->orderBy('name')->get(['id', 'name', 'departemen_id']),
                'templates' => $templatesQuery->get(['id', 'name']),
            ],
            'statusCounts' => [
                'all' => $totalCount,
                'selesai' => $eligibleCount,
                'belum' => $belumCount,
            ],
            'eligibleCount' => $eligibleCount,
            'hasTemplates' => CertificateTemplate::query()->exists(),
        ]);
    }

    /**
     * Halaman cetak / unduh PDF massal untuk seluruh siswa yang sudah berstatus "selesai"
     * sesuai filter aktif (Jurusan, Kelas, Template, dan Pencarian).
     */
    public function bulkPrint(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        abort_if($user->hasRole('siswa'), 403);

        $filters = $this->readFilters($request);

        $eligibleStudents = $this->filteredStudentsQuery($user, $filters)
            ->where('status_pkl', 'selesai')
            ->with([
                'classes:id,name',
                'departements:id,name',
                'industries.pembimbingNormatif:id,name',
                'industries.teachers:id,name',
                'teachers:id,name',
                'pkl_period:id,start_period,end_period',
            ])
            ->orderBy('name')
            ->get();

        $this->stampGlobalTemplatesFor($eligibleStudents);

        $studentMap = $eligibleStudents->keyBy('id');
        $studentIds = $studentMap->keys()->all();

        $certificates = $studentIds === []
            ? collect()
            : Certificate::query()
                ->whereIn('student_id', $studentIds)
                ->whereHas('certificateTemplate')
                ->when(
                    $filters['template_id'] !== null,
                    fn (Builder $query) => $query->where('certificate_template_id', $filters['template_id']),
                )
                ->with('certificateTemplate')
                ->get()
                ->sortBy(fn (Certificate $cert): string => sprintf(
                    '%s-%010d',
                    mb_strtolower($studentMap->get($cert->student_id)->name ?? ''),
                    $cert->id,
                ))
                ->values();

        $items = $certificates->map(function (Certificate $certificate) use ($studentMap): array {
            /** @var Student $student */
            $student = $studentMap->get($certificate->student_id);
            /** @var CertificateTemplate $template */
            $template = $certificate->certificateTemplate;

            return [
                'id' => $certificate->id,
                'studentName' => $student->name,
                'studentNis' => $student->nis ?? '-',
                'studentClass' => $student->classes?->name,
                'title' => $certificate->title ?? $template->name,
                'template' => [
                    'background' => $template->background,
                    'anchors' => $this->resolveAnchors($template, $student),
                    'signature' => $this->resolveSignature($template, $student),
                ],
            ];
        })->all();

        return Inertia::render('certificates/bulk-print', [
            'items' => $items,
            'eligibleStudentCount' => $eligibleStudents->count(),
            'filters' => [
                'search' => $filters['search'],
                'departemen_id' => $filters['departemen_id'] ? (string) $filters['departemen_id'] : '',
                'class_id' => $filters['class_id'] ? (string) $filters['class_id'] : '',
                'template_id' => $filters['template_id'] ? (string) $filters['template_id'] : '',
            ],
        ]);
    }

    /**
     * @return array{search: string, departemen_id: int|null, class_id: int|null, template_id: int|null, status: string}
     */
    private function readFilters(Request $request): array
    {
        $toPositiveInt = static function (mixed $raw): ?int {
            $id = (int) $raw;

            return $id > 0 ? $id : null;
        };

        $rawStatus = trim((string) $request->query('status', ''));

        return [
            'search' => trim((string) $request->query('search', '')),
            'departemen_id' => $toPositiveInt($request->query('departemen_id')),
            'class_id' => $toPositiveInt($request->query('class_id')),
            'template_id' => $toPositiveInt($request->query('template_id')),
            'status' => \in_array($rawStatus, ['selesai', 'belum'], true) ? $rawStatus : '',
        ];
    }

    /**
     * @param  array{search: string, departemen_id: int|null, class_id: int|null, template_id: int|null, status: string}  $filters
     * @return Builder<Student>
     */
    private function filteredStudentsQuery(User $user, array $filters): Builder
    {
        $industryId = $this->ownedIndustryId($user);

        return Student::query()
            ->where('archived', false)
            ->when($user->hasRole('pembimbing'), fn (Builder $query) => $query->where('industri_id', $industryId ?? -1))
            ->when($filters['departemen_id'] !== null, fn (Builder $query) => $query->where('departemen_id', $filters['departemen_id']))
            ->when($filters['class_id'] !== null, fn (Builder $query) => $query->where('class_id', $filters['class_id']))
            ->when($filters['search'] !== '', fn (Builder $query) => $query->where(
                fn (Builder $q) => $q->where('name', 'like', "%{$filters['search']}%")
                    ->orWhere('nis', 'like', "%{$filters['search']}%"),
            ));
    }

    /**
     * Terbitkan template global secara massal untuk kumpulan siswa sekaligus (hindari N+1).
     *
     * @param  Collection<int, Student>  $students
     */
    private function stampGlobalTemplatesFor(Collection $students): void
    {
        if ($students->isEmpty()) {
            return;
        }

        $globalIds = CertificateTemplate::query()->global()->pluck('id');
        if ($globalIds->isEmpty()) {
            return;
        }

        $studentIds = $students->pluck('id');
        $existing = Certificate::query()
            ->whereIn('student_id', $studentIds)
            ->whereIn('certificate_template_id', $globalIds)
            ->get(['student_id', 'certificate_template_id'])
            ->groupBy('student_id')
            ->map(fn ($rows) => $rows->pluck('certificate_template_id')->all());

        $now = Carbon::now();
        $rowsToInsert = [];

        foreach ($studentIds as $studentId) {
            $owned = $existing->get($studentId, []);

            foreach ($globalIds as $templateId) {
                if (! \in_array($templateId, $owned, true)) {
                    $rowsToInsert[] = [
                        'student_id' => $studentId,
                        'certificate_template_id' => $templateId,
                        'certificate_id' => 'CERT/'.$now->year.'/'.strtoupper(Str::random(8)),
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
        }

        if ($rowsToInsert !== []) {
            Certificate::query()->insert($rowsToInsert);
        }
    }

    /**
     * Daftar sertifikat milik satu siswa + (untuk admin/kaprog) form penugasan.
     */
    public function show(Request $request, Student $student): Response
    {
        /** @var User $user */
        $user = $request->user();
        $canManage = $this->authorizeView($user, $student);

        $eligible = $student->status_pkl === 'selesai';
        $isStudent = $user->hasRole('siswa');

        $student->loadMissing(['classes:id,name', 'industries:id,name']);

        if (! $isStudent || $eligible) {
            $this->stampGlobalTemplates($student);
            $student->load(['certificates' => fn ($query) => $query->with('certificateTemplate:id,name')->latest()]);
        } else {
            $student->setRelation('certificates', collect());
        }

        return Inertia::render('certificates/show', [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'nis' => $student->nis,
                'class' => $student->classes?->name,
                'industry' => $student->industries?->name,
                'eligible' => $eligible,
            ],
            'certificates' => $student->certificates->map(function (Certificate $certificate): array {
                $templateName = $certificate->certificateTemplate === null ? null : $certificate->certificateTemplate->name;

                return [
                    'id' => $certificate->id,
                    'title' => $certificate->title ?? $templateName ?? 'Sertifikat',
                    'templateName' => $templateName,
                    'createdAt' => $certificate->created_at?->translatedFormat('d F Y'),
                ];
            }),
            'templates' => $canManage
                ? $this->assignableTemplates($user, $student)->get(['id', 'name'])
                : [],
            'canManage' => $canManage,
        ]);
    }

    public function store(CertificateRequest $request, Student $student): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeAssign($user, $student, (int) $request->validated('certificate_template_id'));

        $student->certificates()->create($request->validated());

        return back()->with('success', 'Sertifikat berhasil ditambahkan.');
    }

    public function destroy(Request $request, Student $student, Certificate $certificate): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($certificate->student_id === $student->id, 404);
        abort_unless($this->authorizeView($user, $student), 403);

        // Pembimbing hanya boleh mencabut sertifikat dari template industrinya
        // sendiri — tidak boleh mengganggu sertifikat global/individual atau
        // milik industri lain yang kebetulan tertera ke siswa yang sama.
        $industryId = $this->ownedIndustryId($user);

        if ($industryId !== null) {
            $certificate->loadMissing('certificateTemplate');
            $template = $certificate->certificateTemplate;

            abort_unless(
                $template !== null
                    && $template->scope === CertificateTemplate::SCOPE_INDUSTRY
                    && $template->industry_id === $industryId,
                403,
            );
        }

        $certificate->delete();

        return back()->with('success', 'Sertifikat berhasil dihapus.');
    }

    /**
     * Template yang boleh ditugaskan manual untuk siswa ini: sertifikat global
     * dan individual (prestasi) tersedia untuk admin/kaprog; sertifikat
     * industri hanya bila milik industri tempat siswa ini magang.
     *
     * @return Builder<CertificateTemplate>
     */
    private function assignableTemplates(User $user, Student $student): Builder
    {
        $industryId = $this->ownedIndustryId($user);

        $query = CertificateTemplate::query()->orderBy('name');

        if ($industryId !== null) {
            // Pembimbing: hanya template industrinya sendiri.
            return $query->where('scope', CertificateTemplate::SCOPE_INDUSTRY)
                ->where('industry_id', $industryId);
        }

        return $query->where(
            fn (Builder $q) => $q->whereIn('scope', [
                CertificateTemplate::SCOPE_GLOBAL,
                CertificateTemplate::SCOPE_INDIVIDUAL,
            ])->orWhere(
                fn (Builder $q2) => $q2->where('scope', CertificateTemplate::SCOPE_INDUSTRY)
                    ->where('industry_id', $student->industri_id),
            ),
        );
    }

    /**
     * Otorisasi menugaskan/mencabut satu sertifikat: role harus boleh
     * mengelola siswa ini, dan template yang dipilih harus termasuk dalam
     * template yang boleh ia tugaskan (lihat {@see assignableTemplates()}).
     */
    private function authorizeAssign(User $user, Student $student, int $templateId): void
    {
        abort_unless($this->authorizeView($user, $student), 403);
        abort_unless($this->assignableTemplates($user, $student)->whereKey($templateId)->exists(), 403);
    }

    /**
     * Terbitkan (stamp) template global yang belum dimiliki siswa ini. Ini
     * menutup celah siswa baru yang dibuat setelah sebuah template dijadikan
     * global — sertifikat tetap terbit begitu halaman sertifikatnya dibuka.
     */
    private function stampGlobalTemplates(Student $student): void
    {
        $owned = $student->certificates()->pluck('certificate_template_id');

        CertificateTemplate::query()
            ->global()
            ->whereNotIn('id', $owned)
            ->get(['id'])
            ->each(fn (CertificateTemplate $template) => $student->certificates()->create([
                'certificate_template_id' => $template->id,
            ]));
    }

    /**
     * Halaman pratinjau/cetak satu sertifikat. Pratinjau selalu tersedia;
     * tombol cetak baru aktif setelah status PKL siswa "selesai".
     */
    public function print(Request $request, Student $student, Certificate $certificate): Response
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeView($user, $student);
        abort_unless($certificate->student_id === $student->id, 404);

        $student->loadMissing([
            'classes:id,name',
            'departements:id,name',
            'industries.pembimbingNormatif:id,name',
            'industries.teachers:id,name',
            'teachers:id,name',
            'pkl_period:id,start_period,end_period',
        ]);

        $certificate->loadMissing('certificateTemplate');
        $template = $certificate->certificateTemplate;
        $eligible = $student->status_pkl === 'selesai';
        if ($user->hasRole('siswa')) {
            abort_unless($eligible, 403);
        }
        $title = $certificate->title ?? ($template === null ? 'Sertifikat' : $template->name);

        return Inertia::render('certificates/print', [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'nis' => $student->nis,
                'class' => $student->classes?->name,
                'industry' => $student->industries?->name,
                'eligible' => $eligible,
            ],
            'title' => $title,
            'template' => $template === null ? null : [
                'background' => $template->background,
                'anchors' => $this->resolveAnchors($template, $student),
                'signature' => $this->resolveSignature($template, $student),
            ],
            'qr' => $this->qr->verificationQr($student),
        ]);
    }

    /**
     * Id industri milik pembimbing yang login, atau null untuk role lain
     * (tanpa batasan kepemilikan) maupun pembimbing tanpa profil industri.
     */
    private function ownedIndustryId(User $user): ?int
    {
        if (! $user->hasRole('pembimbing')) {
            return null;
        }

        return $user->pembimbing?->industry?->id;
    }

    /**
     * Siswa hanya boleh melihat miliknya sendiri; pembimbing hanya siswa di
     * industrinya sendiri; role lain butuh admin/kaprog/wakasek. Mengembalikan
     * true bila peran boleh mengelola (menambah/menghapus) sertifikat siswa ini.
     */
    private function authorizeView(User $user, Student $student): bool
    {
        if ($user->hasRole('siswa')) {
            abort_unless($student->user_id === (int) $user->id, 403);

            return false;
        }

        if ($user->hasRole('pembimbing')) {
            $industryId = $this->ownedIndustryId($user);
            abort_unless($industryId !== null && $student->industri_id === $industryId, 403);

            return true;
        }

        abort_unless($user->hasAnyRole(['admin', 'kaprog', 'wakasek']), 403);

        return $user->hasAnyRole(['admin', 'kaprog']);
    }

    /**
     * Petakan tiap anchor aktif ke teks nyata dari data siswa.
     *
     * @return array<int, array<string, mixed>>
     */
    private function resolveAnchors(CertificateTemplate $template, Student $student): array
    {
        $values = $this->values($student);

        $resolved = [];

        foreach ($template->anchors as $anchor) {
            if (! ($anchor['enabled'] ?? false)) {
                continue;
            }

            $rawText = ($anchor['field'] ?? '') === 'custom'
                ? (string) ($anchor['text'] ?? '')
                : ($values[$anchor['field']] ?? '');

            $text = preg_replace_callback(
                '/\{\{\s*([a-z0-9_]+)\s*\}\}/i',
                fn (array $matches): string => $values[$matches[1]] ?? $matches[0],
                $rawText,
            ) ?? $rawText;

            $resolved[] = [
                'text' => $text,
                'x' => $anchor['x'],
                'y' => $anchor['y'],
                'size' => $anchor['size'],
                'align' => $anchor['align'],
                'color' => $anchor['color'],
                'font' => $anchor['font'] ?? 'Poppins',
                'weight' => $anchor['weight'] ?? 'semibold',
                'maxWidth' => $anchor['maxWidth'] ?? null,
                'lineHeight' => $anchor['lineHeight'] ?? null,
            ];
        }

        return $resolved;
    }

    /**
     * TTD digital (url + posisi) dari template atau fallback ke TTD pembimbing industri siswa.
     *
     * @return array{url: string, x: float, y: float, width: float}|null
     */
    private function resolveSignature(CertificateTemplate $template, Student $student): ?array
    {
        if ($template->signature === null) {
            return null;
        }

        $url = $template->signature_path !== null
            ? (string) $template->signatureUrl
            : $this->resolvePembimbingSignatureUrl($student);

        if ($url === null) {
            return null;
        }

        $pos = $template->signature;

        return [
            'url' => $url,
            'x' => (float) ($pos['x'] ?? 50),
            'y' => (float) ($pos['y'] ?? 80),
            'width' => (float) ($pos['width'] ?? 20),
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
     * Nilai teks per field dari data siswa.
     *
     * @return array<string, string>
     */
    private function values(Student $student): array
    {
        $rawStart = $student->getRawOriginal('pkl_start');
        $rawEnd = $student->getRawOriginal('pkl_end');

        $start = $rawStart !== null
            ? Carbon::parse($rawStart)
            : $student->pkl_period?->start_period;
        $end = $rawEnd !== null
            ? Carbon::parse($rawEnd)
            : $student->pkl_period?->end_period;
        $issued = $end ?? Carbon::now();

        $industry = $student->industries;
        $alamatIndustri = filled($industry?->alamat)
            ? (preg_replace('/\s*\R+\s*/', ', ', trim((string) $industry->alamat)) ?? (string) $industry->alamat)
            : '-';

        return [
            'nama' => $student->name,
            'nis' => $student->nis ?? '-',
            'nomor' => sprintf('PKL/%d/%04d', $issued->year, $student->id),
            'jurusan' => $student->departements->name ?? '-',
            'industri' => $industry->name ?? '-',
            'alamat_industri' => $alamatIndustri,
            'tanggal_mulai' => $this->formatDate($start),
            'tanggal_selesai' => $this->formatDate($end),
            'tanggal' => $this->formatDate($issued),
            'pembimbing_industri' => $industry->pembimbingNormatif->name ?? '-',
            'pembimbing_sekolah' => $student->teachers->name ?? $industry->teachers->name ?? '-',
        ];
    }

    private function formatDate(?CarbonInterface $date): string
    {
        if ($date === null) {
            return '-';
        }

        $localized = Carbon::instance($date);
        $localized->locale('id');

        return $localized->translatedFormat('d F Y');
    }
}
