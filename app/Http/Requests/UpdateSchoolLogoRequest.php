<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSchoolLogoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('admin') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'logo.required' => 'Pilih file gambar logo sekolah terlebih dahulu.',
            'logo.image' => 'Logo sekolah harus berupa berkas gambar.',
            'logo.mimes' => 'Format logo sekolah harus JPG, PNG, atau WEBP.',
            'logo.max' => 'Ukuran logo sekolah maksimal 2MB.',
        ];
    }
}
