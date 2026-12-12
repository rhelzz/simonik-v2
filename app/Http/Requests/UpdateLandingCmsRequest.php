<?php

namespace App\Http\Requests;

use App\Support\LandingDefaults;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLandingCmsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $iconRule = ['required', 'string', Rule::in(LandingDefaults::ALLOWED_ICONS)];

        return [
            'seo.title' => ['required', 'string', 'max:120'],
            'seo.description' => ['required', 'string', 'max:300'],
            'seo.keywords' => ['nullable', 'string', 'max:255'],

            'hero.badge' => ['required', 'string', 'max:80'],
            'hero.headlinePrefix' => ['required', 'string', 'max:100'],
            'hero.headlineHighlight' => ['required', 'string', 'max:60'],
            'hero.description' => ['required', 'string', 'max:400'],
            'hero.primaryCtaLabel' => ['required', 'string', 'max:50'],
            'hero.secondaryCtaLabel' => ['required', 'string', 'max:50'],
            'hero.floatingBadgeText' => ['required', 'string', 'max:50'],
            'hero.floatingCardTitle' => ['required', 'string', 'max:60'],
            'hero.floatingCardSubtitle' => ['required', 'string', 'max:80'],

            'stats' => ['required', 'array', 'min:1', 'max:6'],
            'stats.*.value' => ['required', 'string', 'max:30'],
            'stats.*.label' => ['required', 'string', 'max:80'],

            'features.eyebrow' => ['required', 'string', 'max:40'],
            'features.title' => ['required', 'string', 'max:120'],
            'features.description' => ['required', 'string', 'max:260'],
            'features.items' => ['required', 'array', 'min:1', 'max:12'],
            'features.items.*.icon' => $iconRule,
            'features.items.*.title' => ['required', 'string', 'max:80'],
            'features.items.*.desc' => ['required', 'string', 'max:260'],

            'roles.title' => ['required', 'string', 'max:120'],
            'roles.description' => ['required', 'string', 'max:260'],
            'roles.items' => ['required', 'array', 'min:1', 'max:10'],
            'roles.items.*.icon' => $iconRule,
            'roles.items.*.title' => ['required', 'string', 'max:80'],
            'roles.items.*.desc' => ['required', 'string', 'max:260'],

            'howItWorks.eyebrow' => ['required', 'string', 'max:40'],
            'howItWorks.title' => ['required', 'string', 'max:120'],
            'howItWorks.description' => ['required', 'string', 'max:260'],
            'howItWorks.items' => ['required', 'array', 'min:1', 'max:6'],
            'howItWorks.items.*.icon' => $iconRule,
            'howItWorks.items.*.title' => ['required', 'string', 'max:80'],
            'howItWorks.items.*.desc' => ['required', 'string', 'max:260'],

            'faq.title' => ['required', 'string', 'max:120'],
            'faq.items' => ['present', 'array', 'max:15'],
            'faq.items.*.q' => ['required', 'string', 'max:180'],
            'faq.items.*.a' => ['required', 'string', 'max:500'],

            'cta.title' => ['required', 'string', 'max:120'],
            'cta.description' => ['required', 'string', 'max:260'],
            'cta.buttonLabel' => ['required', 'string', 'max:50'],

            'footer.schoolSubtitle' => ['required', 'string', 'max:80'],
            'footer.description' => ['required', 'string', 'max:260'],
            'footer.contacts' => ['required', 'array', 'min:1', 'max:6'],
            'footer.contacts.*.icon' => $iconRule,
            'footer.contacts.*.label' => ['required', 'string', 'max:160'],
            'footer.contacts.*.href' => ['nullable', 'string', 'max:255'],
        ];
    }
}
