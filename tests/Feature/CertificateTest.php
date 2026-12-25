<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Classes;
use App\Models\Departemen;
use App\Models\Industry;
use App\Models\Pembimbing;
use App\Models\PKLPeriod;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CertificateTest extends TestCase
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

    private function template(): CertificateTemplate
    {
        return CertificateTemplate::factory()->create([
            'anchors' => [
                ['field' => 'nama', 'x' => 50, 'y' => 45, 'size' => 6, 'align' => 'center', 'color' => '#000000', 'enabled' => true],
                ['field' => 'nis', 'x' => 50, 'y' => 55, 'size' => 3, 'align' => 'center', 'color' => '#000000', 'enabled' => false],
            ],
        ]);
    }

    /**
     * @return array{0: User, 1: Industry}
     */
    private function pembimbingWithIndustry(): array
    {
        $user = $this->user('pembimbing');
        $pembimbing = Pembimbing::factory()->create(['user_id' => $user->id]);
        $industry = Industry::factory()->create(['pembimbing_id' => $pembimbing->id]);

        return [$user, $industry];
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/sertifikat')->assertRedirect('/login');
    }

    public function test_disallowed_role_is_forbidden(): void
    {
        $this->actingAs($this->user('guru'))
            ->get('/sertifikat')
            ->assertForbidden();
    }

    public function test_student_is_redirected_to_own_certificate(): void
    {
        $siswa = $this->user('siswa');
        $student = Student::factory()->create(['user_id' => $siswa->id]);

        $this->actingAs($siswa)
            ->get('/sertifikat')
            ->assertRedirect("/sertifikat/{$student->id}");
    }

    public function test_admin_can_view_student_list(): void
    {
        Student::factory()->create();

        $this->actingAs($this->user('admin'))
            ->get('/sertifikat')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/index')
                ->has('students.data', 1)
                ->where('hasTemplates', false)
            );
    }

    public function test_show_lists_assigned_certificates(): void
    {
        $template = $this->template();
        $student = Student::factory()->create(['name' => 'Budi Santoso']);
        Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
            'title' => 'Sertifikat Industri',
        ]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/show')
                ->has('certificates', 1)
                ->where('certificates.0.title', 'Sertifikat Industri')
                ->where('canManage', true)
            );
    }

    public function test_show_without_certificates_is_empty(): void
    {
        $student = Student::factory()->create();

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('certificates', 0));
    }

    public function test_wakasek_can_view_but_not_manage(): void
    {
        $student = Student::factory()->create();

        $this->actingAs($this->user('wakasek'))
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('canManage', false));
    }

    public function test_student_cannot_view_other_students_certificate(): void
    {
        $other = Student::factory()->create();

        $this->actingAs($this->user('siswa'))
            ->get("/sertifikat/{$other->id}")
            ->assertForbidden();
    }

    public function test_student_can_view_own_certificate(): void
    {
        $siswa = $this->user('siswa');
        $student = Student::factory()->create(['user_id' => $siswa->id]);

        $this->actingAs($siswa)
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/show')
                ->where('canManage', false)
            );
    }

    public function test_student_does_not_see_unreleased_certificates_when_pkl_not_completed(): void
    {
        $global = CertificateTemplate::factory()->global()->create(['name' => 'Global PKL']);
        $template = $this->template();
        $siswa = $this->user('siswa');
        $student = Student::factory()->create([
            'user_id' => $siswa->id,
            'status_pkl' => 'proses',
        ]);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
            'title' => 'Sertifikat Draft',
        ]);

        $this->actingAs($siswa)
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/show')
                ->where('student.eligible', false)
                ->has('certificates', 0)
                ->where('canManage', false)
            );

        $this->assertDatabaseMissing('certificates', [
            'student_id' => $student->id,
            'certificate_template_id' => $global->id,
        ]);

        $this->actingAs($siswa)
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertForbidden();
    }

    public function test_student_sees_certificates_when_pkl_is_completed(): void
    {
        $global = CertificateTemplate::factory()->global()->create(['name' => 'Global PKL']);
        $siswa = $this->user('siswa');
        $student = Student::factory()->create([
            'user_id' => $siswa->id,
            'status_pkl' => 'selesai',
        ]);

        $this->actingAs($siswa)
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/show')
                ->where('student.eligible', true)
                ->has('certificates', 1)
                ->where('certificates.0.templateName', 'Global PKL')
            );

        $certificate = Certificate::query()
            ->where('student_id', $student->id)
            ->where('certificate_template_id', $global->id)
            ->firstOrFail();

        $this->actingAs($siswa)
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/print')
                ->where('student.eligible', true)
            );
    }

    public function test_admin_can_assign_certificate_to_student(): void
    {
        $template = $this->template();
        $student = Student::factory()->create();

        $this->actingAs($this->user('admin'))
            ->post("/sertifikat/{$student->id}", ['certificate_template_id' => $template->id])
            ->assertRedirect();

        $this->assertDatabaseHas('certificates', [
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);
    }

    public function test_student_cannot_assign_certificate(): void
    {
        $template = $this->template();
        $siswa = $this->user('siswa');
        $student = Student::factory()->create(['user_id' => $siswa->id]);

        $this->actingAs($siswa)
            ->post("/sertifikat/{$student->id}", ['certificate_template_id' => $template->id])
            ->assertForbidden();
    }

    public function test_admin_can_revoke_certificate(): void
    {
        $template = $this->template();
        $student = Student::factory()->create();
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->delete("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('certificates', ['id' => $certificate->id]);
    }

    public function test_print_resolves_enabled_anchors_with_student_data(): void
    {
        $template = $this->template();
        $student = Student::factory()->create(['name' => 'Budi Santoso']);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/print')
                ->has('template.anchors', 1)
                ->where('template.anchors.0.text', 'Budi Santoso')
                ->has('qr')
            );
    }

    public function test_print_blocks_ineligible_student(): void
    {
        $template = $this->template();
        $student = Student::factory()->create(['status_pkl' => 'proses']);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('student.eligible', false)
            );
    }

    public function test_pembimbing_only_sees_own_industry_students(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        Student::factory()->create(['industri_id' => $industry->id]);
        Student::factory()->create(); // industri lain

        $this->actingAs($user)
            ->get('/sertifikat')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/index')
                ->has('students.data', 1)
            );
    }

    public function test_pembimbing_cannot_view_other_industry_student(): void
    {
        [$user] = $this->pembimbingWithIndustry();
        $other = Student::factory()->create();

        $this->actingAs($user)
            ->get("/sertifikat/{$other->id}")
            ->assertForbidden();
    }

    public function test_pembimbing_can_assign_own_industry_template_to_own_student(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        $template = CertificateTemplate::factory()->industry($industry)->create();
        $student = Student::factory()->create(['industri_id' => $industry->id]);

        $this->actingAs($user)
            ->post("/sertifikat/{$student->id}", ['certificate_template_id' => $template->id])
            ->assertRedirect();

        $this->assertDatabaseHas('certificates', [
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);
    }

    public function test_pembimbing_cannot_assign_individual_template(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        $template = $this->template(); // scope individual, bukan miliknya
        $student = Student::factory()->create(['industri_id' => $industry->id]);

        $this->actingAs($user)
            ->post("/sertifikat/{$student->id}", ['certificate_template_id' => $template->id])
            ->assertForbidden();
    }

    public function test_pembimbing_cannot_assign_to_other_industry_student(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        $template = CertificateTemplate::factory()->industry($industry)->create();
        $other = Student::factory()->create(); // industri lain

        $this->actingAs($user)
            ->post("/sertifikat/{$other->id}", ['certificate_template_id' => $template->id])
            ->assertForbidden();
    }

    public function test_pembimbing_cannot_revoke_non_industry_certificate(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        $globalTemplate = CertificateTemplate::factory()->global()->create();
        $student = Student::factory()->create(['industri_id' => $industry->id]);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $globalTemplate->id,
        ]);

        $this->actingAs($user)
            ->delete("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('certificates', ['id' => $certificate->id]);
    }

    public function test_pembimbing_can_revoke_own_industry_certificate(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        $template = CertificateTemplate::factory()->industry($industry)->create();
        $student = Student::factory()->create(['industri_id' => $industry->id]);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($user)
            ->delete("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('certificates', ['id' => $certificate->id]);
    }

    public function test_print_autofills_placeholders_in_custom_paragraphs_and_new_fields(): void
    {
        $departemen = Departemen::factory()->create(['name' => 'Pengembangan Perangkat Lunak & Gim']);
        $industry = Industry::factory()->create([
            'name' => 'PT Maju Jaya',
            'alamat' => 'Jl. Raya Ciomas No. 10, Kab. Bogor',
        ]);
        $student = Student::factory()->create([
            'name' => 'Rasyad Helza',
            'nis' => '0098765432',
            'departemen_id' => $departemen->id,
            'industri_id' => $industry->id,
            'pkl_start' => '2025-11-01',
            'pkl_end' => '2026-05-01',
            'status_pkl' => 'selesai',
        ]);
        $template = CertificateTemplate::factory()->create([
            'anchors' => [
                ['field' => 'nis', 'x' => 50, 'y' => 48, 'size' => 1.5, 'align' => 'center', 'color' => '#1e293b', 'enabled' => true],
                ['field' => 'jurusan', 'x' => 50, 'y' => 51, 'size' => 1.75, 'align' => 'center', 'color' => '#0f172a', 'enabled' => true],
                [
                    'field' => 'custom',
                    'text' => 'Di {{industri}} beralamat di {{alamat_industri}} sejak {{tanggal_mulai}} sampai {{tanggal_selesai}}.',
                    'x' => 50,
                    'y' => 62,
                    'size' => 1.5,
                    'align' => 'center',
                    'color' => '#1e293b',
                    'weight' => 'normal',
                    'maxWidth' => 76,
                    'enabled' => true,
                ],
            ],
        ]);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/print')
                ->where('template.anchors.0.text', '0098765432')
                ->where('template.anchors.1.text', 'Pengembangan Perangkat Lunak & Gim')
                ->where('template.anchors.2.text', 'Di PT Maju Jaya beralamat di Jl. Raya Ciomas No. 10, Kab. Bogor sejak 01 November 2025 sampai 01 Mei 2026.')
                ->where('template.anchors.2.maxWidth', 76)
                ->where('template.anchors.2.weight', 'normal')
            );
    }

    public function test_admin_can_select_global_template_in_assignable_templates(): void
    {
        $global = CertificateTemplate::factory()->global()->create(['name' => 'Template Global']);
        $student = Student::factory()->create();

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('templates', 1)
                ->where('templates.0.id', $global->id)
                ->where('templates.0.name', 'Template Global')
            );
    }

    public function test_print_handles_immutable_period_dates_when_student_dates_are_null(): void
    {
        $period = PKLPeriod::factory()->create([
            'start_period' => '2025-11-01',
            'end_period' => '2026-05-01',
        ]);
        $industry = Industry::factory()->create([
            'name' => 'PT Uji Coba',
            'alamat' => "Jl. Contoh No. 1\nKab. Bogor",
        ]);
        $student = Student::factory()->create([
            'industri_id' => $industry->id,
            'p_k_l_period_id' => $period->id,
            'pkl_start' => null,
            'pkl_end' => null,
            'status_pkl' => 'selesai',
        ]);
        $template = CertificateTemplate::factory()->create([
            'anchors' => [
                [
                    'field' => 'custom',
                    'text' => '{{alamat_industri}} | {{tanggal_mulai}} - {{tanggal_selesai}}',
                    'x' => 50,
                    'y' => 62,
                    'size' => 1.5,
                    'align' => 'center',
                    'color' => '#1e293b',
                    'enabled' => true,
                ],
            ],
        ]);
        $certificate = Certificate::factory()->create([
            'student_id' => $student->id,
            'certificate_template_id' => $template->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/{$student->id}/{$certificate->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('template.anchors.0.text', 'Jl. Contoh No. 1, Kab. Bogor | 01 November 2025 - 01 Mei 2026')
            );
    }

    public function test_index_filters_by_departemen_and_class_and_counts_eligible(): void
    {
        $depA = Departemen::factory()->create(['name' => 'Jurusan A']);
        $depB = Departemen::factory()->create(['name' => 'Jurusan B']);
        $classA = Classes::factory()->create(['departemen_id' => $depA->id]);
        $classB = Classes::factory()->create(['departemen_id' => $depB->id]);

        Student::factory()->create(['departemen_id' => $depA->id, 'class_id' => $classA->id, 'status_pkl' => 'selesai']);
        Student::factory()->create(['departemen_id' => $depA->id, 'class_id' => $classA->id, 'status_pkl' => 'proses']);
        Student::factory()->create(['departemen_id' => $depB->id, 'class_id' => $classB->id, 'status_pkl' => 'selesai']);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat?departemen_id={$depA->id}&class_id={$classA->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/index')
                ->has('students.data', 2)
                ->where('eligibleCount', 1)
                ->has('filterOptions.departemens', 2)
                ->has('filterOptions.classes', 2)
            );
    }

    public function test_bulk_print_stamps_global_templates_and_only_includes_eligible_students(): void
    {
        $global = CertificateTemplate::factory()->global()->create(['name' => 'Global PKL']);
        $individual = CertificateTemplate::factory()->create(['name' => 'Prestasi']);

        $depA = Departemen::factory()->create();
        $depB = Departemen::factory()->create();
        $classA = Classes::factory()->create(['departemen_id' => $depA->id]);
        $classB = Classes::factory()->create(['departemen_id' => $depB->id]);

        $eligibleA = Student::factory()->create([
            'name' => 'Andi Selesai',
            'departemen_id' => $depA->id,
            'class_id' => $classA->id,
            'status_pkl' => 'selesai',
        ]);
        $inProgressA = Student::factory()->create([
            'name' => 'Budi Proses',
            'departemen_id' => $depA->id,
            'class_id' => $classA->id,
            'status_pkl' => 'proses',
        ]);
        $eligibleB = Student::factory()->create([
            'name' => 'Citra Selesai',
            'departemen_id' => $depB->id,
            'class_id' => $classB->id,
            'status_pkl' => 'selesai',
        ]);

        Certificate::factory()->create([
            'student_id' => $eligibleA->id,
            'certificate_template_id' => $individual->id,
        ]);

        $this->actingAs($this->user('admin'))
            ->get('/sertifikat/cetak-masal')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('certificates/bulk-print')
                ->where('eligibleStudentCount', 2)
                ->has('items', 3)
            );

        $this->assertDatabaseMissing('certificates', ['student_id' => $inProgressA->id]);
        $this->assertDatabaseHas('certificates', ['student_id' => $eligibleB->id, 'certificate_template_id' => $global->id]);

        $this->actingAs($this->user('admin'))
            ->get("/sertifikat/cetak-masal?departemen_id={$depA->id}&template_id={$global->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('eligibleStudentCount', 1)
                ->has('items', 1)
                ->where('items.0.studentName', 'Andi Selesai')
                ->where('items.0.title', 'Global PKL')
            );
    }

    public function test_siswa_cannot_access_bulk_print(): void
    {
        $this->actingAs($this->user('siswa'))
            ->get('/sertifikat/cetak-masal')
            ->assertForbidden();
    }

    public function test_pembimbing_bulk_print_is_scoped_to_own_industry(): void
    {
        [$user, $industry] = $this->pembimbingWithIndustry();
        CertificateTemplate::factory()->global()->create();

        Student::factory()->create([
            'name' => 'Siswa Industri Sendiri',
            'industri_id' => $industry->id,
            'status_pkl' => 'selesai',
        ]);
        Student::factory()->create([
            'name' => 'Siswa Industri Lain',
            'status_pkl' => 'selesai',
        ]);

        $this->actingAs($user)
            ->get('/sertifikat/cetak-masal')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('eligibleStudentCount', 1)
                ->has('items', 1)
                ->where('items.0.studentName', 'Siswa Industri Sendiri')
            );
    }

    public function test_index_filters_by_status_selesai_and_belum(): void
    {
        $admin = $this->user('admin');

        Student::factory()->create(['name' => 'Ani Selesai', 'status_pkl' => 'selesai']);
        Student::factory()->create(['name' => 'Budi Berjalan', 'status_pkl' => 'berjalan']);

        $this->actingAs($admin)
            ->get('/sertifikat?status=selesai')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('statusCounts.all', 2)
                ->where('statusCounts.selesai', 1)
                ->where('statusCounts.belum', 1)
                ->has('students.data', 1)
                ->where('students.data.0.name', 'Ani Selesai')
            );

        $this->actingAs($admin)
            ->get('/sertifikat?status=belum')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('students.data', 1)
                ->where('students.data.0.name', 'Budi Berjalan')
            );
    }
}
