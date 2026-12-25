import { Link } from '@inertiajs/react';
import { ArrowLeft, Award, Printer } from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/CertificateController';
import { CertificatePreview } from '@/components/certificates/certificate-preview';
import type {
    PreviewAnchor,
    PreviewSignature,
} from '@/components/certificates/certificate-preview';
import { AppLayout } from '@/layouts/app-layout';

type BulkCertificateItem = {
    id: number;
    studentName: string;
    studentNis: string;
    studentClass: string | null;
    title: string;
    template: {
        background: string | null;
        anchors: PreviewAnchor[];
        signature: PreviewSignature | null;
    };
};

type Props = {
    items: BulkCertificateItem[];
    eligibleStudentCount: number;
    filters: {
        search: string;
        departemen_id: string;
        class_id: string;
        template_id: string;
    };
};

const printCss = `@media print {
    @page { size: landscape; margin: 0; }
    html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
    }
    #cert-bulk-print {
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
    }
    #cert-bulk-print .cert-print-page {
        width: 100vw;
        height: 99.8vh;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        break-inside: avoid;
        page-break-inside: avoid;
        break-after: page;
        page-break-after: always;
    }
    #cert-bulk-print .cert-print-page:last-child {
        break-after: auto;
        page-break-after: auto;
    }
    #cert-bulk-print .cert-print-frame {
        width: min(100vw, calc(99vh * var(--cert-aspect, 1.4142)));
    }
}`;

export default function CertificateBulkPrint({
    items,
    eligibleStudentCount,
    filters,
}: Props) {
    const backQuery: Record<string, string> = {};

    if (filters.search) {
        backQuery.search = filters.search;
    }

    if (filters.departemen_id) {
        backQuery.departemen_id = filters.departemen_id;
    }

    if (filters.class_id) {
        backQuery.class_id = filters.class_id;
    }

    if (filters.template_id) {
        backQuery.template_id = filters.template_id;
    }

    return (
        <AppLayout title="Download Semua Sertifikat">
            <style>{printCss}</style>

            <div className="space-y-4 print:space-y-0">
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <div className="flex items-center gap-3">
                        <Link
                            href={index.url({ query: backQuery })}
                            className="grid size-9 place-items-center rounded-xl border border-line text-muted transition-colors hover:bg-surface"
                            aria-label="Kembali"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <h2 className="text-base font-bold text-ink">
                                Cetak / Unduh PDF Massal Sertifikat
                            </h2>
                            <p className="text-sm text-muted">
                                {items.length} sertifikat ·{' '}
                                {eligibleStudentCount} siswa berstatus selesai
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
                        Cetak / Simpan Semua PDF ({items.length})
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-3xl bg-surface py-16 text-center print:hidden">
                        <Award className="size-8 text-muted" />
                        <p className="text-sm font-medium text-ink">
                            Belum ada sertifikat siap cetak
                        </p>
                        <p className="text-xs text-muted">
                            Pastikan ada siswa berstatus “selesai” dan template
                            sertifikat sudah tersedia.
                        </p>
                    </div>
                ) : (
                    <div
                        id="cert-bulk-print"
                        className="space-y-6 print:space-y-0"
                    >
                        {items.map((item, idx) => (
                            <section
                                key={item.id}
                                className="cert-print-page overflow-hidden rounded-3xl bg-surface p-3 sm:p-5 print:rounded-none print:bg-transparent print:p-0"
                            >
                                <div className="mb-2 flex items-center justify-between px-1 text-xs text-muted print:hidden">
                                    <span className="font-semibold text-ink">
                                        {idx + 1}. {item.studentName} · NIS{' '}
                                        {item.studentNis}
                                        {item.studentClass
                                            ? ` · ${item.studentClass}`
                                            : ''}
                                    </span>
                                    <span>{item.title}</span>
                                </div>
                                <CertificatePreview
                                    background={item.template.background}
                                    items={item.template.anchors}
                                    signature={item.template.signature}
                                    className="cert-print-frame"
                                />
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
