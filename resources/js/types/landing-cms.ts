export type LandingSeo = {
    title: string;
    description: string;
    keywords: string;
};

export type LandingHero = {
    badge: string;
    headlinePrefix: string;
    headlineHighlight: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    floatingBadgeText: string;
    floatingCardTitle: string;
    floatingCardSubtitle: string;
};

export type LandingStatItem = {
    value: string;
    label: string;
};

export type LandingIconCard = {
    icon: string;
    title: string;
    desc: string;
};

export type LandingFaqItem = {
    q: string;
    a: string;
};

export type LandingContactItem = {
    icon: string;
    label: string;
    href: string;
};

export type LandingCmsData = {
    seo: LandingSeo;
    hero: LandingHero;
    stats: LandingStatItem[];
    features: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingIconCard[];
    };
    roles: {
        title: string;
        description: string;
        items: LandingIconCard[];
    };
    howItWorks: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingIconCard[];
    };
    faq: {
        title: string;
        items: LandingFaqItem[];
    };
    cta: {
        title: string;
        description: string;
        buttonLabel: string;
    };
    footer: {
        schoolSubtitle: string;
        description: string;
        contacts: LandingContactItem[];
    };
};
