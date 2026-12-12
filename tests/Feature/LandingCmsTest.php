<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use App\Support\LandingDefaults;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingCmsTest extends TestCase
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

    public function test_guest_is_redirected_from_landing_cms(): void
    {
        $this->get('/pengaturan-landing-page')->assertRedirect('/login');
    }

    public function test_non_admin_is_forbidden(): void
    {
        $this->actingAs($this->user('guru'))
            ->get('/pengaturan-landing-page')
            ->assertForbidden();

        $this->actingAs($this->user('siswa'))
            ->put('/pengaturan-landing-page', [])
            ->assertForbidden();
    }

    public function test_admin_can_view_landing_cms_with_defaults(): void
    {
        $this->actingAs($this->user('admin'))
            ->get('/pengaturan-landing-page')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('landing-cms/edit')
                ->where('cms.seo.title', LandingDefaults::seo()['title'])
                ->has('cms.features.items', 9)
            );
    }

    public function test_admin_can_update_dynamic_features_and_seo_and_home_renders_them(): void
    {
        $payload = [
            'seo' => [
                'title' => 'SIMONIK Custom SEO Title',
                'description' => 'Deskripsi SEO kustom untuk halaman utama SIMONIK PKL.',
                'keywords' => 'pkl, simonik, smk',
            ],
            ...LandingDefaults::content(),
        ];

        $payload['features']['items'] = [
            [
                'icon' => 'sparkles',
                'title' => 'Fitur Dinamis Pertama',
                'desc' => 'Deskripsi fitur pertama.',
            ],
            [
                'icon' => 'qr-code',
                'title' => 'Fitur Dinamis Kedua',
                'desc' => 'Deskripsi fitur kedua.',
            ],
        ];

        $this->actingAs($this->user('admin'))
            ->put('/pengaturan-landing-page', $payload)
            ->assertRedirect();

        $setting = Setting::firstOrFail();
        $this->assertSame('SIMONIK Custom SEO Title', $setting->seo_title);
        $this->assertCount(2, $setting->landing_content['features']['items']);

        auth()->logout();
        $response = $this->get('/');
        $response->assertOk();
        $response->assertSee('SIMONIK Custom SEO Title');
        $response->assertSee('Deskripsi SEO kustom untuk halaman utama SIMONIK PKL.', false);
        $response->assertSee('application/ld+json', false);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('cms.seo.title', 'SIMONIK Custom SEO Title')
            ->has('cms.features.items', 2)
            ->where('cms.features.items.0.title', 'Fitur Dinamis Pertama')
        );
    }

    public function test_update_rejects_unknown_icon(): void
    {
        $payload = [
            'seo' => LandingDefaults::seo(),
            ...LandingDefaults::content(),
        ];
        $payload['features']['items'][0]['icon'] = 'unknown-icon-xyz';

        $this->actingAs($this->user('admin'))
            ->put('/pengaturan-landing-page', $payload)
            ->assertSessionHasErrors('features.items.0.icon');
    }

    public function test_admin_can_reset_landing_cms_to_defaults(): void
    {
        Setting::query()->create([
            'seo_title' => 'Diubah Sementara',
            'landing_content' => ['hero' => ['badge' => 'Sementara']],
        ]);

        $this->actingAs($this->user('admin'))
            ->post('/pengaturan-landing-page/reset')
            ->assertRedirect();

        $setting = Setting::firstOrFail();
        $this->assertNull($setting->seo_title);
        $this->assertNull($setting->landing_content);
    }

    public function test_sitemap_xml_returns_valid_xml(): void
    {
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('<urlset', false)
            ->assertSee(url('/'), false);
    }
}
