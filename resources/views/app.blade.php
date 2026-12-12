<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

        @php($favicon = \App\Models\Setting::query()->first(['favicon', 'updated_at']))
        @php($seo = $page['props']['seo'] ?? null)
        @php($jsonLd = $page['props']['jsonLd'] ?? null)
        @php($seoTitle = is_array($seo) ? ($seo['title'] ?? config('app.name', 'SIMONIK')) : config('app.name', 'SIMONIK'))
        @php($seoDescription = is_array($seo) ? ($seo['description'] ?? 'Sistem Monitoring Praktik Kerja Lapangan (PKL) Sekolah.') : 'Sistem Monitoring Praktik Kerja Lapangan (PKL) Sekolah.')
        @php($seoKeywords = is_array($seo) ? ($seo['keywords'] ?? '') : '')
        @php($ogImage = asset('images/hero-section.jpg'))

        <meta name="description" content="{{ $seoDescription }}">
        @if ($seoKeywords !== '')
            <meta name="keywords" content="{{ $seoKeywords }}">
        @endif
        <meta name="robots" content="{{ is_array($seo) ? 'index, follow' : 'noindex, nofollow' }}">
        <link rel="canonical" href="{{ url()->current() }}">

        {{-- Open Graph & Twitter Card --}}
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="SIMONIK">
        <meta property="og:locale" content="id_ID">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDescription }}">
        <meta property="og:image" content="{{ $ogImage }}">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" content="{{ $seoDescription }}">
        <meta name="twitter:image" content="{{ $ogImage }}">

        @if (is_array($jsonLd))
            <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        <link rel="icon" href="{{ asset($favicon?->favicon ?? 'favicon.ico') }}?v={{ $favicon?->updated_at?->timestamp }}">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- PWA (M6.1) --}}
        <link rel="manifest" href="/build/manifest.webmanifest">
        <meta name="theme-color" content="#4F5BD5">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="SIMONIK">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        {{-- Font pilihan untuk template sertifikat (dipakai di editor & saat cetak). --}}
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Merriweather:wght@400;700&family=Cormorant+Garamond:wght@400;600;700&family=Montserrat:wght@400;500;600;700&family=Great+Vibes&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
