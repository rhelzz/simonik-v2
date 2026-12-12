<?php

namespace Database\Seeders;

use App\Models\CertificateTemplate;
use Illuminate\Database\Seeder;

class CertificateTemplateSeeder extends Seeder
{
    public function run(): void
    {
        CertificateTemplate::updateOrCreate(
            ['name' => 'Sertifikat PKL SMKN 1 Ciomas'],
            [
                'background_path' => 'images/certificate-pkl-default.jpg',
                'scope' => CertificateTemplate::SCOPE_GLOBAL,
                'industry_id' => null,
                'anchors' => [
                    [
                        'field' => 'custom',
                        'text' => 'Nomor {{nomor}}',
                        'x' => 50,
                        'y' => 32.8,
                        'size' => 1.4,
                        'align' => 'center',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'normal',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'nama',
                        'x' => 50,
                        'y' => 40.8,
                        'size' => 3.6,
                        'align' => 'center',
                        'color' => '#9c7b37',
                        'font' => 'Playfair Display',
                        'weight' => 'bold',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'nis',
                        'x' => 50,
                        'y' => 48.2,
                        'size' => 1.55,
                        'align' => 'center',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'medium',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'jurusan',
                        'x' => 50,
                        'y' => 51.3,
                        'size' => 1.75,
                        'align' => 'center',
                        'color' => '#0f172a',
                        'font' => 'Poppins',
                        'weight' => 'bold',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'custom',
                        'text' => "Atas partisipasi dan kontribusinya dalam menyelesaikan program **Praktik Kerja Lapangan (PKL)** di {{industri}} yang beralamat di {{alamat_industri}} terhitung sejak tanggal {{tanggal_mulai}} sampai dengan {{tanggal_selesai}}.\n\nSemoga pengalaman dan keterampilan yang diperoleh selama masa pelatihan ini dapat bermanfaat bagi pengembangan karier dan masa depan.",
                        'x' => 50,
                        'y' => 62.2,
                        'size' => 1.5,
                        'align' => 'center',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'normal',
                        'maxWidth' => 76,
                        'lineHeight' => 1.45,
                        'enabled' => true,
                    ],
                    [
                        'field' => 'custom',
                        'text' => 'Kab. Bogor, {{tanggal}}',
                        'x' => 65.7,
                        'y' => 72.5,
                        'size' => 1.55,
                        'align' => 'left',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'normal',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'custom',
                        'text' => 'Kepala Sekolah',
                        'x' => 65.7,
                        'y' => 75.5,
                        'size' => 1.55,
                        'align' => 'left',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'normal',
                        'enabled' => true,
                    ],
                    [
                        'field' => 'custom',
                        'text' => 'Kartanto, S.Pd, M.M,',
                        'x' => 65.7,
                        'y' => 90,
                        'size' => 1.55,
                        'align' => 'left',
                        'color' => '#1e293b',
                        'font' => 'Poppins',
                        'weight' => 'normal',
                        'enabled' => true,
                    ],
                ],
            ]
        );
    }
}
