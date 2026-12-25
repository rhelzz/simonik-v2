import { Link, useForm } from '@inertiajs/react';
import {
    ChevronRight,
    Download,
    Fingerprint,
    Network,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { classes } from '@/actions/App/Http/Controllers/AttendanceMonitorController';
import { DailyRoster } from '@/components/attendance-monitor/daily-roster';
import type {
    RosterCategory,
    RosterRow,
} from '@/components/attendance-monitor/daily-roster';
import { ResetAttendanceModal } from '@/components/attendance-monitor/reset-modal';
import type { ResetOption } from '@/components/attendance-monitor/reset-modal';
import { RateCard } from '@/components/dashboard/widgets';
import type { RateByRange } from '@/components/dashboard/widgets';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { ScopeNote } from '@/components/ui/scope-note';
import { AppLayout } from '@/layouts/app-layout';
import type { Paginated } from '@/types';

type DepartemenCard = {
    id: number;
    name: string;
    students: number;
};

type Props = {
    departemens: DepartemenCard[];
    scopeLabel: string;
    attendanceRate: RateByRange;
    roster: Paginated<RosterRow>;
    summary: Record<RosterCategory, number> & { sudah: number; belum: number };
    filters: {
        tanggal: string;
        category: RosterCategory;
        search: string;
        industri: number | null;
    };
    filterIndustries: ResetOption[];
    dateLabel: string;
    can: {
        proxyAttendance: boolean;
        reset: boolean;
        exportRecap: boolean;
        importRecap: boolean;
    };
    classOptions: ResetOption[];
    industryOptions: ResetOption[];
};

export default function AttendanceMonitorIndex({
    departemens,
    scopeLabel,
    attendanceRate,
    roster,
    summary,
    filters,
    filterIndustries,
    dateLabel,
    can,
    classOptions,
    industryOptions,
}: Props) {
    const [resetOpen, setResetOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const importForm = useForm<{ file: File | null }>({ file: null });

    function submitImport(event: React.FormEvent) {
        event.preventDefault();

        importForm.post('/monitoring/absen/rekap/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                importForm.reset();
                setImportOpen(false);
            },
        });
    }

    return (
        <AppLayout title="Data Absen">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Breadcrumb items={[{ label: 'Data Absen' }]} />

                <div className="flex flex-wrap items-center gap-2">
                    {can.exportRecap && (
                        <a
                            href="/monitoring/absen/rekap/export"
                            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
                        >
                            <Download className="size-4" />
                            Export Rekap Excel
                        </a>
                    )}

                    {can.importRecap && (
                        <button
                            type="button"
                            onClick={() => setImportOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                            <Upload className="size-4" />
                            Import Rekap Excel
                        </button>
                    )}

                    {can.reset && (
                        <button
                            type="button"
                            onClick={() => setResetOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10"
                        >
                            <Trash2 className="size-4" />
                            Reset data absen
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-4">
                <RateCard
                    icon={Fingerprint}
                    title="Rate absensi"
                    subtitle={scopeLabel}
                    data={attendanceRate}
                    tint="bg-primary-soft text-primary"
                />
            </div>

            {/* Pertanyaan harian ("siapa yang belum absen?") di atas,
                penelusuran per jurusan di bawah. */}
            <div className="mt-5">
                <DailyRoster
                    roster={roster}
                    summary={summary}
                    filters={filters}
                    dateLabel={dateLabel}
                    can={can}
                    industries={filterIndustries}
                />
            </div>

            <section className="mt-5 rounded-3xl bg-surface p-5 sm:p-6">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <Fingerprint className="size-5" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-ink">
                            Monitoring kehadiran
                        </h2>
                        <p className="text-sm text-muted">
                            Pilih jurusan untuk menelusuri kelas, murid, lalu
                            detail absen.
                        </p>
                        <ScopeNote label={scopeLabel} />
                    </div>
                </div>

                {departemens.length === 0 ? (
                    <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line py-14 text-center">
                        <Network className="size-8 text-muted" />
                        <p className="text-sm font-medium text-ink">
                            Belum ada data dalam cakupan Anda
                        </p>
                    </div>
                ) : (
                    /* Tanpa gap: kartu jurusan dirapatkan agar tidak memakan
                       ruang ke bawah. Garis pemisah datang dari border-t/l
                       wadah + border-r/b tiap kartu, sehingga sambungannya
                       tetap 1px (bukan dobel 2px seperti kalau tiap kartu
                       memakai border penuh sendiri-sendiri). */
                    <div className="mt-5 grid grid-cols-1 gap-0 overflow-hidden rounded-2xl border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
                        {departemens.map((departemen) => (
                            <Link
                                key={departemen.id}
                                href={classes.url(departemen.id)}
                                prefetch
                                className="group flex items-center justify-between gap-3 border-r border-b border-line bg-canvas/40 p-4 transition-colors hover:bg-canvas"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-xl bg-surface text-primary">
                                        <Network className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-ink">
                                            {departemen.name}
                                        </p>
                                        <p className="text-xs text-muted">
                                            {departemen.students} murid
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {can.importRecap && importOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-xl">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-ink">
                                    Import Rekapitulasi Kehadiran
                                </h3>
                                <p className="mt-1 text-sm text-muted">
                                    Unggah file Excel hasil export untuk
                                    memperbarui jumlah Hadir, Izin, Sakit, dan
                                    Alpha siswa dalam cakupan Anda.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setImportOpen(false);
                                    importForm.clearErrors();
                                }}
                                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
                                aria-label="Tutup"
                            >
                                <X className="size-4" />
                            </button>
                        </div>

                        <form onSubmit={submitImport} className="mt-5 space-y-4">
                            <div>
                                <label
                                    htmlFor="recap-file"
                                    className="mb-1.5 block text-xs font-semibold text-muted"
                                >
                                    File Excel (.xlsx, .xls, .csv)
                                </label>
                                <input
                                    id="recap-file"
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={(event) =>
                                        importForm.setData(
                                            'file',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="block w-full rounded-xl border border-line bg-canvas/40 px-3 py-2 text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20"
                                />
                                {importForm.errors.file && (
                                    <p className="mt-1.5 text-xs font-medium text-red-500">
                                        {importForm.errors.file}
                                    </p>
                                )}
                                <p className="mt-2 text-xs text-muted">
                                    Bukti absen asli (foto &amp; GPS) tetap
                                    aman dan tidak dihapus. Nilai rekap baru
                                    otomatis diterapkan pada ekspor dan rapor
                                    Penilaian PKL.
                                </p>
                            </div>

                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImportOpen(false);
                                        importForm.clearErrors();
                                    }}
                                    className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-muted transition-colors hover:bg-canvas hover:text-ink"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        importForm.processing ||
                                        importForm.data.file === null
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Upload className="size-4" />
                                    {importForm.processing
                                        ? 'Mengimpor…'
                                        : 'Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {can.reset && (
                <ResetAttendanceModal
                    open={resetOpen}
                    onClose={() => setResetOpen(false)}
                    departemens={departemens}
                    classOptions={classOptions}
                    industryOptions={industryOptions}
                />
            )}
        </AppLayout>
    );
}
