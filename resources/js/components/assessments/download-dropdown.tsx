import { Link } from '@inertiajs/react';
import {
    ChevronDown,
    Download,
    FileSpreadsheet,
    FileText,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    label?: string;
    excelUrl: string;
    pdfUrl: string;
};

export function AssessmentDownloadDropdown({
    label = 'Download Nilai PKL',
    excelUrl,
    pdfUrl,
}: Props) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        function handleClickOutside(event: MouseEvent) {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={ref} className="relative inline-block self-start sm:self-auto">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={open}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
                <Download className="size-4" />
                {label}
                <ChevronDown
                    className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lg"
                >
                    <a
                        href={excelUrl}
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-canvas"
                    >
                        <FileSpreadsheet className="size-4 text-emerald-600" />
                        <span>Excel (.xlsx)</span>
                    </a>
                    <Link
                        href={pdfUrl}
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-canvas"
                    >
                        <FileText className="size-4 text-primary" />
                        <span>PDF (Cetak Massal)</span>
                    </Link>
                </div>
            )}
        </div>
    );
}
