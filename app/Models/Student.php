<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\StudentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property string|null $nis
 * @property string|null $placeOfBirth
 * @property Carbon|null $dateOfBirth
 * @property string|null $gender
 * @property string|null $bloodType
 * @property string|null $alamat
 * @property string|null $image
 * @property int|null $class_id
 * @property int|null $industri_id
 * @property int|null $teacher_id
 * @property int|null $departemen_id
 * @property int|null $parent_id
 * @property bool $archived
 * @property string $status_pkl
 * @property string|null $sertifikat_url
 * @property Carbon|null $pkl_start
 * @property Carbon|null $pkl_end
 * @property int|null $p_k_l_period_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Classes|null $classes
 * @property Parents|null $parents
 * @property Departemen|null $departements
 * @property Industry|null $industries
 * @property Teacher|null $teachers
 */
#[Fillable([
    'user_id',
    'name',
    'nis',
    'placeOfBirth',
    'dateOfBirth',
    'gender',
    'bloodType',
    'alamat',
    'image',
    'class_id',
    'industri_id',
    'teacher_id',
    'departemen_id',
    'parent_id',
    'archived',
    'status_pkl',
    'sertifikat_url',
    'pkl_start',
    'pkl_end',
    'p_k_l_period_id',
])]
class Student extends Model
{
    /** @use HasFactory<StudentFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'dateOfBirth' => 'date',
            'pkl_start' => 'date',
            'pkl_end' => 'date',
            'archived' => 'boolean',
        ];
    }

    /** @return BelongsTo<Classes, $this> */
    public function classes(): BelongsTo
    {
        return $this->belongsTo(Classes::class, 'class_id');
    }

    /** @return BelongsTo<Parents, $this> */
    public function parents(): BelongsTo
    {
        return $this->belongsTo(Parents::class, 'parent_id');
    }

    /** @return BelongsTo<Departemen, $this> */
    public function departements(): BelongsTo
    {
        return $this->belongsTo(Departemen::class, 'departemen_id');
    }

    /** @return BelongsTo<Industry, $this> */
    public function industries(): BelongsTo
    {
        return $this->belongsTo(Industry::class, 'industri_id');
    }

    /** @return BelongsTo<User, $this> */
    public function users(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Guru pembimbing override per-siswa. Null berarti ikut guru pembimbing
     * industri (industries.teacher_id) — lihat komentar migrasi kolom ini.
     *
     * @return BelongsTo<Teacher, $this>
     */
    public function teachers(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }

    /** @return BelongsTo<PKLPeriod, $this> */
    public function pkl_period(): BelongsTo
    {
        return $this->belongsTo(PKLPeriod::class, 'p_k_l_period_id');
    }

    /** @return HasMany<Evaluation, $this> */
    public function evaluations(): HasMany
    {
        return $this->hasMany(Evaluation::class);
    }

    /**
     * Absensi siswa, ditautkan lewat `user_id` (akun siswa) karena tabel
     * `attendances` menyimpan `user_id`, bukan `student_id`.
     *
     * @return HasMany<Attendance, $this>
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'user_id', 'user_id');
    }

    /** Total menit terlambat selama periode PKL efektif. */
    public function cumulativeLateMinutes(): ?int
    {
        $this->loadMissing(['industries:id,jam_masuk', 'pkl_period:id,start_period,end_period']);
        $jamMasuk = $this->industries?->jam_masuk;

        if ($jamMasuk === null) {
            return null;
        }

        $start = $this->pkl_start ?? $this->pkl_period?->start_period;
        $end = $this->pkl_end ?? $this->pkl_period?->end_period;

        return (int) $this->attendances()
            ->when($start, fn (Builder $query, CarbonInterface $date): Builder => $query->whereDate('date', '>=', $date))
            ->when($end, fn (Builder $query, CarbonInterface $date): Builder => $query->whereDate('date', '<=', $date))
            ->get(['arrivalTime'])
            ->sum(fn (Attendance $attendance): int => $attendance->lateMinutes($jamMasuk) ?? 0);
    }

    /** @return HasOne<AttendanceRecap, $this> */
    public function attendanceRecap(): HasOne
    {
        return $this->hasOne(AttendanceRecap::class);
    }

    /**
     * Jurnal kegiatan harian siswa, ditautkan lewat `user_id` (akun siswa)
     * karena tabel `activities` menyimpan `user_id`, bukan `student_id`.
     *
     * @return HasMany<Activity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'user_id', 'user_id');
    }

    /** @return HasMany<GuidanceReport, $this> */
    public function guidance_report(): HasMany
    {
        return $this->hasMany(GuidanceReport::class);
    }

    /** @return HasMany<Certificate, $this> */
    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class);
    }

    /** @return BelongsToMany<Badge, $this> */
    public function badges(): BelongsToMany
    {
        return $this->belongsToMany(Badge::class, 'student_badge')
            ->withPivot('awarded_at')
            ->withTimestamps();
    }

    /**
     * Akses URL publik gambar siswa dari path yang tersimpan.
     *
     * @return Attribute<string|null, never>
     */
    protected function image(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => $value ? asset("/storage/{$value}") : null,
        );
    }

    /**
     * Hanya siswa yang diarsipkan pada tahun tertentu.
     *
     * @param  Builder<Student>  $query
     * @return Builder<Student>
     */
    public function scopeArchived(Builder $query, int $year): Builder
    {
        return $query->where('archived', true)
            ->whereYear('created_at', $year);
    }

    /**
     * Profil dianggap lengkap bila seluruh data diri wajib sudah terisi.
     * bloodType & image sengaja tidak dihitung — keduanya opsional murni.
     */
    public function hasCompleteProfile(): bool
    {
        return $this->nis !== null
            && $this->placeOfBirth !== null
            && $this->dateOfBirth !== null
            && $this->gender !== null
            && $this->alamat !== null;
    }
}
