<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Http\Requests\UpdateIndustryDudiProfileRequest;
use App\Http\Requests\UpdateIndustryLogoRequest;
use App\Http\Requests\UpdateStudentProfileRequest;
use App\Models\Industry;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Halaman pengaturan akun (info akun + ganti sandi + data diri siswa).
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $student = $user->hasRole('siswa') ? $user->students : null;
        $industry = $user->hasRole('pembimbing') ? $user->pembimbing?->industry : null;

        return Inertia::render('profile/edit', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $user->hasRole('pembimbing') ? $industry?->logoUrl : null,
            ],
            'student' => $student ? [
                'nis' => $student->nis,
                'placeOfBirth' => $student->placeOfBirth,
                'dateOfBirth' => $student->dateOfBirth?->format('Y-m-d'),
                'gender' => $student->gender,
                'bloodType' => $student->bloodType,
                'alamat' => $student->alamat,
                'image' => $student->image,
                'complete' => $student->hasCompleteProfile(),
            ] : null,
            'industry' => $industry ? [
                'id' => $industry->id,
                'nib' => $industry->nib,
                'name' => $industry->name,
                'bidang' => $industry->bidang,
                'alamat' => $industry->alamat,
                'rt' => $industry->rt,
                'rw' => $industry->rw,
                'dusun' => $industry->dusun,
                'kelurahan' => $industry->kelurahan,
                'kecamatan' => $industry->kecamatan,
                'kode_pos' => $industry->kode_pos,
                'latitude' => $industry->latitude,
                'longitude' => $industry->longitude,
                'email' => $industry->email,
                'website' => $industry->website,
                'npwp' => $industry->npwp,
                'logoUrl' => $industry->logoUrl,
                'complete' => $industry->hasCompleteDudiProfile(),
            ] : null,
        ]);
    }

    /**
     * Perbarui nama & email akun sendiri.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    /**
     * Siswa melengkapi data dirinya sendiri. Diambil dari `$request->user()`,
     * bukan route-model-binding — tidak ada id di URL yang bisa ditebak untuk
     * mengedit data diri siswa lain.
     */
    public function updateStudentProfile(UpdateStudentProfileRequest $request): RedirectResponse
    {
        /** @var Student|null $student */
        $student = $request->user()->students;

        abort_unless($student !== null, 404);

        $data = $request->validated();

        if ($request->hasFile('image')) {
            $path = $student->getRawOriginal('image');

            if ($path) {
                Storage::disk('public')->delete($path);
            }

            $data['image'] = $request->file('image')->store('students', 'public');
        }

        $student->update($data);

        return back()->with('success', 'Data diri berhasil diperbarui.');
    }

    /**
     * Pembimbing melengkapi data Profil Industri (DUDI).
     */
    public function updateIndustryProfile(UpdateIndustryDudiProfileRequest $request): RedirectResponse
    {
        /** @var Industry|null $industry */
        $industry = $request->user()->pembimbing?->industry;

        abort_unless($industry !== null, 404);

        $industry->update($request->validated());

        return back()->with('success', 'Profil Industri berhasil diperbarui.');
    }

    /**
     * Pembimbing mengunggah / mengganti logo perusahaan (otomatis menjadi
     * avatar pembimbing & tampil pada kop surat penilaian PKL).
     */
    public function updateIndustryLogo(UpdateIndustryLogoRequest $request): RedirectResponse
    {
        /** @var Industry|null $industry */
        $industry = $request->user()->pembimbing?->industry;

        abort_unless($industry !== null, 404);

        if ($industry->logo_path) {
            Storage::disk('public')->delete($industry->logo_path);
        }

        $path = $request->file('logo')->store('industry-logos', 'public');
        $industry->update(['logo_path' => $path]);

        return back()->with('success', 'Logo perusahaan berhasil diperbarui.');
    }
}
