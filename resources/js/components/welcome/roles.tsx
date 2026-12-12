import { WelcomeIcon } from '@/lib/welcome-icons';
import type { LandingCmsData } from '@/types/landing-cms';
import { SectionHeading } from './section-heading';

export function Roles({ data }: { data: LandingCmsData['roles'] }) {
    if (data.items.length === 0) {
        return null;
    }

    return (
        <section id="peran" className="scroll-mt-20 py-10 lg:py-14">
            <SectionHeading
                title={data.title}
                desc={data.description}
                align="left"
            />
            <div className="reveal mt-10 divide-y divide-line overflow-hidden rounded-3xl bg-surface">
                {data.items.map((role, index) => (
                    <div
                        key={`${role.title}-${index}`}
                        className="group flex items-start gap-5 p-6 transition-colors hover:bg-primary-soft/50 sm:items-center sm:gap-6 sm:p-7"
                    >
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-white">
                            <WelcomeIcon name={role.icon} className="size-5" />
                        </span>
                        <div className="sm:flex sm:flex-1 sm:items-center sm:gap-8">
                            <h3 className="text-base font-bold text-ink sm:w-56 sm:shrink-0">
                                {role.title}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-muted sm:mt-0">
                                {role.desc}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
