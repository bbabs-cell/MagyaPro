import Link from 'next/link';

import { optimizedImageProps } from '@/lib/optimized-image';

/**
 * Les briques des pages de présentation — Restaurant, Boutique et l'accueil
 * commun.
 *
 * Les deux produits ont chacun leur identité (bleu nuit et orange pour
 * Restaurant sur fond clair, brun et or pour Boutique sur fond sombre), mais la
 * même grammaire : un sur-titre qui dit où l'on est, un titre court, des
 * cartes arrondies, des captures réelles plutôt que des listes de texte. Une
 * section qui change de dessin d'une page à l'autre s'apprend deux fois ; ici,
 * seul le thème change.
 *
 * Le mouvement est celui de `globals.css` : `sd-reveal` fait monter une
 * section quand elle entre à l'écran, seulement si le navigateur sait lier une
 * animation au défilement et si la personne n'a pas demandé moins de
 * mouvement. Sinon tout s'affiche immédiatement, à sa place.
 */

export type LandingTheme = 'restaurant' | 'boutique';

type ThemeClasses = {
  eyebrow: string;
  title: string;
  lead: string;
  card: string;
  cardTitle: string;
  cardText: string;
  icon: string;
  check: string;
  divider: string;
  chip: string;
  button: string;
  buttonGhost: string;
};

export const THEMES: Record<LandingTheme, ThemeClasses> = {
  restaurant: {
    eyebrow: 'text-[#c93f1a]',
    title: 'text-ink',
    lead: 'text-ink-muted',
    card: 'border border-surface-border bg-surface-raised shadow-[0_1px_2px_rgba(33,29,22,0.04),0_18px_40px_-28px_rgba(33,29,22,0.35)]',
    cardTitle: 'text-ink',
    cardText: 'text-ink-muted',
    icon: 'bg-[#fff1e6] text-[#c93f1a] ring-1 ring-[#c93f1a]/10',
    check: 'text-[#c93f1a]',
    divider: 'border-surface-border',
    chip: 'bg-surface-sunken text-ink-muted',
    button: 'bg-[#c93f1a] text-white hover:bg-[#e0542b]',
    buttonGhost: 'border border-white/20 text-white hover:bg-white/5',
  },
  boutique: {
    eyebrow: 'text-[#e0bd52]',
    title: 'text-[#f3ece1]',
    lead: 'text-[#f3ece1]/65',
    card: 'border border-white/10 bg-white/[0.035] shadow-[0_18px_40px_-28px_rgba(0,0,0,0.8)]',
    cardTitle: 'text-[#f3ece1]',
    cardText: 'text-[#f3ece1]/60',
    icon: 'bg-[#e0bd52]/12 text-[#e0bd52] ring-1 ring-[#e0bd52]/20',
    check: 'text-[#e0bd52]',
    divider: 'border-white/10',
    chip: 'bg-white/10 text-[#f3ece1]/70',
    button: 'bg-[#e0bd52] text-[#1c1712] hover:bg-[#eccb63]',
    buttonGhost: 'border border-[#f3ece1]/20 text-[#f3ece1] hover:bg-[#f3ece1]/5',
  },
};

// ------------------------------------------------------------------- Icônes

const ICON_PROPS = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
};

