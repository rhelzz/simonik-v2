import { cn } from '@/lib/utils';
import type { LandingStatItem } from '@/types/landing-cms';

export function Stats({ items }: { items: LandingStatItem[] }) {
    if (items.length === 0) {
        return null;
    }

    const desktopCols =
        items.length === 1
            ? 'lg:grid-cols-1'
            : items.length === 2
              ? 'lg:grid-cols-2'
              : items.length === 3
                ? 'lg:grid-cols-3'
                : 'lg:grid-cols-4';

    return (
        <section
            className={cn(
                'reveal grid gap-6 rounded-3xl bg-surface p-6 shadow-sm shadow-primary/5 sm:grid-cols-2 lg:divide-x lg:divide-line lg:p-8',
                desktopCols,
            )}
        >
            {items.map((stat, i) => (
                <div
                    key={`${stat.value}-${i}`}
                    className="group text-center transition-transform duration-300 hover:-translate-y-1 lg:px-6 lg:text-left lg:first:pl-0"
                >
                    <p
                        className={`text-3xl font-extrabold tracking-tight transition-transform duration-300 group-hover:scale-105 ${i % 2 === 1 ? 'text-accent' : 'text-primary'}`}
                    >
                        {stat.value}
                    </p>
                    <p className="mt-1.5 text-sm text-muted">{stat.label}</p>
                </div>
            ))}
        </section>
    );
}
