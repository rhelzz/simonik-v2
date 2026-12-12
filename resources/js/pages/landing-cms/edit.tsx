import { router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    Globe,
    HelpCircle,
    LayoutTemplate,
    LoaderCircle,
    Plus,
    RotateCcw,
    Save,
    Search,
    Sparkles,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    reset,
    update,
} from '@/actions/App/Http/Controllers/LandingPageCmsController';
import {
    IconCardList,
    moveArrayItem,
} from '@/components/landing-cms/icon-card-list';
import { IconPicker } from '@/components/landing-cms/icon-picker';
import { AppLayout } from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { LandingCmsData } from '@/types/landing-cms';

type TabKey = 'seo' | 'hero' | 'features' | 'roles' | 'faq';

const TABS: { key: TabKey; label: string; icon: typeof Search }[] = [
    { key: 'seo', label: 'SEO & Preview', icon: Search },
    { key: 'hero', label: 'Hero & Statistik', icon: Sparkles },
    { key: 'features', label: 'Card Fitur', icon: LayoutTemplate },
    { key: 'roles', label: 'Peran & Alur', icon: Users },
    { key: 'faq', label: 'FAQ, CTA & Footer', icon: HelpCircle },
];

const inputClass =
    'w-full rounded-xl border border-line bg-canvas/40 px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none';

