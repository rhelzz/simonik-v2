<?php

namespace App\Exports;

use App\Exports\Concerns\StylesHeadings;
use App\Models\Attendance;
use App\Models\Student;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;

/**
 * Ekspor rekapitulasi kehadiran PKL siswa (Hadir, Izin, Sakit, Alpha, Total)
 * dalam format Excel yang bisa diedit lalu diimpor kembali untuk mengubah
 * jumlah kehadiran murid.
 *
 * @implements WithMapping<Student>
 */
class AttendanceRecapExport implements FromQuery, ShouldAutoSize, WithEvents, WithHeadings, WithMapping, WithStyles
{
    use StylesHeadings;

    private int $rowIndex = 0;

    /**
     * @param  Builder<Student>  $query
     */
    public function __construct(
        private readonly Builder $query,
    ) {}

    /**
     * @return Builder<Student>
     */
    public function query(): Builder
    {
        return (clone $this->query)
            ->with([
                'classes:id,name',
                'departements:id,name',
                'industries:id,name',
                'attendanceRecap',
                'attendances:id,user_id,date,status,arrivalTime,departureTime',
            ])
            ->orderBy('name');
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return [
            'No',
            'NIS',
            'Nama Siswa',
            'Kelas',
            'Jurusan',
            'Industri',
            'Hadir',
            'Izin',
            'Sakit',
            'Alpha',
            'Total',
        ];
    }

    /**
     * @param  Student  $student
     * @return array<int, int|string>
     */
    public function map($student): array
    {
        $this->rowIndex++;

        if ($student->attendanceRecap !== null) {
            $hadir = $student->attendanceRecap->hadir;
            $izin = $student->attendanceRecap->izin;
            $sakit = $student->attendanceRecap->sakit;
            $alpha = $student->attendanceRecap->alpha;
        } else {
            $hadir = $student->attendances
                ->filter(fn (Attendance $attendance): bool => $attendance->countsAsPresent())
                ->unique(fn (Attendance $attendance): string => $attendance->date->toDateString())
                ->count();
            $izin = $student->attendances
                ->filter(fn (Attendance $attendance): bool => mb_strtolower((string) $attendance->status) === 'izin')
                ->count();
            $sakit = $student->attendances
                ->filter(fn (Attendance $attendance): bool => mb_strtolower((string) $attendance->status) === 'sakit')
                ->count();
            $alpha = $student->attendances
                ->filter(fn (Attendance $attendance): bool => mb_strtolower((string) $attendance->status) === 'alpha')
                ->count();
        }

        return [
            $this->rowIndex,
            (string) ($student->nis ?? ''),
            $student->name,
            $student->classes->name ?? '—',
            $student->departements->name ?? '—',
            $student->industries->name ?? '—',
            $hadir,
            $izin,
            $sakit,
            $alpha,
            $hadir + $izin + $sakit + $alpha,
        ];
    }
}
