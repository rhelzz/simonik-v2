import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { WELCOME_ICONS, WelcomeIcon } from '@/lib/welcome-icons';

/**
 * Pemilih icon berbentuk popover mengambang (mirip pemilih emote WhatsApp):
 * kompak saat tertutup, lalu membuka grid icon dengan kotak pencarian saat diklik.
 */
export function IconPicker({
    value,
    onChange,
    ariaLabel = 'Pilih icon',
}: {
    value: string;
    onChange: (iconKey: string) => void;
    ariaLabel?: string;
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const rootRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const focusTimer = window.setTimeout(() => {
            searchRef.current?.focus();
        }, 10);

        function onClickOutside(event: MouseEvent) {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            window.clearTimeout(focusTimer);
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const q = search.trim().toLowerCase();
    const filtered = q
        ? WELCOME_ICONS.filter(
              (item) =>
                  item.label.toLowerCase().includes(q) ||
                  item.keywords.toLowerCase().includes(q) ||
                  item.key.toLowerCase().includes(q),
          )
        : WELCOME_ICONS;

    return (
        <div ref={rootRef} className="relative inline-block">
            <button
                type="button"
                aria-label={ariaLabel}
                aria-expanded={open}
                onClick={() => {
                    setOpen((prev) => !prev);
                    setSearch('');
                }}
                className={cn(
                    'inline-flex h-10 items-center gap-1.5 rounded-xl border bg-canvas/50 px-3 text-ink transition-colors',
                    open
                        ? 'border-primary ring-2 ring-primary/15'
                        : 'border-line hover:border-primary/40',
                )}
            >
                <span className="grid size-6 place-items-center rounded-lg bg-primary-soft text-primary">
                    <WelcomeIcon name={value} className="size-4" />
                </span>
                <ChevronDown
                    className={cn(
                        'size-3.5 text-muted transition-transform',
                        open && 'rotate-180',
                    )}
                />
            </button>

            {open && (
                <div className="absolute top-full left-0 z-40 mt-2 w-72 rounded-2xl border border-line bg-surface p-3 shadow-2xl shadow-ink/15">
                    <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-1.5">
                        <Search className="size-3.5 shrink-0 text-muted" />
                        <input
                            ref={searchRef}
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari icon…"
                            className="w-full bg-transparent text-xs text-ink placeholder:text-muted focus:outline-none"
                        />
                    </div>

                    {filtered.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted">
                            Icon tidak ditemukan
                        </p>
                    ) : (
                        <div className="mt-2.5 grid max-h-52 grid-cols-6 gap-1.5 overflow-y-auto pr-0.5">
                            {filtered.map((item) => {
                                const Icon = item.icon;
                                const isSelected = item.key === value;

                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        title={item.label}
                                        aria-label={item.label}
                                        onClick={() => {
                                            onChange(item.key);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            'grid aspect-square place-items-center rounded-xl transition-all',
                                            isSelected
                                                ? 'bg-primary text-white ring-2 ring-primary/30'
                                                : 'bg-canvas/40 text-ink/80 hover:bg-primary-soft hover:text-primary',
                                        )}
                                    >
                                        <Icon className="size-4" />
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