/** Traits simples, d'une seule épaisseur, cohérents avec le reste de la marque. */
export const ICONS = {
  check: (
    <svg {...ICON_PROPS} width={16} height={16} strokeWidth={2.4}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
  arrow: (
    <svg {...ICON_PROPS} width={16} height={16} strokeWidth={2}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  globe: (
    <svg {...ICON_PROPS}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5s1.1-5.9 3.5-8.5Z" />
    </svg>
  ),
  wand: (
    <svg {...ICON_PROPS}>
      <path d="m4 20 10-10M14 6l1-2 1 2 2 1-2 1-1 2-1-2-2-1 2-1ZM18.5 13l.5-1 .5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5Z" />
    </svg>
  ),
  refresh: (
    <svg {...ICON_PROPS}>
      <path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0 0 14.6 4.5M20 20v-3.5h-3.5" />
    </svg>
  ),
  shield: (
    <svg {...ICON_PROPS}>
      <path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-2.5Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  box: (
    <svg {...ICON_PROPS}>
      <path d="M3.5 8 12 3.5 20.5 8 12 12.5 3.5 8Z" />
      <path d="M3.5 8v8L12 20.5 20.5 16V8M12 12.5v8" />
    </svg>
  ),
  bolt: (
    <svg {...ICON_PROPS}>
      <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
    </svg>
  ),
  devices: (
    <svg {...ICON_PROPS}>
      <rect x="2.5" y="4.5" width="14" height="10" rx="1.5" />
      <path d="M6 18.5h7" />
      <rect x="15.5" y="9" width="6" height="11" rx="1.5" />
    </svg>
  ),
  service: (
    <svg {...ICON_PROPS}>
      <path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 8V6.5M10.5 6.5h3" />
    </svg>
  ),
  users: (
    <svg {...ICON_PROPS}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" />
      <path d="M16 5.6a3 3 0 0 1 0 5.8M17.5 14.6c1.6.7 2.6 2.2 3 4.4" />
    </svg>
  ),
  chart: (
    <svg {...ICON_PROPS}>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-4M12 16V8M16 16v-6" />
    </svg>
  ),
  cart: (
    <svg {...ICON_PROPS}>
      <path d="M3.5 4.5h2l2.2 10.5h10l2-7.5H7" />
      <circle cx="9.5" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
    </svg>
  ),
  wifiOff: (
    <svg {...ICON_PROPS}>
      <path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.3M19 13a10 10 0 0 0-3.2-2M2 9.5a15 15 0 0 1 5-3M22 9.5a15 15 0 0 0-10.5-4" />
      <circle cx="12" cy="19.5" r="0.6" fill="currentColor" />
    </svg>
  ),
  phone: (
    <svg {...ICON_PROPS}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </svg>
  ),
} as const;

// ------------------------------------------------------------------ Briques

/** Sur-titre, titre et chapeau d'une section — la même tête partout. */
export function SectionIntro({
  theme,
  eyebrow,
  title,
  lead,
  align = 'left',
  className = '',
  children,
}: {
  theme: LandingTheme;
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
  children?: React.ReactNode;
}) {
  const t = THEMES[theme];
  const centered = align === 'center';
  return (
    <div className={`sd-reveal ${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p className={`font-mono text-[11px] font-medium uppercase tracking-[0.24em] ${t.eyebrow}`}>{eyebrow}</p>
      )}
      <h2
        className={`${eyebrow ? 'mt-4' : ''} text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-[2.75rem] ${t.title}`}
      >
        {title}
      </h2>
      {lead && <p className={`mt-4 text-pretty text-base leading-relaxed sm:text-lg ${t.lead}`}>{lead}</p>}
      {children}
    </div>
  );
}

/** Les assurances, sous les boutons du héros : coche et texte court. */
export function HeroChecks({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-sm ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-1.5">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/10">{ICONS.check}</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Une lueur floue derrière le visuel du héros : de la profondeur, sans image. */
export function HeroGlow({ colors }: { colors: [string, string] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="sd-mesh absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full opacity-40 blur-3xl"
        style={{ background: `radial-gradient(circle, ${colors[0]} 0%, transparent 65%)` }}
      />
      <div
        className="sd-mesh absolute -bottom-48 right-1/3 h-[28rem] w-[28rem] rounded-full opacity-25 blur-3xl"
        style={{ background: `radial-gradient(circle, ${colors[1]} 0%, transparent 65%)`, animationDelay: '-6s' }}
      />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(ellipse at 70% 40%, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 70% 40%, black 20%, transparent 75%)',
        }}
      />
    </div>
  );
}

/** Des avantages courts, chacun dans sa carte, avec son icône. */
export function BenefitCards({
  theme,
  items,
}: {
  theme: LandingTheme;
  items: Array<{ icon: React.ReactNode; title: string; detail: string }>;
}) {
  const t = THEMES[theme];
  return (
    <div className={`mt-12 grid gap-4 sm:grid-cols-2 ${items.length === 5 ? 'lg:grid-cols-6' : 'lg:grid-cols-4'}`}>
      {items.map((item, index) => (
        <div
          key={item.title}
          // Cinq cartes : deux larges puis trois, plutôt qu'une ligne de quatre
          // et une carte orpheline.
          className={`sd-reveal rounded-3xl p-6 ${t.card} ${
            items.length === 5 ? (index < 2 ? 'lg:col-span-3' : 'lg:col-span-2') : ''
          } ${items.length === 5 && index === 4 ? 'sm:col-span-2 lg:col-span-2' : ''}`}
        >
          <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${t.icon}`}>{item.icon}</span>
          <h3 className={`mt-5 font-display text-lg font-bold tracking-[-0.01em] ${t.cardTitle}`}>{item.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${t.cardText}`}>{item.detail}</p>
        </div>
      ))}
    </div>
  );
}

export type BentoItem = {
  title: string;
  detail: string;
  /** Capture réelle ou petite illustration, posée en bas de la tuile. */
  visual: React.ReactNode;
  /** La tuile principale : deux colonnes et deux rangées sur grand écran. */
  wide?: boolean;
};

/**
 * Les trois arguments principaux, en mosaïque : chacun montre l'écran qui le
 * prouve. Trois colonnes de texte identiques mettaient le fichier client au
 * même niveau que la commande en cuisine ; ici la première tuile domine.
 */
export function Bento({ theme, items }: { theme: LandingTheme; items: BentoItem[] }) {
  const t = THEMES[theme];
  return (
    <div className="mt-12 grid gap-4 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.title}
          className={`sd-reveal group relative flex flex-col overflow-hidden rounded-3xl ${t.card} ${item.wide ? 'lg:col-span-2 lg:row-span-2' : ''}`}
        >
          <div className="p-7 pb-0 sm:p-8 sm:pb-0">
            <h3 className={`font-display text-xl font-bold tracking-[-0.015em] sm:text-2xl ${t.cardTitle}`}>{item.title}</h3>
            <p className={`mt-2.5 max-w-[56ch] text-sm leading-relaxed sm:text-[15px] ${t.cardText}`}>{item.detail}</p>
          </div>
          <div className="mt-6 flex flex-1 items-end">{item.visual}</div>
        </div>
      ))}
    </div>
  );
}

/** Une capture réelle posée au bas d'une tuile, coupée par son bord. */
export function BentoShot({
  src,
  width,
  height,
  sizes,
  className = '',
}: {
  src: string;
  width: number;
  height: number;
  sizes: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- image de plateforme, servie par l'optimiseur
    <img
      {...optimizedImageProps(src, sizes)}
      width={width}
      height={height}
      alt=""
      loading="lazy"
      decoding="async"
      className={`block h-auto w-full transition-transform duration-500 group-hover:-translate-y-1 ${className}`}
    />
  );
}

export type CatalogueGroup = {
  group: string;
  icon: React.ReactNode;
  items: Array<{ term: string; detail: string; label?: string | null }>;
};

/**
 * La liste complète, groupée par moment de la journée : une carte par
 * groupe, une coche par fonctionnalité. Plus lisible qu'une colonne de
 * paragraphes, et le plan exigé reste écrit à côté du nom.
 */
export function FeatureCatalogue({ theme, groups }: { theme: LandingTheme; groups: CatalogueGroup[] }) {
  const t = THEMES[theme];
  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-3">
      {groups.map((cluster) => (
        <div key={cluster.group} className={`sd-reveal rounded-3xl p-6 sm:p-7 ${t.card}`}>
          <div className="flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.icon}`}>{cluster.icon}</span>
            <h4 className={`font-display text-lg font-bold ${t.cardTitle}`}>{cluster.group}</h4>
          </div>
          <dl className={`mt-5 divide-y ${t.divider === 'border-white/10' ? 'divide-white/10' : 'divide-surface-border'}`}>
            {cluster.items.map((item) => (
              <div key={item.term} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
                <span className={`mt-0.5 shrink-0 ${t.check}`}>{ICONS.check}</span>
                <div>
                  <dt className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm font-semibold ${t.cardTitle}`}>
                    {item.term}
                    {item.label && (
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${t.chip}`}>{item.label}</span>
                    )}
                  </dt>
                  <dd className={`mt-1 text-sm leading-relaxed ${t.cardText}`}>{item.detail}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** Questions fréquentes : la tête à gauche, les réponses dépliables à droite. */
export function FaqSection({
  theme,
  items,
  lead,
}: {
  theme: LandingTheme;
  items: Array<{ q: string; a: string }>;
  lead: React.ReactNode;
}) {
  const t = THEMES[theme];
  return (
    <section id="faq" className="container-page py-20 sm:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <SectionIntro theme={theme} eyebrow="Questions fréquentes" title="Ce qu’on nous demande le plus" lead={lead} />
        <div className="space-y-3">
          {items.map((item) => (
            <details key={item.q} className={`sd-reveal group rounded-2xl px-5 py-4 sm:px-6 ${t.card}`}>
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 font-medium ${t.cardTitle}`}>
                {item.q}
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg leading-none transition-transform group-open:rotate-45 ${t.icon}`}
                >
                  +
                </span>
              </summary>
              <p className={`mt-3 text-sm leading-relaxed ${t.cardText}`}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Le dernier appel : un grand panneau sombre, la promesse, le bouton déjà vu
 * en haut, et l'écran qui dépasse du bord.
 */
export function FinalCta({
  theme,
  title,
  lead,
  href,
  cta,
  image,
  checks,
}: {
  theme: LandingTheme;
  title: string;
  lead: string;
  href: string;
  cta: string;
  image: { src: string; width: number; height: number };
  checks: string[];
}) {
  const t = THEMES[theme];
  const restaurant = theme === 'restaurant';
  return (
    <section className="container-page pb-20 sm:pb-28">
      <div
        className={`sd-reveal relative overflow-hidden rounded-[2rem] px-6 pt-14 sm:px-12 sm:pt-16 lg:grid lg:grid-cols-2 lg:items-center lg:gap-8 lg:pb-0 ${
          restaurant ? 'bg-[#0b1730]' : 'border border-white/10 bg-[#241d16]'
        }`}
      >
        <HeroGlow colors={restaurant ? ['#ff5e2e', '#3b5bdb'] : ['#e0bd52', '#c2603d']} />
        <div className="relative pb-10 lg:pb-16">
          <h2 className="text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.025em] text-white sm:text-[2.75rem]">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-white/70">{lead}</p>
          <Link
            href={href}
            className={`mt-8 inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-7 py-4 font-display text-sm font-semibold transition-colors active:translate-y-px ${t.button}`}
          >
            {cta}
            {ICONS.arrow}
          </Link>
          <HeroChecks items={checks} className="mt-6 text-white/70" />
        </div>
        <div className="relative -mb-2 lg:self-end">
          {/* eslint-disable-next-line @next/next/no-img-element -- image de plateforme, servie par l'optimiseur */}
          <img
            {...optimizedImageProps(image.src, 640)}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-auto w-full translate-y-4 drop-shadow-[0_30px_50px_rgba(0,0,0,0.5)]"
          />
        </div>
      </div>
    </section>
  );
}
