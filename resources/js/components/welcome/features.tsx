import { cn } from '@/lib/utils';
import { WelcomeIcon } from '@/lib/welcome-icons';
import type { LandingCmsData } from '@/types/landing-cms';
import { SectionHeading } from './section-heading';
import { useSpotlight } from './use-spotlight';

function bentoSpan(indexInRest: number, totalRest: number): string {
    if (totalRest === 1) {
        return 'lg:col-span-2 lg:row-span-2';
    }

    if (totalRest === 2) {
        return 'lg:col-span-2';
    }

    if (totalRest === 3 && indexInRest === 2) {
        return 'lg:col-span-2';
    }

    if (indexInRest < 4) {
        return '';
    }

    const extraCount = totalRest - 4;
    const extraIndex = indexInRest - 4;
    const rem = extraCount % 3;

    if (extraIndex === extraCount - 1) {
        if (rem === 1) {
            return 'lg:col-span-3';
        }

        if (rem === 2) {
            return 'lg:col-span-2';
        }
    }

    return '';
}

export function Features({ data }: { data: LandingCmsData['features'] }) {
    const spotlight = useSpotlight();

    if (data.items.length === 0) {
        return null;
    }

    const [lead, ...rest] = data.items;
    const singleLead = rest.length === 0;

    return (
        <section id="fitur" className="scroll-mt-20 py-10 lg:py-14">
            <SectionHeading
                eyebrow={data.eyebrow}
                title={data.title}
                desc={data.description}
                align="left"
            />
            <div className="reveal mt-14 grid gap-4 lg:grid-cols-3">
                <div
                    className={cn(
                        'relative flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl bg-primary p-8 text-white',
                        singleLead ? 'lg:col-span-3' : 'lg:row-span-2',
                    )}
                >
                    <img
                        src="/images/biometric.jpg"
                        alt={lead.title}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover"
                    />
                    <div
                        aria-hidden
                        className="absolute inset-0 bg-linear-to-t from-primary via-primary/80 to-primary/20"
                    />
                    <div className="relative">
                        <span className="grid size-12 place-items-center rounded-2xl bg-white/15 text-white backdrop-blur-sm">
                            <WelcomeIcon name={lead.icon} className="size-6" />
                        </span>
                        <h3 className="mt-8 text-xl font-bold">{lead.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/85">
                            {lead.desc}
                        </p>
                    </div>
                </div>
                {rest.map((feature, i) => {
                    const warm = i % 3 === 1;
                    const spanClass = bentoSpan(i, rest.length);
                    const isFullBanner = spanClass === 'lg:col-span-3';

                    if (isFullBanner) {
                        return (
                            <div
                                key={`${feature.title}-${i}`}
                                {...spotlight}
                                className="spotlight group flex items-center gap-5 rounded-3xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 lg:col-span-3"
                            >
                                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110">
                                    <WelcomeIcon
                                        name={feature.icon}
                                        className="size-5"
                                    />
                                </span>
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-1 text-sm leading-relaxed text-muted">
                                        {feature.desc}
                                    </p>
                                </div>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={`${feature.title}-${i}`}
                            {...spotlight}
                            className={cn(
                                'spotlight group rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5',
                                warm ? 'bg-accent/10' : 'bg-surface',
                                spanClass,
                            )}
                        >
                            <span
                                className={cn(
                                    'grid size-11 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110',
                                    warm
                                        ? 'bg-accent/15 text-accent'
                                        : 'bg-primary-soft text-primary',
                                )}
                            >
                                <WelcomeIcon
                                    name={feature.icon}
                                    className="size-5"
                                />
                            </span>
                            <h3 className="mt-4 text-base font-bold text-ink">
                                {feature.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                {feature.desc}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
