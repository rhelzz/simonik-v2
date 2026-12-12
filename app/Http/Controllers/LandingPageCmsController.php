<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateLandingCmsRequest;
use App\Models\Setting;
use App\Support\LandingDefaults;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pengaturan CMS Landing Page & SEO (khusus Super Admin).
 */
class LandingPageCmsController extends Controller
{
    public function edit(): Response
    {
        $setting = Setting::query()->firstOrCreate([]);

        return Inertia::render('landing-cms/edit', [
            'cms' => LandingDefaults::forSetting($setting),
            'defaults' => [
                'seo' => LandingDefaults::seo(),
                ...LandingDefaults::content(),
            ],
        ]);
    }

    public function update(UpdateLandingCmsRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $seo = $validated['seo'];
        unset($validated['seo']);

        $setting = Setting::query()->firstOrCreate([]);
        $setting->update([
            'seo_title' => $seo['title'],
            'seo_description' => $seo['description'],
            'seo_keywords' => $seo['keywords'] ?? null,
            'landing_content' => $validated,
        ]);

        return back()->with('success', 'Konten landing page dan SEO berhasil disimpan.');
    }

    public function reset(): RedirectResponse
    {
        $setting = Setting::query()->firstOrCreate([]);
        $setting->update([
            'seo_title' => null,
            'seo_description' => null,
            'seo_keywords' => null,
            'landing_content' => null,
        ]);

        return back()->with('success', 'Landing page dan SEO dikembalikan ke bawaan.');
    }
}
