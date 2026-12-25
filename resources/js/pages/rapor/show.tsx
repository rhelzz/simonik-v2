import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Printer, TriangleAlert } from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/RaporController';
import { RaporSheet } from '@/components/rapor/rapor-sheet';
import type { RaporAspectRow } from '@/components/rapor/rapor-sheet';
import { AppLayout } from '@/layouts/app-layout';
import type { Grade } from '@/lib/grade';
import type { SharedData } from '@/types';

type SidangRow = { aspek: string; nilai: number; grade: Grade | null };

type Props = {
    student: {
        id: number;
        name: string;
        nis: string;
        class: string | null;
        department: string | null;
        industry: string | null;
        period: string | null;
        startLabel: string | null;
        endLabel: string | null;
        eligible: boolean;
    };
    teknis: RaporAspectRow[];
    nonTeknis: RaporAspectRow[];
    sidang: {
        scores: SidangRow[];
        penguji1: string | null;
        penguji2: string | null;
        deskripsi: string | null;
        status: string | null;
    };
    attendance: {
        hadir: number;
        izin: number;
        sakit: number;
        alpha: number;
    };
    summary: {
        final: number | null;
        grade: Grade | null;
        qualification: string | null;
    };
    qr: string;
    printedAt: string;
    printedYear: number;
    pembimbingSignatureUrl: string | null;
    schoolLogoUrl: string | null;
    industryLogoUrl: string | null;
    signatories: {
        teacherName: string | null;
        pembimbingName: string | null;
    };
};

const printCss = `@media print {
    @page { size: A4 portrait; margin: 10mm 12mm; }
    body * { visibility: hidden; }
    #rapor-print, #rapor-print * { visibility: visible; }
    #rapor-print { position: absolute; left: 0; top: 0; width: 100%; }
}`;

export default function RaporShow({
    student,
    teknis,
    nonTeknis,
    attendance,
    printedYear,
    pembimbingSignatureUrl,
    schoolLogoUrl,
    industryLogoUrl,
    signatories,
}: Props) {
    const { auth } = usePage<SharedData>().props;
    const isStudent = auth.roles?.includes('siswa');

    return (
        <AppLayout title="Penilaian PKL">
            <style>{printCss}</style>

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <div className="flex items-center gap-3">
                        {!isStudent && (
                            <Link
                                href={index.url()}
                                className="grid size-9 place-items-center rounded-xl border border-line text-muted transition-colors hover:bg-surface"
                                aria-label="Kembali"
                            >
                                <ArrowLeft className="size-4" />
                            </Link>
                        )}
                        <div>
                            <h2 className="text-base font-bold text-ink">
                                {student.name}
                            </h2>
                            <p className="text-sm text-muted">
                                NIS {student.nis}
                                {student.class ? ` · ${student.class}` : ''}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                    >
                        <Printer className="size-4" />
                        Cetak / Unduh PDF
                    </button>
                </div>

                {!student.eligible && (
                    <div className="flex items-center gap-2 rounded-2xl bg-warning/10 px-4 py-3 text-sm font-medium text-warning print:hidden">
                        <TriangleAlert className="size-4 shrink-0" />
                        Status PKL siswa belum “selesai”. Penilaian tetap dapat
                        dipratinjau, namun sebaiknya dicetak setelah nilai
                        dikunci.
                    </div>
                )}

                <div className="overflow-hidden rounded-3xl bg-surface p-5 sm:p-8">
                    <RaporSheet
                        id="rapor-print"
                        student={student}
                        teknis={teknis}
                        nonTeknis={nonTeknis}
                        attendance={attendance}
                        printedYear={printedYear}
                        pembimbingSignatureUrl={pembimbingSignatureUrl}
                        schoolLogoUrl={schoolLogoUrl}
                        industryLogoUrl={industryLogoUrl}
                        signatories={signatories}
                    />
                </div>
            </div>
        </AppLayout>
    );
}
