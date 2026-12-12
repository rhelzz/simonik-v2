import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { IconPicker } from '@/components/landing-cms/icon-picker';
import type { LandingIconCard } from '@/types/landing-cms';

export function moveArrayItem<T>(items: T[], from: number, to: number): T[] {
    if (to < 0 || to >= items.length) {
        return items;
    }

    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);

    return next;
}

const inputClass =
    'w-full rounded-xl border border-line bg-canvas/40 px-3.5 py-2 text-sm text-ink placeholder:text-muted transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none';

export function IconCardList({
    items,
    onChange,
    maxItems,
    minItems = 1,
    itemLabel,
    firstBadge,
    addLabel,
    defaultIcon = 'sparkles',
}: {
    items: LandingIconCard[];
    onChange: (next: LandingIconCard[]) => void;
    maxItems: number;
    minItems?: number;
    itemLabel: string;
    firstBadge?: string;
    addLabel: string;
    defaultIcon?: string;
}) {
    function updateItem(index: number, patch: Partial<LandingIconCard>) {
        onChange(
            items.map((item, i) =>
                i === index ? { ...item, ...patch } : item,
            ),
        );
    }

    function addItem() {
        if (items.length >= maxItems) {
            return;
        }

        onChange([
            ...items,
            {
                icon: defaultIcon,
                title: `${itemLabel} Baru`,
                desc: 'Deskripsi singkat.',
            },
        ]);
    }

    function removeItem(index: number) {
        if (items.length <= minItems) {
            return;
        }

        onChange(items.filter((_, i) => i !== index));
    }

    return (
        <div className="space-y-3">
            {items.map((item, index) => (
                <div
                    key={index}
                    className="rounded-2xl border border-line bg-canvas/25 p-4"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <IconPicker
                                value={item.icon}
                                onChange={(icon) => updateItem(index, { icon })}
                                ariaLabel={`Pilih icon ${itemLabel} ${index + 1}`}
                            />
                            <span className="text-xs font-semibold text-muted">
                                {itemLabel} #{index + 1}
                            </span>
                            {index === 0 && firstBadge && (
                                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                                    {firstBadge}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                disabled={index === 0}
                                onClick={() =>
                                    onChange(
                                        moveArrayItem(items, index, index - 1),
                                    )
                                }
                                aria-label="Pindah ke atas"
                                className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink disabled:opacity-30"
                            >
                                <ArrowUp className="size-4" />
                            </button>
                            <button
                                type="button"
                                disabled={index === items.length - 1}
                                onClick={() =>
                                    onChange(
                                        moveArrayItem(items, index, index + 1),
                                    )
                                }
                                aria-label="Pindah ke bawah"
                                className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink disabled:opacity-30"
                            >
                                <ArrowDown className="size-4" />
                            </button>
                            <button
                                type="button"
                                disabled={items.length <= minItems}
                                onClick={() => removeItem(index)}
                                aria-label={`Hapus ${itemLabel}`}
                                className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="space-y-1">
                            <span className="text-xs font-medium text-muted">
                                Judul
                            </span>
                            <input
                                type="text"
                                value={item.title}
                                onChange={(e) =>
                                    updateItem(index, { title: e.target.value })
                                }
                                className={inputClass}
                                required
                            />
                        </label>
                        <label className="space-y-1 sm:col-span-2">
                            <span className="text-xs font-medium text-muted">
                                Deskripsi
                            </span>
                            <textarea
                                rows={2}
                                value={item.desc}
                                onChange={(e) =>
                                    updateItem(index, { desc: e.target.value })
                                }
                                className={inputClass}
                                required
                            />
                        </label>
                    </div>
                </div>
            ))}

            <button
                type="button"
                disabled={items.length >= maxItems}
                onClick={addItem}
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-primary/50 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Plus className="size-4" />
                {addLabel} ({items.length}/{maxItems})
            </button>
        </div>
    );
}
