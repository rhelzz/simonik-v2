import { Link } from '@inertiajs/react';
import { ArrowLeft, FileText, Printer } from 'lucide-react';
import { RaporSheet } from '@/components/rapor/rapor-sheet';
import type { RaporSheetProps } from '@/components/rapor/rapor-sheet';
import { AppLayout } from '@/layouts/app-layout';

type Props = {
    items: Omit<RaporSheetProps, 'id' | 'className'>[];
    studentCount: number;
    filters: {
        departemen_id: string;
        class_id: string;
    };
};

const printCss = `@media print {
    @page { size: A4 portrait; margin: 10mm 12mm; }
    html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
    }
    #rapor-bulk-print {
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
    }
    #rapor-bulk-print .rapor-print-page {
        width: 100%;
        break-after: page;
        page-break-after: always;
    }
    #rapor-bulk-print .rapor-print-page:last-child {
        break-after: auto;
        page-break-after: auto;
    }
}`;

export default function RaporBulkPrint({ items, studentCount }: Props) {
    return (
        <AppLayout title="Download Semua Penilaian PKL">
            <style>{printCss}</style>

            <div className="space-y-4 print:space-y-0">
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/penilaian"
                            className="grid size-9 place-items-center rounded-xl border border-line text-muted transition-colors hover:bg-surface"
                            aria-label="Kembali"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <h2 className="text-base font-bold text-ink">
                                Cetak / Unduh PDF Massal Penilaian PKL
                            </h2>
                            <p className="text-sm text-muted">
                                {studentCount} murid dalam cakupan Anda
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => items.length > 0 && window.print()}
                        disabled={items.length === 0}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Printer className="size-4" />
                        Cetak / Unduh PDF Semua ({items.length})
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-line bg-surface py-16 text-center print:hidden">
                        <FileText className="size-8 text-muted" />
                        <p className="text-sm font-semibold text-ink">
                            Belum ada data penilaian murid
                        </p>
                    </div>
                ) : (
                    <div id="rapor-bulk-print" className="space-y-6 print:space-y-0">
                        {items.map((item) => (
                            <div
                                key={item.student.id}
                                className="rapor-print-page overflow-hidden rounded-3xl bg-surface p-5 sm:p-8 print:overflow-visible print:rounded-none print:bg-white print:p-0"
                            >
                                <RaporSheet {...item} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
