<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Rekapitulasi kehadiran PKL per siswa hasil import Excel oleh admin/guru
 * pembimbing sekolah. Bila baris ini ada, nilainya menggantikan hitungan
 * otomatis pada ekspor rekap, halaman monitoring, dan rapor Penilaian PKL
 * tanpa menghapus bukti absen asli siswa (foto/GPS).
 *
 * @property int $id
 * @property int $student_id
 * @property int $hadir
 * @property int $izin
 * @property int $sakit
 * @property int $alpha
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['student_id', 'hadir', 'izin', 'sakit', 'alpha', 'updated_by'])]
class AttendanceRecap extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'hadir' => 'integer',
            'izin' => 'integer',
            'sakit' => 'integer',
            'alpha' => 'integer',
        ];
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /** @return BelongsTo<User, $this> */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
