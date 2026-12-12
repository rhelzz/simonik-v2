import { ArrowRight } from 'lucide-react';
import type { LandingCmsData } from '@/types/landing-cms';
import { SectionHeading } from './section-heading';

export function Faq({ data }: { data: LandingCmsData['faq'] }) {
    if (data.items.length === 0) {
        return null;
    }

    return (
        <section id="faq" className="scroll-mt-20 py-10 lg:py-14">
            <SectionHeading title={data.title} />
            <div className="reveal mx-auto mt-10 max-w-3xl space-y-3">
                {data.items.map((faq, index) => (
                    <details
                        key={`${faq.q}-${index}`}
                        className="group rounded-2xl border border-line bg-surface p-5 transition-colors open:border-primary/20 open:bg-primary-soft/40 [&_summary::-webkit-details-marker]:hidden"
                    >
                        <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-ink">
                            {faq.q}
                            <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-open:rotate-90 group-open:text-primary" />
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                            {faq.a}
                        </p>
                    </details>
                ))}
            </div>
        </section>
    );
}
