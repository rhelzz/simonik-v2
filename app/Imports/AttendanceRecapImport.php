<?php

namespace App\Imports;

use App\Models\AttendanceRecap;
use App\Models\Student;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

/**
 * Impor rekapitulasi kehadiran PKL dari file Excel hasil export (atau format
 * serupa dengan header nis, hadir, izin, sakit, alpha). Hanya memperbarui
 * siswa yang berada di dalam cakupan role pemanggil ($scopedQuery).
 */
class AttendanceRecapImport implements ToCollection, WithHeadingRow
{
    public int $updated = 0;

    /** @var array<int, string> */
    public array $skipped = [];

    /** @var array<int, string> */
    public array $failed = [];

    /**
     * @param  Builder<Student>  $scopedQuery
     */
    public function __construct(
        private readonly Builder $scopedQuery,
        private readonly ?int $updatedBy = null,
    ) {}

    /**
     * @param  Collection<int, Collection<string, mixed>>  $rows
     */
    public function collection(Collection $rows): void
    {
        /** @var array<string, int> $studentsByNis */
        $studentsByNis = (clone $this->scopedQuery)
            ->whereNotNull('nis')
            ->get(['id', 'nis'])
            ->mapWithKeys(fn (Student $student): array => [
                trim((string) $student->nis) => $student->id,
            ])
            ->all();

        foreach ($rows as $index => $row) {
            $line = $index + 2;
            $nis = trim((string) ($row['nis'] ?? ''));

            if ($nis === '' && trim((string) ($row['nama_siswa'] ?? '')) === '') {
                continue;
            }

            if ($nis === '') {
                $this->failed[] = "Baris {$line}: NIS kosong.";

                continue;
            }

            $studentId = $studentsByNis[$nis] ?? null;
            if ($studentId === null) {
                $this->skipped[] = "Baris {$line}: NIS {$nis} tidak ditemukan dalam cakupan Anda.";

                continue;
            }

            $hadir = $this->parseCount($row['hadir'] ?? null);
            $izin = $this->parseCount($row['izin'] ?? null);
            $sakit = $this->parseCount($row['sakit'] ?? null);
            $alpha = $this->parseCount($row['alpha'] ?? null);

            if ($hadir === null || $izin === null || $sakit === null || $alpha === null) {
                $this->failed[] = "Baris {$line}: nilai hadir/izin/sakit/alpha harus angka bulat >= 0.";

                continue;
            }

            AttendanceRecap::query()->updateOrCreate(
                ['student_id' => $studentId],
                [
                    'hadir' => $hadir,
                    'izin' => $izin,
                    'sakit' => $sakit,
                    'alpha' => $alpha,
                    'updated_by' => $this->updatedBy,
                ],
            );

            $this->updated++;
        }
    }

    private function parseCount(mixed $value): ?int
    {
        if ($value === null || trim((string) $value) === '') {
            return 0;
        }

        if (! is_numeric($value)) {
            return null;
        }

        $int = (int) round((float) $value);
        if ((float) $value < 0 || abs((float) $value - $int) > 0.0001) {
            return null;
        }

        return $int;
    }
}