export default function LandingCmsEdit({ cms }: { cms: LandingCmsData }) {
    const [tab, setTab] = useState<TabKey>('seo');
    const form = useForm<LandingCmsData>(cms);

    function submit(event: FormEvent) {
        event.preventDefault();
        form.put(update.url(), { preserveScroll: true });
    }

    function resetDefaults() {
        if (
            !confirm(
                'Kembalikan seluruh konten landing page dan SEO ke pengaturan bawaan?',
            )
        ) {
            return;
        }

        router.post(
            reset.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    router.reload({ only: ['cms'] });
                },
            },
        );
    }

    const errors = Object.values(form.errors);

    return (
        <AppLayout title="Landing Page CMS">
            <form onSubmit={submit} className="space-y-5">
                {/* Header aksi */}
                <section className="flex flex-col gap-4 rounded-3xl bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                        <h2 className="text-base font-bold text-ink">
                            Landing Page & SEO CMS
                        </h2>
                        <p className="text-xs text-muted">
                            Ubah teks, tambah/hapus card fitur, atur icon, dan
                            optimalkan meta SEO tanpa mengubah layout.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
                        >
                            <ExternalLink className="size-3.5" />
                            Lihat Halaman
                        </a>
                        <button
                            type="button"
                            onClick={resetDefaults}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-muted transition-colors hover:bg-canvas hover:text-ink"
                        >
                            <RotateCcw className="size-3.5" />
                            Reset Default
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                        >
                            {form.processing ? (
                                <LoaderCircle className="size-4 animate-spin" />
                            ) : (
                                <Save className="size-4" />
                            )}
                            Simpan Perubahan
                        </button>
                    </div>
                </section>

                {errors.length > 0 && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                        Periksa kembali isian yang masih kosong atau melebihi
                        batas karakter ({errors[0]}).
                    </div>
                )}

                {/* Navigasi tab */}
                <div className="flex flex-wrap gap-2">
                    {TABS.map((item) => {
                        const Icon = item.icon;
                        const active = tab === item.key;

                        return (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => setTab(item.key)}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors',
                                    active
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'bg-surface text-muted hover:text-ink',
                                )}
                            >
                                <Icon className="size-4" />
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                {/* TAB 1: SEO */}
                {tab === 'seo' && (
                    <section className="grid gap-6 rounded-3xl bg-surface p-5 sm:p-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                            <div>
                                <h3 className="text-sm font-bold text-ink">
                                    Meta Tag & Search Engine Optimization
                                </h3>
                                <p className="text-xs text-muted">
                                    Dirender langsung dari server untuk Google
                                    Search, Open Graph (WhatsApp/sosmed), dan
                                    JSON-LD.
                                </p>
                            </div>

                            <label className="block space-y-1.5">
                                <span className="flex items-center justify-between text-xs font-semibold text-ink">
                                    <span>SEO Title</span>
                                    <span className="font-normal text-muted">
                                        {form.data.seo.title.length}/120
                                    </span>
                                </span>
                                <input
                                    type="text"
                                    value={form.data.seo.title}
                                    onChange={(e) =>
                                        form.setData('seo', {
                                            ...form.data.seo,
                                            title: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>

                            <label className="block space-y-1.5">
                                <span className="flex items-center justify-between text-xs font-semibold text-ink">
                                    <span>Meta Description</span>
                                    <span
                                        className={cn(
                                            'font-normal',
                                            form.data.seo.description.length >
                                                160
                                                ? 'text-amber-600'
                                                : 'text-muted',
                                        )}
                                    >
                                        {form.data.seo.description.length}/300
                                        (ideal 120–160)
                                    </span>
                                </span>
                                <textarea
                                    rows={3}
                                    value={form.data.seo.description}
                                    onChange={(e) =>
                                        form.setData('seo', {
                                            ...form.data.seo,
                                            description: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>

                            <label className="block space-y-1.5">
                                <span className="text-xs font-semibold text-ink">
                                    Keywords (pisahkan dengan koma)
                                </span>
                                <input
                                    type="text"
                                    value={form.data.seo.keywords}
                                    onChange={(e) =>
                                        form.setData('seo', {
                                            ...form.data.seo,
                                            keywords: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            </label>
                        </div>

                        <div className="space-y-3 lg:col-span-5">
                            <span className="text-xs font-semibold text-muted">
                                Simulasi Tampilan di Google Search
                            </span>
                            <div className="rounded-2xl border border-line bg-canvas/40 p-4">
                                <div className="flex items-center gap-2 text-xs text-muted">
                                    <Globe className="size-3.5 text-primary" />
                                    <span>simonik.smkn1ciomas.sch.id</span>
                                </div>
                                <p className="mt-1.5 line-clamp-1 text-base font-semibold text-primary">
                                    {form.data.seo.title || 'Judul Halaman'}
                                </p>
                                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted">
                                    {form.data.seo.description ||
                                        'Deskripsi halaman akan muncul di sini.'}
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                {/* TAB 2: HERO & STATISTIK */}
                {tab === 'hero' && (
                    <div className="space-y-5">
                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                Bagian Hero (Atas Halaman)
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Badge Kecil
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.badge}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                badge: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Lencana Mengambang
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.floatingBadgeText}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                floatingBadgeText:
                                                    e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Judul Utama (Awal)
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.headlinePrefix}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                headlinePrefix: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Judul Utama (Sorotan Warna)
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.headlineHighlight}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                headlineHighlight:
                                                    e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5 sm:col-span-2">
                                    <span className="text-xs font-semibold text-ink">
                                        Deskripsi Hero
                                    </span>
                                    <textarea
                                        rows={2}
                                        value={form.data.hero.description}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                description: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Tombol Utama
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.primaryCtaLabel}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                primaryCtaLabel: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Tombol Sekunder
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.secondaryCtaLabel}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                secondaryCtaLabel:
                                                    e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Kartu Mengambang (Judul)
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.hero.floatingCardTitle}
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                floatingCardTitle:
                                                    e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Kartu Mengambang (Subjudul)
                                    </span>
                                    <input
                                        type="text"
                                        value={
                                            form.data.hero.floatingCardSubtitle
                                        }
                                        onChange={(e) =>
                                            form.setData('hero', {
                                                ...form.data.hero,
                                                floatingCardSubtitle:
                                                    e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                            </div>
                        </section>

                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <div>
                                <h3 className="text-sm font-bold text-ink">
                                    Bar Statistik (Disarankan 2–4 Item)
                                </h3>
                                <p className="text-xs text-muted">
                                    Kolom otomatis menyesuaikan jumlah item agar
                                    tetap seimbang.
                                </p>
                            </div>
                            <div className="space-y-3">
                                {form.data.stats.map((stat, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col gap-2 rounded-2xl border border-line bg-canvas/25 p-3 sm:flex-row sm:items-center"
                                    >
                                        <input
                                            type="text"
                                            value={stat.value}
                                            onChange={(e) =>
                                                form.setData(
                                                    'stats',
                                                    form.data.stats.map(
                                                        (s, i) =>
                                                            i === index
                                                                ? {
                                                                      ...s,
                                                                      value: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : s,
                                                    ),
                                                )
                                            }
                                            placeholder="Angka / sorotan"
                                            className={cn(
                                                inputClass,
                                                'sm:w-40',
                                            )}
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={stat.label}
                                            onChange={(e) =>
                                                form.setData(
                                                    'stats',
                                                    form.data.stats.map(
                                                        (s, i) =>
                                                            i === index
                                                                ? {
                                                                      ...s,
                                                                      label: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : s,
                                                    ),
                                                )
                                            }
                                            placeholder="Keterangan singkat"
                                            className={inputClass}
                                            required
                                        />
                                        <button
                                            type="button"
                                            disabled={
                                                form.data.stats.length <= 1
                                            }
                                            onClick={() =>
                                                form.setData(
                                                    'stats',
                                                    form.data.stats.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                            aria-label="Hapus statistik"
                                            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                disabled={form.data.stats.length >= 6}
                                onClick={() =>
                                    form.setData('stats', [
                                        ...form.data.stats,
                                        { value: 'Baru', label: 'Keterangan' },
                                    ])
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-primary/50 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
                            >
                                <Plus className="size-4" />
                                Tambah Statistik ({form.data.stats.length}/6)
                            </button>
                        </section>
                    </div>
                )}

                {/* TAB 3: CARD FITUR */}
                {tab === 'features' && (
                    <section className="space-y-5 rounded-3xl bg-surface p-5 sm:p-6">
                        <div>
                            <h3 className="text-sm font-bold text-ink">
                                Section Fitur (Bento Grid Adaptif)
                            </h3>
                            <p className="text-xs text-muted">
                                Klik tombol icon di setiap card untuk memilih
                                icon dari popup. Grid otomatis merapikan lebar
                                baris terakhir agar tidak ada slot kosong.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <label className="space-y-1.5">
                                <span className="text-xs font-semibold text-ink">
                                    Label Kecil (Eyebrow)
                                </span>
                                <input
                                    type="text"
                                    value={form.data.features.eyebrow}
                                    onChange={(e) =>
                                        form.setData('features', {
                                            ...form.data.features,
                                            eyebrow: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>
                            <label className="space-y-1.5 sm:col-span-2">
                                <span className="text-xs font-semibold text-ink">
                                    Judul Section
                                </span>
                                <input
                                    type="text"
                                    value={form.data.features.title}
                                    onChange={(e) =>
                                        form.setData('features', {
                                            ...form.data.features,
                                            title: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>
                            <label className="space-y-1.5 sm:col-span-3">
                                <span className="text-xs font-semibold text-ink">
                                    Deskripsi Section
                                </span>
                                <input
                                    type="text"
                                    value={form.data.features.description}
                                    onChange={(e) =>
                                        form.setData('features', {
                                            ...form.data.features,
                                            description: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>
                        </div>

                        <IconCardList
                            items={form.data.features.items}
                            onChange={(items) =>
                                form.setData('features', {
                                    ...form.data.features,
                                    items,
                                })
                            }
                            maxItems={12}
                            itemLabel="Fitur"
                            firstBadge="Card Utama (Lead)"
                            addLabel="Tambah Card Fitur"
                            defaultIcon="sparkles"
                        />
                    </section>
                )}

                {/* TAB 4: PERAN & ALUR */}
                {tab === 'roles' && (
                    <div className="space-y-5">
                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                Bagian Peran Pengguna
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Judul Section
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.roles.title}
                                        onChange={(e) =>
                                            form.setData('roles', {
                                                ...form.data.roles,
                                                title: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Deskripsi Section
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.roles.description}
                                        onChange={(e) =>
                                            form.setData('roles', {
                                                ...form.data.roles,
                                                description: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                            </div>
                            <IconCardList
                                items={form.data.roles.items}
                                onChange={(items) =>
                                    form.setData('roles', {
                                        ...form.data.roles,
                                        items,
                                    })
                                }
                                maxItems={10}
                                itemLabel="Peran"
                                addLabel="Tambah Peran"
                                defaultIcon="users"
                            />
                        </section>

                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                Bagian Cara Kerja (Alur)
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Eyebrow
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.howItWorks.eyebrow}
                                        onChange={(e) =>
                                            form.setData('howItWorks', {
                                                ...form.data.howItWorks,
                                                eyebrow: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5 sm:col-span-2">
                                    <span className="text-xs font-semibold text-ink">
                                        Judul Section
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.howItWorks.title}
                                        onChange={(e) =>
                                            form.setData('howItWorks', {
                                                ...form.data.howItWorks,
                                                title: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5 sm:col-span-3">
                                    <span className="text-xs font-semibold text-ink">
                                        Deskripsi Section
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.howItWorks.description}
                                        onChange={(e) =>
                                            form.setData('howItWorks', {
                                                ...form.data.howItWorks,
                                                description: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                            </div>
                            <IconCardList
                                items={form.data.howItWorks.items}
                                onChange={(items) =>
                                    form.setData('howItWorks', {
                                        ...form.data.howItWorks,
                                        items,
                                    })
                                }
                                maxItems={6}
                                itemLabel="Langkah"
                                addLabel="Tambah Langkah"
                                defaultIcon="badge-check"
                            />
                        </section>
                    </div>
                )}

                {/* TAB 5: FAQ, CTA & FOOTER */}
                {tab === 'faq' && (
                    <div className="space-y-5">
                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                FAQ (Otomatis Terindeks JSON-LD FAQPage)
                            </h3>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-semibold text-ink">
                                    Judul Section FAQ
                                </span>
                                <input
                                    type="text"
                                    value={form.data.faq.title}
                                    onChange={(e) =>
                                        form.setData('faq', {
                                            ...form.data.faq,
                                            title: e.target.value,
                                        })
                                    }
                                    className={inputClass}
                                    required
                                />
                            </label>

                            <div className="space-y-3">
                                {form.data.faq.items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="rounded-2xl border border-line bg-canvas/25 p-4"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-muted">
                                                Pertanyaan #{index + 1}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    disabled={index === 0}
                                                    onClick={() =>
                                                        form.setData('faq', {
                                                            ...form.data.faq,
                                                            items: moveArrayItem(
                                                                form.data.faq
                                                                    .items,
                                                                index,
                                                                index - 1,
                                                            ),
                                                        })
                                                    }
                                                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface disabled:opacity-30"
                                                >
                                                    <ArrowUp className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={
                                                        index ===
                                                        form.data.faq.items
                                                            .length -
                                                            1
                                                    }
                                                    onClick={() =>
                                                        form.setData('faq', {
                                                            ...form.data.faq,
                                                            items: moveArrayItem(
                                                                form.data.faq
                                                                    .items,
                                                                index,
                                                                index + 1,
                                                            ),
                                                        })
                                                    }
                                                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface disabled:opacity-30"
                                                >
                                                    <ArrowDown className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        form.setData('faq', {
                                                            ...form.data.faq,
                                                            items: form.data.faq.items.filter(
                                                                (_, i) =>
                                                                    i !== index,
                                                            ),
                                                        })
                                                    }
                                                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-500"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="mt-2 space-y-2">
                                            <input
                                                type="text"
                                                value={item.q}
                                                onChange={(e) =>
                                                    form.setData('faq', {
                                                        ...form.data.faq,
                                                        items: form.data.faq.items.map(
                                                            (f, i) =>
                                                                i === index
                                                                    ? {
                                                                          ...f,
                                                                          q: e
                                                                              .target
                                                                              .value,
                                                                      }
                                                                    : f,
                                                        ),
                                                    })
                                                }
                                                placeholder="Pertanyaan"
                                                className={inputClass}
                                                required
                                            />
                                            <textarea
                                                rows={2}
                                                value={item.a}
                                                onChange={(e) =>
                                                    form.setData('faq', {
                                                        ...form.data.faq,
                                                        items: form.data.faq.items.map(
                                                            (f, i) =>
                                                                i === index
                                                                    ? {
                                                                          ...f,
                                                                          a: e
                                                                              .target
                                                                              .value,
                                                                      }
                                                                    : f,
                                                        ),
                                                    })
                                                }
                                                placeholder="Jawaban"
                                                className={inputClass}
                                                required
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                disabled={form.data.faq.items.length >= 15}
                                onClick={() =>
                                    form.setData('faq', {
                                        ...form.data.faq,
                                        items: [
                                            ...form.data.faq.items,
                                            {
                                                q: 'Pertanyaan baru?',
                                                a: 'Jawaban singkat.',
                                            },
                                        ],
                                    })
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-primary/50 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
                            >
                                <Plus className="size-4" />
                                Tambah FAQ ({form.data.faq.items.length}/15)
                            </button>
                        </section>

                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                Banner CTA Bawah
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Judul CTA
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.cta.title}
                                        onChange={(e) =>
                                            form.setData('cta', {
                                                ...form.data.cta,
                                                title: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Label Tombol
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.cta.buttonLabel}
                                        onChange={(e) =>
                                            form.setData('cta', {
                                                ...form.data.cta,
                                                buttonLabel: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5 sm:col-span-2">
                                    <span className="text-xs font-semibold text-ink">
                                        Deskripsi CTA
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.cta.description}
                                        onChange={(e) =>
                                            form.setData('cta', {
                                                ...form.data.cta,
                                                description: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                            </div>
                        </section>

                        <section className="space-y-4 rounded-3xl bg-surface p-5 sm:p-6">
                            <h3 className="text-sm font-bold text-ink">
                                Footer & Kontak Sekolah
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Subjudul Sekolah
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.footer.schoolSubtitle}
                                        onChange={(e) =>
                                            form.setData('footer', {
                                                ...form.data.footer,
                                                schoolSubtitle: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs font-semibold text-ink">
                                        Deskripsi Footer
                                    </span>
                                    <input
                                        type="text"
                                        value={form.data.footer.description}
                                        onChange={(e) =>
                                            form.setData('footer', {
                                                ...form.data.footer,
                                                description: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                        required
                                    />
                                </label>
                            </div>

                            <div className="space-y-3">
                                {form.data.footer.contacts.map(
                                    (contact, index) => (
                                        <div
                                            key={index}
                                            className="flex flex-col gap-2 rounded-2xl border border-line bg-canvas/25 p-3 sm:flex-row sm:items-center"
                                        >
                                            <IconPicker
                                                value={contact.icon}
                                                onChange={(icon) =>
                                                    form.setData('footer', {
                                                        ...form.data.footer,
                                                        contacts:
                                                            form.data.footer.contacts.map(
                                                                (c, i) =>
                                                                    i === index
                                                                        ? {
                                                                              ...c,
                                                                              icon,
                                                                          }
                                                                        : c,
                                                            ),
                                                    })
                                                }
                                            />
                                            <input
                                                type="text"
                                                value={contact.label}
                                                onChange={(e) =>
                                                    form.setData('footer', {
                                                        ...form.data.footer,
                                                        contacts:
                                                            form.data.footer.contacts.map(
                                                                (c, i) =>
                                                                    i === index
                                                                        ? {
                                                                              ...c,
                                                                              label: e
                                                                                  .target
                                                                                  .value,
                                                                          }
                                                                        : c,
                                                            ),
                                                    })
                                                }
                                                placeholder="Teks kontak"
                                                className={inputClass}
                                                required
                                            />
                                            <input
                                                type="text"
                                                value={contact.href}
                                                onChange={(e) =>
                                                    form.setData('footer', {
                                                        ...form.data.footer,
                                                        contacts:
                                                            form.data.footer.contacts.map(
                                                                (c, i) =>
                                                                    i === index
                                                                        ? {
                                                                              ...c,
                                                                              href: e
                                                                                  .target
                                                                                  .value,
                                                                          }
                                                                        : c,
                                                            ),
                                                    })
                                                }
                                                placeholder="URL opsional (https://...)"
                                                className={inputClass}
                                            />
                                            <button
                                                type="button"
                                                disabled={
                                                    form.data.footer.contacts
                                                        .length <= 1
                                                }
                                                onClick={() =>
                                                    form.setData('footer', {
                                                        ...form.data.footer,
                                                        contacts:
                                                            form.data.footer.contacts.filter(
                                                                (_, i) =>
                                                                    i !== index,
                                                            ),
                                                    })
                                                }
                                                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    ),
                                )}
                            </div>
                        </section>
                    </div>
                )}
            </form>
        </AppLayout>
    );
}
