import { cn } from '@/lib/utils';
import { WelcomeIcon } from '@/lib/welcome-icons';
import type { LandingCmsData } from '@/types/landing-cms';
import { SectionHeading } from './section-heading';

export function HowItWorks({ data }: { data: LandingCmsData['howItWorks'] }) {
    if (data.items.length === 0) {
        return null;
    }

    const desktopCols =
        data.items.length === 1
            ? 'lg:grid-cols-1'
            : data.items.length === 2
              ? 'lg:grid-cols-2'
              : data.items.length === 3
                ? 'lg:grid-cols-3'
                : 'lg:grid-cols-4';

    return (
        <section id="alur" className="scroll-mt-20 py-10 lg:py-14">
            <SectionHeading
                eyebrow={data.eyebrow}
                title={data.title}
                desc={data.description}
            />
            <div
                className={cn(
                    'reveal relative mt-10 grid gap-4 sm:grid-cols-2',
                    desktopCols,
                )}
            >
                {data.items.length === 4 && (
                    <div
                        aria-hidden
                        className="absolute top-[2.85rem] right-[12.5%] left-[12.5%] hidden border-t-2 border-dashed border-line lg:block"
                    />
                )}
                {data.items.map((step, i) => (
                    <div
                        key={`${step.title}-${i}`}
                        className="group relative rounded-3xl bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5"
                    >
                        <div className="flex items-center gap-3">
                            <span className="grid size-11 place-items-center rounded-2xl bg-primary text-white ring-4 ring-canvas transition-transform duration-300 group-hover:scale-110">
                                <WelcomeIcon
                                    name={step.icon}
                                    className="size-5"
                                />
                            </span>
                            <span className="text-3xl font-extrabold text-accent/30">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                        </div>
                        <h3 className="mt-4 text-base font-bold text-ink">
                            {step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {step.desc}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
