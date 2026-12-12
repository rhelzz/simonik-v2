<?php

namespace App\Support;

use App\Models\Setting;

final class LandingDefaults
{
    /** @var array<int, string> */
    public const ALLOWED_ICONS = [
        'fingerprint',
        'flame',
        'mail-check',
        'building-2',
        'bar-chart-3',
        'messages-square',
        'clipboard-list',
        'smartphone',
        'qr-code',
        'badge-check',
        'notebook-pen',
        'map-pin',
        'calendar-check',
        'users',
        'users-round',
        'user-check',
        'user-cog',
        'shield-check',
        'graduation-cap',
        'award',
        'book-open',
        'megaphone',
        'globe',
        'phone',
        'sparkles',
        'heart-pulse',
        'calendar-off',
        'handshake',
    ];

    /**
     * @return array<string, mixed>
     */
    public static function seo(): array
    {
        return [
            'title' => 'SIMONIK — Sistem Monitoring PKL Sekolah',
            'description' => 'Pantau absensi foto & GPS, jurnal harian, penempatan industri, penilaian, rapor digital, dan sertifikat PKL secara real-time dalam satu layar.',
            'keywords' => 'SIMONIK, monitoring PKL, absensi PKL, jurnal PKL, prakerin, SMK, SMKN 1 Ciomas, rapor PKL',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function content(): array
    {
        return [
            'hero' => [
                'badge' => 'Sistem Monitoring PKL Sekolah',
                'headlinePrefix' => 'Pantau PKL siswa,',
                'headlineHighlight' => 'satu layar',
                'description' => 'Absensi, jurnal kegiatan, penempatan industri, dan verifikasi pembimbing dalam satu tempat agar sekolah, guru, dan mitra industri memantau PKL secara real-time.',
                'primaryCtaLabel' => 'Masuk ke SIMONIK',
                'secondaryCtaLabel' => 'Lihat fitur',
                'floatingBadgeText' => '100% terpantau',
                'floatingCardTitle' => 'Kehadiran terverifikasi',
                'floatingCardSubtitle' => '07:28 · di lokasi industri',
            ],
            'stats' => [
                ['value' => '1 layar', 'label' => 'Semua data PKL terpusat'],
                ['value' => 'Real-time', 'label' => 'Absensi & jurnal langsung terlihat'],
                ['value' => '7 peran', 'label' => 'Sekolah, guru, DUDI, siswa & orang tua'],
                ['value' => 'QR', 'label' => 'Rapor & sertifikat terverifikasi digital'],
            ],
            'features' => [
                'eyebrow' => 'Fitur',
                'title' => 'Semua kebutuhan monitoring PKL',
                'description' => 'Dari pendataan siswa sampai verifikasi industri, dirancang untuk semua peran di ekosistem PKL.',
                'items' => [
                    [
                        'icon' => 'fingerprint',
                        'title' => 'Absensi cerdas & geofencing',
                        'desc' => 'Presensi foto live dengan GPS terkunci radius industri, jam kerja dinamis, deteksi anomali lokasi, serta dukungan mode WFO/WFA.',
                    ],
                    [
                        'icon' => 'flame',
                        'title' => 'Jurnal harian & gamifikasi',
                        'desc' => 'Siswa menulis jurnal kegiatan PKL dari HP, lengkap dengan pencatatan daily streak dan badge pencapaian.',
                    ],
                    [
                        'icon' => 'mail-check',
                        'title' => 'Perizinan & inbox persetujuan',
                        'desc' => 'Pengajuan libur, sakit/izin berbukti, serta presensi WFA diproses cepat oleh pembimbing, guru, atau kaprog di satu tempat.',
                    ],
                    [
                        'icon' => 'building-2',
                        'title' => 'Penempatan, kuota & peta DUDI',
                        'desc' => 'Plotting siswa ke mitra industri, pantau sisa kuota penempatan, serta atur titik koordinat dan radius lokasi di peta.',
                    ],
                    [
                        'icon' => 'bar-chart-3',
                        'title' => 'Monitoring & statistik global',
                        'desc' => 'Pantau kehadiran, jurnal, dan performa siswa secara real-time dan berjenjang dari jurusan, kelas, hingga per murid.',
                    ],
                    [
                        'icon' => 'messages-square',
                        'title' => 'Forum PKL, pengumuman & panduan',
                        'desc' => 'Ruang diskusi lintas peran bertopik, papan pengumuman resmi sesuai sasaran, serta unduhan panduan PKL digital.',
                    ],
                    [
                        'icon' => 'clipboard-list',
                        'title' => 'Penilaian & rapor digital',
                        'desc' => 'Input nilai aspek teknis dan non-teknis terkompilasi otomatis menjadi rekap penilaian dan rapor PKL siap cetak.',
                    ],
                    [
                        'icon' => 'smartphone',
                        'title' => 'Siap dipasang di HP (PWA)',
                        'desc' => 'Dirancang mobile-first sebagai Progressive Web App yang bisa dipasang langsung di layar utama ponsel tanpa toko aplikasi.',
                    ],
                    [
                        'icon' => 'qr-code',
                        'title' => 'Sertifikat kustom & rapor ber-QR',
                        'desc' => 'Sekolah dan industri dapat memakai template sertifikat kustom, dilengkapi QR bertanda tangan digital pada rapor untuk cek keaslian publik.',
                    ],
                ],
            ],
            'roles' => [
                'title' => 'Satu sistem, tujuh peran terhubung',
                'description' => 'Setiap pihak di ekosistem PKL mendapatkan tampilan dan hak akses yang sesuai perannya.',
                'items' => [
                    [
                        'icon' => 'user-cog',
                        'title' => 'Admin & Kepala Program',
                        'desc' => 'Kelola data master, periode PKL, plotting penempatan siswa, aspek penilaian, serta persetujuan tingkat jurusan.',
                    ],
                    [
                        'icon' => 'shield-check',
                        'title' => 'Wakasek Humas / Hubin',
                        'desc' => 'Pantau statistik PKL lintas jurusan, kelola kemitraan dan kuota industri, serta catat akuntabilitas dana PKL.',
                    ],
                    [
                        'icon' => 'user-check',
                        'title' => 'Guru Pembimbing',
                        'desc' => 'Verifikasi jurnal dan kehadiran, proses pengajuan libur atau WFA, serta pantau siswa dan lokasi DUDI bimbingan.',
                    ],
                    [
                        'icon' => 'building-2',
                        'title' => 'Pembimbing Industri / DUDI',
                        'desc' => 'Atur jam kerja dan radius lokasi industri, konfirmasi kehadiran serta sakit/izin, beri nilai, dan kelola template sertifikat.',
                    ],
                    [
                        'icon' => 'graduation-cap',
                        'title' => 'Siswa',
                        'desc' => 'Absen foto dan GPS (WFO/WFA), isi jurnal harian dengan streak dan badge, ajukan izin/libur, ikut forum, dan unduh dokumen PKL.',
                    ],
                    [
                        'icon' => 'users-round',
                        'title' => 'Orang Tua',
                        'desc' => 'Pantau kehadiran harian, isi jurnal kegiatan, serta lihat rekap penilaian dan rapor PKL putra-putri secara transparan.',
                    ],
                ],
            ],
            'howItWorks' => [
                'eyebrow' => 'Cara kerja',
                'title' => 'Dari absen sampai sertifikat',
                'description' => 'Empat langkah sederhana yang berjalan otomatis setiap hari PKL.',
                'items' => [
                    [
                        'icon' => 'map-pin',
                        'title' => 'Absen di lokasi',
                        'desc' => 'Siswa absen masuk/pulang sesuai jam kerja dan radius industri, dengan foto live serta mode WFO/WFA.',
                    ],
                    [
                        'icon' => 'notebook-pen',
                        'title' => 'Isi jurnal harian',
                        'desc' => 'Kegiatan hari itu ditulis di jurnal sekaligus membangun streak harian dan mengumpulkan badge.',
                    ],
                    [
                        'icon' => 'badge-check',
                        'title' => 'Diverifikasi pembimbing',
                        'desc' => 'Pembimbing dan guru memeriksa jurnal serta menyetujui pengajuan WFA, libur, atau sakit/izin di inbox persetujuan.',
                    ],
                    [
                        'icon' => 'calendar-check',
                        'title' => 'Nilai & rapor keluar',
                        'desc' => 'Penilaian terkumpul menjadi rapor digital dan sertifikat PKL yang siap dicetak.',
                    ],
                ],
            ],
            'faq' => [
                'title' => 'Pertanyaan yang sering ditanya',
                'items' => [
                    [
                        'q' => 'Bagaimana cara mendapatkan akun?',
                        'a' => 'Akun dibuat dan dibagikan oleh admin sekolah. Hubungi Kaprog atau Wakasek Humas untuk mendapatkan akses.',
                    ],
                    [
                        'q' => 'Apakah bisa dipakai dan dipasang dari HP?',
                        'a' => 'Ya. SIMONIK dirancang mobile-first dan mendukung PWA sehingga bisa langsung dipasang ke layar utama ponsel tanpa perlu mengunduh lewat toko aplikasi.',
                    ],
                    [
                        'q' => 'Apakah orang tua bisa memantau PKL anaknya?',
                        'a' => 'Bisa. Orang tua memiliki akun khusus untuk memantau rekap absensi, jurnal harian, hingga penilaian dan rapor PKL putra-putrinya.',
                    ],
                    [
                        'q' => 'Bagaimana jika siswa sakit, izin, atau tugas di luar lokasi (WFA)?',
                        'a' => 'Siswa dapat mengajukan sakit/izin beserta bukti, pengajuan libur, atau presensi mode WFA dari aplikasi. Permintaan otomatis masuk ke Inbox Persetujuan pembimbing, guru, atau kaprog.',
                    ],
                    [
                        'q' => 'Bagaimana keaslian rapor dijamin?',
                        'a' => 'Setiap rapor memuat QR bertanda tangan digital yang bisa dipindai untuk memverifikasi keasliannya secara publik kapan saja.',
                    ],
                ],
            ],
            'cta' => [
                'title' => 'Siap memantau PKL lebih rapi?',
                'description' => 'Masuk dengan akun yang diberikan sekolah untuk mulai mengelola dan memantau kegiatan PKL.',
                'buttonLabel' => 'Masuk sekarang',
            ],
            'footer' => [
                'schoolSubtitle' => 'SMKN 1 Ciomas',
                'description' => 'Satu sistem untuk memantau absensi, jurnal, dan penilaian Praktik Kerja Lapangan siswa secara real-time.',
                'contacts' => [
                    [
                        'icon' => 'map-pin',
                        'label' => 'Jl. Raya Laladon, Ds. Laladon, Kec. Ciomas, Kab. Bogor, Jawa Barat 16610',
                        'href' => '',
                    ],
                    [
                        'icon' => 'phone',
                        'label' => '(0251) 8631261',
                        'href' => '',
                    ],
                    [
                        'icon' => 'globe',
                        'label' => 'smkn1ciomas.sch.id',
                        'href' => 'https://www.smkn1ciomas.sch.id',
                    ],
                ],
            ],
        ];
    }

    /**
     * Gabungkan konfigurasi tersimpan dengan nilai bawaan agar section selalu lengkap.
     *
     * @return array<string, mixed>
     */
    public static function forSetting(?Setting $setting): array
    {
        $defaults = self::content();
        $saved = $setting->landing_content ?? [];

        return [
            'seo' => [
                'title' => filled($setting?->seo_title) ? (string) $setting->seo_title : self::seo()['title'],
                'description' => filled($setting?->seo_description) ? (string) $setting->seo_description : self::seo()['description'],
                'keywords' => filled($setting?->seo_keywords) ? (string) $setting->seo_keywords : self::seo()['keywords'],
            ],
            'hero' => array_merge($defaults['hero'], is_array($saved['hero'] ?? null) ? $saved['hero'] : []),
            'stats' => is_array($saved['stats'] ?? null) ? array_values($saved['stats']) : $defaults['stats'],
            'features' => [
                ...$defaults['features'],
                ...(is_array($saved['features'] ?? null) ? $saved['features'] : []),
                'items' => is_array($saved['features']['items'] ?? null)
                    ? array_values($saved['features']['items'])
                    : $defaults['features']['items'],
            ],
            'roles' => [
                ...$defaults['roles'],
                ...(is_array($saved['roles'] ?? null) ? $saved['roles'] : []),
                'items' => is_array($saved['roles']['items'] ?? null)
                    ? array_values($saved['roles']['items'])
                    : $defaults['roles']['items'],
            ],
            'howItWorks' => [
                ...$defaults['howItWorks'],
                ...(is_array($saved['howItWorks'] ?? null) ? $saved['howItWorks'] : []),
                'items' => is_array($saved['howItWorks']['items'] ?? null)
                    ? array_values($saved['howItWorks']['items'])
                    : $defaults['howItWorks']['items'],
            ],
            'faq' => [
                ...$defaults['faq'],
                ...(is_array($saved['faq'] ?? null) ? $saved['faq'] : []),
                'items' => is_array($saved['faq']['items'] ?? null)
                    ? array_values($saved['faq']['items'])
                    : $defaults['faq']['items'],
            ],
            'cta' => array_merge($defaults['cta'], is_array($saved['cta'] ?? null) ? $saved['cta'] : []),
            'footer' => [
                ...$defaults['footer'],
                ...(is_array($saved['footer'] ?? null) ? $saved['footer'] : []),
                'contacts' => is_array($saved['footer']['contacts'] ?? null)
                    ? array_values($saved['footer']['contacts'])
                    : $defaults['footer']['contacts'],
            ],
        ];
    }
}
