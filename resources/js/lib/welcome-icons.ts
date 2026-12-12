import {
    Award,
    BadgeCheck,
    BarChart3,
    BookOpen,
    Building2,
    CalendarCheck,
    CalendarOff,
    ClipboardList,
    Fingerprint,
    Flame,
    Globe,
    GraduationCap,
    Handshake,
    HeartPulse,
    MailCheck,
    MapPin,
    Megaphone,
    MessagesSquare,
    NotebookPen,
    Phone,
    QrCode,
    ShieldCheck,
    Smartphone,
    Sparkles,
    UserCheck,
    UserCog,
    Users,
    UsersRound,
} from 'lucide-react';
import { createElement } from 'react';
import type { ComponentType } from 'react';

export type WelcomeIconMeta = {
    key: string;
    label: string;
    keywords: string;
    icon: ComponentType<{ className?: string }>;
};

export const WELCOME_ICONS: WelcomeIconMeta[] = [
    {
        key: 'fingerprint',
        label: 'Absensi / Sidik Jari',
        keywords: 'absen kehadiran sidik jari biometrik geofencing',
        icon: Fingerprint,
    },
    {
        key: 'flame',
        label: 'Streak / Semangat',
        keywords: 'streak api gamifikasi semangat jurnal',
        icon: Flame,
    },
    {
        key: 'mail-check',
        label: 'Inbox Persetujuan',
        keywords: 'approval persetujuan izin surat inbox',
        icon: MailCheck,
    },
    {
        key: 'building-2',
        label: 'Industri / DUDI',
        keywords: 'industri perusahaan kantor dudi mitra',
        icon: Building2,
    },
    {
        key: 'bar-chart-3',
        label: 'Statistik / Grafik',
        keywords: 'statistik grafik monitoring laporan analitik',
        icon: BarChart3,
    },
    {
        key: 'messages-square',
        label: 'Forum / Diskusi',
        keywords: 'forum diskusi chat komentar komunikasi',
        icon: MessagesSquare,
    },
    {
        key: 'clipboard-list',
        label: 'Penilaian / Daftar',
        keywords: 'nilai rapor penilaian checklist daftar',
        icon: ClipboardList,
    },
    {
        key: 'smartphone',
        label: 'Aplikasi HP / PWA',
        keywords: 'hp ponsel mobile pwa aplikasi',
        icon: Smartphone,
    },
    {
        key: 'qr-code',
        label: 'QR Verifikasi',
        keywords: 'qr code scan verifikasi sertifikat',
        icon: QrCode,
    },
    {
        key: 'badge-check',
        label: 'Terverifikasi',
        keywords: 'verifikasi centang sah valid pembimbing',
        icon: BadgeCheck,
    },
    {
        key: 'notebook-pen',
        label: 'Jurnal / Catatan',
        keywords: 'jurnal catatan tulis harian buku',
        icon: NotebookPen,
    },
    {
        key: 'map-pin',
        label: 'Lokasi / Peta',
        keywords: 'lokasi gps peta map alamat pin',
        icon: MapPin,
    },
    {
        key: 'calendar-check',
        label: 'Jadwal / Selesai',
        keywords: 'jadwal tanggal kalender selesai rapor',
        icon: CalendarCheck,
    },
    {
        key: 'users',
        label: 'Banyak Pengguna',
        keywords: 'user tim orang banyak peran',
        icon: Users,
    },
    {
        key: 'users-round',
        label: 'Orang Tua / Keluarga',
        keywords: 'orang tua wali murid keluarga',
        icon: UsersRound,
    },
    {
        key: 'user-check',
        label: 'Guru Pembimbing',
        keywords: 'guru pembimbing pengawas user',
        icon: UserCheck,
    },
    {
        key: 'user-cog',
        label: 'Admin / Kaprog',
        keywords: 'admin kaprog pengaturan kelola',
        icon: UserCog,
    },
    {
        key: 'shield-check',
        label: 'Keamanan / Wakasek',
        keywords: 'aman perlindungan wakasek privasi',
        icon: ShieldCheck,
    },
    {
        key: 'graduation-cap',
        label: 'Siswa / Sekolah',
        keywords: 'siswa pelajar sekolah pendidikan lulus',
        icon: GraduationCap,
    },
    {
        key: 'award',
        label: 'Sertifikat / Prestasi',
        keywords: 'sertifikat penghargaan prestasi badge',
        icon: Award,
    },
    {
        key: 'book-open',
        label: 'Panduan / Materi',
        keywords: 'buku panduan dokumentasi belajar',
        icon: BookOpen,
    },
    {
        key: 'megaphone',
        label: 'Pengumuman',
        keywords: 'pengumuman info berita siaran',
        icon: Megaphone,
    },
    {
        key: 'globe',
        label: 'Website / Global',
        keywords: 'web situs internet global link',
        icon: Globe,
    },
    {
        key: 'phone',
        label: 'Telepon / Kontak',
        keywords: 'telepon kontak hubungi nomor',
        icon: Phone,
    },
    {
        key: 'sparkles',
        label: 'Unggulan / Baru',
        keywords: 'bintang fitur unggulan baru ai',
        icon: Sparkles,
    },
    {
        key: 'heart-pulse',
        label: 'Sakit / Kesehatan',
        keywords: 'sakit izin kesehatan medis',
        icon: HeartPulse,
    },
    {
        key: 'calendar-off',
        label: 'Pengajuan Libur',
        keywords: 'libur cuti izin kalender',
        icon: CalendarOff,
    },
    {
        key: 'handshake',
        label: 'Kemitraan / Kerja Sama',
        keywords: 'mitra kerjasama dudi kuota',
        icon: Handshake,
    },
];

const iconMap = new Map(WELCOME_ICONS.map((item) => [item.key, item.icon]));

export function WelcomeIcon({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    const Icon = iconMap.get(name) ?? Sparkles;

    return createElement(Icon, { className });
}
