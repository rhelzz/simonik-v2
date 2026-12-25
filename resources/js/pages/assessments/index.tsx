import { Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ChevronRight,
    CircleHelp,
    ClipboardList,
    Info,
    Network,
} from 'lucide-react';
import { useState } from 'react';
import { classes } from '@/actions/App/Http/Controllers/AssessmentController';
import { AssessmentDownloadDropdown } from '@/components/assessments/download-dropdown';
import { GradeInfoModal } from '@/components/grade-info-modal';
import { ScopeNote } from '@/components/ui/scope-note';
import { AppLayout } from '@/layouts/app-layout';
import type { SharedData } from '@/types';

type DepartemenCard = {
    id: number;
    name: string;
    students: number;
    unassessed: number;
};

type Props = {
    departemens: DepartemenCard[];
    aspectTotal: number;
    scopeLabel: string;
};

export default function AssessmentsIndex({
    departemens,
    aspectTotal,
    scopeLabel,
}: Props) {
    const [gradeInfoOpen, setGradeInfoOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.roles?.includes('admin');

    return (
        <AppLayout
            title="Rekap Penilaian"
            topbarAction={
                <button
                    type="button"
                    onClick={() => setGradeInfoOpen(true)}
                    aria-label="Informasi penilaian"
                    title="Informasi penilaian"
                    className="grid size-10 place-items-center rounded-full bg-surface text-ink transition-colors hover:bg-canvas"
                >
                    <CircleHelp className="size-5" />
                </button>
            }
        >
            <section className="rounded-3xl bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                            <ClipboardList className="size-5" />
                        </span>
                        <div>
                            <h2 className="text-base font-bold text-ink">
                                Rekap penilaian
                            </h2>
                            <p className="text-sm text-muted">
                                Pilih jurusan untuk menelusuri kelas, murid,
                                lalu rekap nilai · {aspectTotal} aspek
                                penilaian.
                            </p>
                            <ScopeNote label={scopeLabel} />
                        </div>
                    </div>

                    {departemens.length > 0 && (
                        <AssessmentDownloadDropdown
                            label="Download Semua Penilaian PKL"
                            excelUrl="/penilaian/export"
                            pdfUrl="/penilaian/cetak-masal"
                        />
                    )}
                </div>

                {isAdmin && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-ink">
                        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                        <p>
                            Admin dapat <strong>mengisi atau mengedit</strong>{' '}
                            nilai PKL (aspek Non-Teknis &amp; Teknis), baik
                            untuk murid yang belum dinilai maupun yang sudah
                            dinilai pembimbing industri. Pilih{' '}
                            <strong>Jurusan → Kelas → Murid</strong>, lalu klik{' '}
                            <strong>Nilai</strong> atau{' '}
                            <strong>Lihat / Edit Nilai</strong>.
                        </p>
                    </div>
                )}

                {departemens.length === 0 ? (
                    <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line py-14 text-center">
                        <Network className="size-8 text-muted" />
                        <p className="text-sm font-medium text-ink">
                            Belum ada data dalam cakupan Anda
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {departemens.map((departemen) => (
                            <Link
                                key={departemen.id}
                                href={classes.url(departemen.id)}
                                prefetch
                                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas/40 p-4 transition-colors hover:border-primary/40 hover:bg-canvas"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-xl bg-surface text-primary">
                                        <Network className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-ink">
                                            {departemen.name}
                                        </p>
                                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                            <p className="text-xs text-muted">
                                                {departemen.students} murid
                                            </p>
                                            {departemen.unassessed > 0 && (
                                                <span
                                                    title={`${departemen.unassessed} murid belum lengkap dinilai`}
                                                    className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                                                >
                                                    <AlertCircle className="size-3" />
                                                    {departemen.unassessed}{' '}
                                                    belum dinilai
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <GradeInfoModal
                open={gradeInfoOpen}
                onClose={() => setGradeInfoOpen(false)}
            />
        </AppLayout>
    );
}
