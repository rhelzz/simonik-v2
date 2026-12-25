<?php

namespace Tests\Feature;

use App\Exports\AttendanceRecapExport;
use App\Models\Attendance;
use App\Models\AttendanceRecap;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Facades\Excel;
use Tests\TestCase;

class AttendanceRecapTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function user(string $role): User
    {
        $user = User::factory()->create();
        $user->assignRole($role);

        return $user;
    }

    /**
     * @return array{0: User, 1: Teacher}
     */
    private function guru(): array
    {
        $user = $this->user('guru');
        $teacher = Teacher::factory()->create(['user_id' => $user->id]);

        return [$user, $teacher];
    }

    private function csvUpload(string $content, string $filename = 'rekap.csv'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($filename, $content);
    }

    public function test_admin_can_export_attendance_recap_excel(): void
    {
        Excel::fake();
        Student::factory()->create(['name' => 'Andi']);

        $this->actingAs($this->user('admin'))
            ->get('/monitoring/absen/rekap/export')
            ->assertOk();

        Excel::assertDownloaded(
            'rekapitulasi-kehadiran-pkl-'.now()->format('Y-m-d').'.xlsx',
            fn (AttendanceRecapExport $export): bool => $export->query()->count() === 1,
        );
    }

    public function test_guru_can_export_only_supervised_students(): void
    {
        Excel::fake();
        [$guruUser, $teacher] = $this->guru();
        Student::factory()->create(['teacher_id' => $teacher->id, 'name' => 'Binaan']);
        Student::factory()->create(['name' => 'Bukan Binaan']);

        $this->actingAs($guruUser)
            ->get('/monitoring/absen/rekap/export')
            ->assertOk();

        Excel::assertDownloaded(
            'rekapitulasi-kehadiran-pkl-'.now()->format('Y-m-d').'.xlsx',
            fn (AttendanceRecapExport $export): bool => $export->query()->count() === 1
                && $export->query()->first()?->name === 'Binaan',
        );
    }

    public function test_disallowed_roles_cannot_export_or_import_recap(): void
    {
        $this->actingAs($this->user('siswa'))
            ->get('/monitoring/absen/rekap/export')
            ->assertForbidden();

        $this->actingAs($this->user('orangtua'))
            ->post('/monitoring/absen/rekap/import', [
                'file' => $this->csvUpload("nis,hadir,izin,sakit,alpha\n"),
            ])
            ->assertForbidden();

        $this->actingAs($this->user('pembimbing'))
            ->post('/monitoring/absen/rekap/import', [
                'file' => $this->csvUpload("nis,hadir,izin,sakit,alpha\n"),
            ])
            ->assertForbidden();
    }

    public function test_guru_can_import_recap_to_update_own_student_and_skips_others(): void
    {
        [$guruUser, $teacher] = $this->guru();
        $own = Student::factory()->create([
            'teacher_id' => $teacher->id,
            'nis' => '10001',
            'name' => 'Budi Binaan',
        ]);
        $other = Student::factory()->create([
            'nis' => '10002',
            'name' => 'Citra Lain',
        ]);

        // Bukti absen asli tidak boleh terhapus.
        $realAttendance = Attendance::factory()->create([
            'user_id' => $own->user_id,
            'status' => 'hadir',
        ]);

        $csv = implode("\n", [
            'No,NIS,Nama Siswa,Kelas,Jurusan,Industri,Hadir,Izin,Sakit,Alpha,Total',
            '1,10001,Budi Binaan,XII RPL 1,RPL,PT A,20,2,1,0,23',
            '2,10002,Citra Lain,XII RPL 1,RPL,PT B,15,0,0,0,15',
        ]);

        $this->actingAs($guruUser)
            ->post('/monitoring/absen/rekap/import', [
                'file' => $this->csvUpload($csv),
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('attendance_recaps', [
            'student_id' => $own->id,
            'hadir' => 20,
            'izin' => 2,
            'sakit' => 1,
            'alpha' => 0,
            'updated_by' => $guruUser->id,
        ]);

        $this->assertDatabaseMissing('attendance_recaps', [
            'student_id' => $other->id,
        ]);

        $this->assertDatabaseHas('attendances', ['id' => $realAttendance->id]);
    }

    public function test_admin_import_overrides_rapor_and_monitoring_counts(): void
    {
        $admin = $this->user('admin');
        $student = Student::factory()->create(['nis' => '20001', 'status_pkl' => 'selesai']);
        Attendance::factory()->create([
            'user_id' => $student->user_id,
            'date' => '2026-01-05',
            'status' => 'hadir',
        ]);

        $csv = "NIS,Hadir,Izin,Sakit,Alpha\n20001,30,3,2,1\n";

        $this->actingAs($admin)
            ->post('/monitoring/absen/rekap/import', [
                'file' => $this->csvUpload($csv),
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->actingAs($admin)
            ->get("/monitoring/absen/murid/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('performance.attendance.hadir', 30)
                ->where('performance.attendance.izin', 3)
                ->where('performance.attendance.sakit', 2)
                ->where('performance.attendance.alpha', 1)
                ->where('performance.attendance.total', 36)
            );

        $this->actingAs($admin)
            ->get("/rapor/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('attendance.hadir', 30)
                ->where('attendance.izin', 3)
                ->where('attendance.sakit', 2)
                ->where('attendance.alpha', 1)
            );
    }

    public function test_import_rejects_missing_or_negative_values(): void
    {
        $admin = $this->user('admin');
        $student = Student::factory()->create(['nis' => '30001']);

        $this->actingAs($admin)
            ->post('/monitoring/absen/rekap/import', [])
            ->assertSessionHasErrors('file');

        $csv = "NIS,Hadir,Izin,Sakit,Alpha\n30001,-5,0,0,0\n";

        $this->actingAs($admin)
            ->post('/monitoring/absen/rekap/import', [
                'file' => $this->csvUpload($csv),
            ])
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertSame(0, AttendanceRecap::query()->where('student_id', $student->id)->count());
    }

    public function test_index_exposes_recap_capabilities(): void
    {
        [$guruUser] = $this->guru();

        $this->actingAs($guruUser)
            ->get('/monitoring/absen')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('can.exportRecap', true)
                ->where('can.importRecap', true)
                ->where('can.reset', false)
            );
    }
}
