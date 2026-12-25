import { Link, router } from '@inertiajs/react';
import { Award, Download, Search, TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import {
    bulkPrint,
    index,
    show,
} from '@/actions/App/Http/Controllers/CertificateController';
import { Pagination } from '@/components/ui/pagination';
import { Select } from '@/components/ui/select';
import type { SelectOption } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

type StudentRow = {
    id: number;
    name: string;
    nis: string;
    class: string | null;
    industry: string | null;
    eligible: boolean;
    certificatesCount: number;
};

type Filters = {
    search: string;
    departemen_id: string;
    class_id: string;
    template_id: string;
    status: string;
};

type StatusCounts = {
    all: number;
    selesai: number;
    belum: number;
};

type FilterOptions = {
    departemens: { id: number; name: string }[];
    classes: { id: number; name: string; departemen_id: number }[];
    templates: { id: number; name: string }[];
};

function compactQuery(filters: Filters): Record<string, string> {
    const query: Record<string, string> = {};

    if (filters.search.trim() !== '') {
        query.search = filters.search.trim();
    }

    if (filters.departemen_id !== '') {
        query.departemen_id = filters.departemen_id;
    }

    if (filters.class_id !== '') {
        query.class_id = filters.class_id;
    }

    if (filters.template_id !== '') {
        query.template_id = filters.template_id;
    }

    if (filters.status !== '') {
        query.status = filters.status;
    }

    return query;
}

export default function CertificatesIndex({
    students,
    filters,
    filterOptions,
    statusCounts,
    eligibleCount,
    hasTemplates,
}: {
    students: Paginated<StudentRow>;
    filters: Filters;
    filterOptions: FilterOptions;
    statusCounts: StatusCounts;
    eligibleCount: number;
    hasTemplates: boolean;
}) {
    const [search, setSearch] = useState(filters.search);

    function applyFilter(patch: Partial<Filters>) {
        const next: Filters = {
            ...filters,
            search,
            ...patch,
        };

        // Reset class_id jika jurusan berubah dan kelas tidak cocok lagi.
        if (patch.departemen_id !== undefined && next.class_id !== '') {
            const match = filterOptions.classes.find(
                (c) => String(c.id) === next.class_id,
            );

            if (
                match &&
                next.departemen_id !== '' &&
                String(match.departemen_id) !== next.departemen_id
            ) {
                next.class_id = '';
            }
        }

        router.get(index.url(), compactQuery(next), {
            preserveState: true,
            replace: true,
            preserveScroll: true,
        });
    }

    function clearFilters() {
        setSearch('');
        router.get(
            index.url(),
            {},
            { preserveState: true, replace: true, preserveScroll: true },
        );
    }

    const departemenOptions: SelectOption[] = [
        { value: '', label: 'Semua jurusan' },
        ...filterOptions.departemens.map((d) => ({
            value: String(d.id),
            label: d.name,
        })),
    ];

    const filteredClasses = filters.departemen_id
        ? filterOptions.classes.filter(
              (c) => String(c.departemen_id) === filters.departemen_id,
          )
        : filterOptions.classes;

    const classOptions: SelectOption[] = [
        { value: '', label: 'Semua kelas' },
        ...filteredClasses.map((c) => ({
            value: String(c.id),
            label: c.name,
        })),
    ];

    const templateOptions: SelectOption[] = [
        { value: '', label: 'Semua template' },
        ...filterOptions.templates.map((t) => ({
            value: String(t.id),
            label: t.name,
        })),
    ];

    const hasActiveFilters =
        filters.search !== '' ||
        filters.departemen_id !== '' ||
        filters.class_id !== '' ||
        filters.template_id !== '' ||
        filters.status !== '';

    const canBulkDownload = hasTemplates && eligibleCount > 0;
    const bulkQuery = compactQuery({ ...filters, search, status: '' });

    return (
        <AppLayout title="Sertifikat">
            <section className="rounded-3xl bg-surface p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-base font-bold text-ink">
                            Cetak sertifikat
                        </h2>
                        <p className="text-sm text-muted">
                            {students.total} siswa · {eligibleCount} siap cetak
                            (status selesai)
                        </p>
                    </div>

                    {canBulkDownload ? (
                        <Link
                            href={bulkPrint.url({ query: bulkQuery })}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
                        >
                            <Download className="size-4" />
                            Download Semua ({eligibleCount} siswa)
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title={
                                hasTemplates
                                    ? 'Belum ada siswa berstatus selesai pada filter ini'
                                    : 'Belum ada template sertifikat'
                            }
                            className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white opacity-50"
                        >
                            <Download className="size-4" />
                            Download Semua (0 siswa)
                        </button>
                    )}
                </div>

                {!hasTemplates && (
                    <div className="mt-4 flex items-center gap-2 rounded-2xl bg-warning/10 px-4 py-3 text-sm font-medium text-warning">
                        <TriangleAlert className="size-4 shrink-0" />
                        Belum ada template sertifikat. Buat di menu Template
                        Sertifikat agar sertifikat dapat ditugaskan.
                    </div>
                )}

                {/* Filter Status PKL */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => applyFilter({ status: '' })}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                            filters.status === ''
                                ? 'bg-primary text-white shadow-xs'
                                : 'border border-line bg-canvas/40 text-muted hover:border-primary/40 hover:text-ink',
                        )}
                    >
                        <span>Semua</span>
                        <span
                            className={cn(
                                'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                filters.status === ''
                                    ? 'bg-white/20 text-white'
                                    : 'bg-line text-muted',
                            )}
                        >
                            {statusCounts.all}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => applyFilter({ status: 'selesai' })}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                            filters.status === 'selesai'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'border border-line bg-canvas/40 text-muted hover:border-emerald-500/40 hover:text-ink',
                        )}
                    >
                        <span>Sudah Selesai</span>
                        <span
                            className={cn(
                                'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                filters.status === 'selesai'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                            )}
                        >
                            {statusCounts.selesai}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => applyFilter({ status: 'belum' })}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                            filters.status === 'belum'
                                ? 'bg-slate-600 text-white shadow-xs'
                                : 'border border-line bg-canvas/40 text-muted hover:border-slate-400 hover:text-ink',
                        )}
                    >
                        <span>Belum Selesai</span>
                        <span
                            className={cn(
                                'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                filters.status === 'belum'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-line text-muted',
                            )}
                        >
                            {statusCounts.belum}
                        </span>
                    </button>
                </div>

                {/* Filter bar */}
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilter({ search });
                        }}
                    >
                        <label className="flex items-center gap-2 rounded-xl border border-line bg-canvas/40 px-4 py-2.5 text-sm text-muted">
                            <Search className="size-4 shrink-0" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari nama atau NIS…"
                                className="w-full bg-transparent text-ink placeholder:text-muted focus:outline-none"
                            />
                        </label>
                    </form>

                    <Select
                        value={filters.departemen_id}
                        options={departemenOptions}
                        onChange={(value) =>
                            applyFilter({ departemen_id: value })
                        }
                        ariaLabel="Filter jurusan"
                    />

                    <Select
                        value={filters.class_id}
                        options={classOptions}
                        onChange={(value) => applyFilter({ class_id: value })}
                        ariaLabel="Filter kelas"
                    />

                    <Select
                        value={filters.template_id}
                        options={templateOptions}
                        onChange={(value) =>
                            applyFilter({ template_id: value })
                        }
                        ariaLabel="Filter template sertifikat"
                    />
                </div>

                {hasActiveFilters && (
                    <div className="mt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-primary"
                        >
                            <X className="size-3.5" />
                            Reset filter
                        </button>
                    </div>
                )}

                {students.data.length === 0 ? (
                    <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line py-14 text-center">
                        <Award className="size-8 text-muted" />
                        <p className="text-sm font-medium text-ink">
                            Tidak ada siswa
                        </p>
                    </div>
                ) : (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-160 border-collapse text-left text-sm">
                            <thead>
                                <tr className="text-xs font-semibold tracking-wide text-muted uppercase">
                                    <th className="pb-3 font-semibold">
                                        Siswa
                                    </th>
                                    <th className="pb-3 font-semibold">
                                        Kelas
                                    </th>
                                    <th className="pb-3 font-semibold">
                                        Industri
                                    </th>
                                    <th className="pb-3 font-semibold">
                                        Status PKL
                                    </th>
                                    <th className="pb-3 font-semibold">
                                        Sertifikat
                                    </th>
                                    <th className="pb-3 text-right font-semibold">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {students.data.map((student) => (
                                    <tr key={student.id}>
                                        <td className="py-3">
                                            <p className="font-semibold text-ink">
                                                {student.name}
                                            </p>
                                            <p className="text-xs text-muted">
                                                NIS {student.nis}
                                            </p>
                                        </td>
                                        <td className="py-3 text-ink/80">
                                            {student.class ?? '—'}
                                        </td>
                                        <td className="py-3 text-ink/80">
                                            {student.industry ?? '—'}
                                        </td>
                                        <td className="py-3">
                                            <span
                                                className={cn(
                                                    'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                                                    student.eligible
                                                        ? 'bg-positive/15 text-positive'
                                                        : 'bg-canvas text-muted',
                                                )}
                                            >
                                                {student.eligible
                                                    ? 'Selesai'
                                                    : 'Belum selesai'}
                                            </span>
                                        </td>
                                        <td className="py-3 text-ink/80">
                                            {student.certificatesCount}
                                        </td>
                                        <td className="py-3 text-right">
                                            <Link
                                                href={show.url(student.id)}
                                                className="inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-canvas"
                                            >
                                                Kelola sertifikat
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination meta={students} />
            </section>
        </AppLayout>
    );
}
