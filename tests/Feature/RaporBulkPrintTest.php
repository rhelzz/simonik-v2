<?php

namespace Tests\Feature;

use App\Models\AttendanceRecap;
use App\Models\Classes;
use App\Models\Departemen;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RaporBulkPrintTest extends TestCase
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

    public function test_admin_can_view_bulk_print_with_all_students(): void
    {
        $studentA = Student::factory()->create(['name' => 'Andi']);
        Student::factory()->create(['name' => 'Budi']);

        AttendanceRecap::query()->create([
            'student_id' => $studentA->id,
            'hadir' => 25,
            'izin' => 1,
            'sakit' => 2,
            'alpha' => 0,
        ]);

        $this->actingAs($this->user('admin'))
            ->get('/penilaian/cetak-masal')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('rapor/bulk-print')
                ->where('studentCount', 2)
                ->has('items', 2)
                ->where('items.0.student.name', 'Andi')
                ->where('items.0.attendance.hadir', 25)
                ->where('items.0.attendance.izin', 1)
                ->where('items.0.attendance.sakit', 2)
                ->where('items.0.attendance.alpha', 0)
            );
    }

    public function test_bulk_print_filters_by_departemen_and_class(): void
    {
        $depA = Departemen::factory()->create();
        $depB = Departemen::factory()->create();
        $classA = Classes::factory()->create(['departemen_id' => $depA->id]);
        $classB = Classes::factory()->create(['departemen_id' => $depB->id]);

        Student::factory()->create(['name' => 'Ani', 'departemen_id' => $depA->id, 'class_id' => $classA->id]);
        Student::factory()->create(['name' => 'Citra', 'departemen_id' => $depB->id, 'class_id' => $classB->id]);

        $this->actingAs($this->user('admin'))
            ->get("/penilaian/cetak-masal?departemen_id={$depA->id}&class_id={$classA->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('studentCount', 1)
                ->has('items', 1)
                ->where('items.0.student.name', 'Ani')
            );
    }

    public function test_guru_only_sees_supervised_students_in_bulk_print(): void
    {
        $guruUser = $this->user('guru');
        $teacher = Teacher::factory()->create(['user_id' => $guruUser->id]);

        Student::factory()->create(['name' => 'Binaan', 'teacher_id' => $teacher->id]);
        Student::factory()->create(['name' => 'Bukan Binaan']);

        $this->actingAs($guruUser)
            ->get('/penilaian/cetak-masal')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('studentCount', 1)
                ->has('items', 1)
                ->where('items.0.student.name', 'Binaan')
            );
    }

    public function test_siswa_and_orangtua_cannot_access_bulk_print(): void
    {
        $this->actingAs($this->user('siswa'))
            ->get('/penilaian/cetak-masal')
            ->assertForbidden();

        $this->actingAs($this->user('orangtua'))
            ->get('/penilaian/cetak-masal')
            ->assertForbidden();
    }
}
