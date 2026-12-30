import Link from 'next/link';
import type { Metadata } from 'next';

import { platformLogoUrl } from '@/lib/storage';
import { Logo } from '@/components/ui/logo';
import { optimizedImageProps } from '@/lib/optimized-image';
import { HeroGlow, ICONS, SectionIntro } from '@/components/marketing/landing';

export const metadata: Metadata = {
  // Le gabarit de `layout.tsx` ajoute déjà « — MagyaPro » : le répéter ici
  // donnait « MagyaPro — Restaurant ou Boutique — MagyaPro » dans l'onglet et
  // dans les résultats de recherche.
  title: 'Restaurant ou Boutique',
  description:
    'MagyaPro Restaurant pour vendre en ligne et piloter la cuisine, MagyaPro Boutique pour la caisse et le stock. Un mois gratuit, sans carte bancaire.',
};

/**
 * L'accueil commun : choisir son produit.
 *
 * Il ne disait que « Quelle activité gérez-vous ? » au-dessus de deux cartes
 * de texte. Chaque produit montre maintenant ce qu'il fait — sa promesse, ses
 * fonctionnalités principales et son écran réel — avant qu'on clique. Les
 * promesses sont celles des pages de chaque produit, mot pour mot : l'accueil
 * ne promet rien que la page suivante ne tienne.
 */
const PRODUCTS = [
  {
    key: 'restaurant',
    href: '/restaurant',
    eyebrow: 'Pour les restaurants',
    name: 'MagyaPro Restaurant',
    promise: 'De la commande à la cuisine, sans un papier perdu.',
    features: [
      'Votre site et votre menu en ligne',
      'Commandes sur place, à emporter, en livraison',
      'Écran de cuisine et suivi de chaque commande',
      'Suivi GPS des livraisons, notifications WhatsApp',
    ],
    image: { src: '/marketing/cuisine-ordinateur.webp', width: 1632, height: 972 },
    panel: 'bg-[#0b1730]',
    eyebrowColor: 'text-[#ff9a4d]',
    check: 'text-[#ff9a4d]',
    button: 'bg-[#c93f1a] text-white group-hover:bg-[#e0542b]',
    glow: ['#ff5e2e', '#3b5bdb'] as [string, string],
  },
  {
    key: 'boutique',
    href: '/boutique',
    eyebrow: 'Pour les boutiques et commerces',
    name: 'MagyaPro Boutique',
    promise: 'Vendez au carton comme à l’unité. Même sans réseau.',
    features: [
      'Caisse tactile, au carton, au sac ou au mètre',
      'Stock juste et ruptures annoncées à l’avance',
      'Achats, fournisseurs, clients et crédit',
      'Plusieurs boutiques, un seul compte',
    ],
    image: { src: '/marketing/boutique/hero-ordinateur.webp', width: 1632, height: 972 },
    panel: 'bg-[#1c1712]',
    eyebrowColor: 'text-[#e0bd52]',
    check: 'text-[#e0bd52]',
    button: 'bg-[#e0bd52] text-[#1c1712] group-hover:bg-[#eccb63]',
    glow: ['#e0bd52', '#c2603d'] as [string, string],
  },
] as const;

/** Ce que les deux produits partagent : la même maison. */
const SHARED = [
  {
    icon: ICONS.devices,
    title: 'Sur tous vos écrans',
    detail: 'Téléphone, tablette ou ordinateur. Rien à installer : tout s’ouvre dans le navigateur.',
  },
  {
    icon: ICONS.wifiOff,
    title: 'Pensé pour les coupures',
    detail: 'La caisse Boutique et la prise de commande au comptoir continuent sans réseau, puis tout repart au retour du signal.',
  },
  {
    icon: ICONS.shield,
    title: 'Vos données protégées',
    detail: 'Chaque commerce est un espace isolé. Personne d’autre ne voit vos ventes, vos clients ni vos chiffres.',
  },
  {
    icon: ICONS.bolt,
    title: 'Un mois pour essayer',
    detail: 'Un mois gratuit, sans carte bancaire. Vous ne payez que si vous continuez.',
  },
];

export default function HubPage() {
  const logoUrl = platformLogoUrl();

  return (
    <>
      {/* ------------------------------------------------------------- Accueil */}
      <section className="container-page pb-10 pt-16 text-center sm:pt-24">
        <div className="fade-in-up mx-auto max-w-3xl">
          <Logo src={logoUrl} showText={false} className="mx-auto h-14 w-14" />
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-raised px-4 py-1.5 text-xs font-medium text-ink-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2f7d4f]" />
            Deux logiciels, une même plateforme
          </p>
          <h1 className="mt-6 text-balance font-display text-[2.6rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl">
            Le logiciel qui fait tourner
            <span className="mt-1 block font-mono text-[2.1rem] font-medium tracking-[-0.02em] text-[#c93f1a] sm:text-5xl lg:text-[3.6rem]">
              votre commerce.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">
            Un restaurant ou une boutique : chacun a son outil, pensé pour son métier et utilisable depuis votre
            téléphone. Choisissez le vôtre.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ Produits */}
      <section className="container-page pb-6" aria-label="Choisir un produit">
        <div className="grid gap-5 lg:grid-cols-2">
          {PRODUCTS.map((product, index) => (
            <Link
              key={product.key}
              href={product.href}
              className={`sd-rise group relative flex flex-col overflow-hidden rounded-[2rem] ${product.panel} text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:-translate-y-1`}
              style={{ '--d': `${120 + index * 120}ms` } as React.CSSProperties}
            >
              <HeroGlow colors={product.glow} />
              <div className="relative p-7 sm:p-10">
                <p className={`font-mono text-[11px] font-medium uppercase tracking-[0.24em] ${product.eyebrowColor}`}>
                  {product.eyebrow}
                </p>
                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">{product.name}</h2>
                <p className="mt-3 max-w-md text-pretty text-lg leading-snug text-white/80">{product.promise}</p>
                <ul className="mt-6 grid gap-2.5 text-sm text-white/75 sm:grid-cols-2">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span className={`mt-0.5 shrink-0 ${product.check}`}>{ICONS.check}</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <span
                  className={`mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-semibold transition-colors ${product.button}`}
                >
                  Découvrir {product.name.replace('MagyaPro ', '')}
                  <span className="transition-transform group-hover:translate-x-1">{ICONS.arrow}</span>
                </span>
              </div>
              {/* L'écran réel du produit, qui dépasse du bas de la carte. */}
              <div className="relative mt-auto px-6 sm:px-12">
                {/* eslint-disable-next-line @next/next/no-img-element -- image de plateforme, servie par l'optimiseur */}
                <img
                  {...optimizedImageProps(product.image.src, 640)}
                  width={product.image.width}
                  height={product.image.height}
                  alt=""
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="-mb-[8%] h-auto w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-2"
                />
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Vous servez des plats ?{' '}
          <Link href="/restaurant" className="font-medium text-ink underline underline-offset-4 hover:text-[#c93f1a]">
            Restaurant
          </Link>
          . Vous vendez des produits ?{' '}
          <Link href="/boutique" className="font-medium text-ink underline underline-offset-4 hover:text-[#c93f1a]">
            Boutique
          </Link>
          .
        </p>
      </section>

      {/* ---------------------------------------------------------- En commun */}
      <section className="container-page py-20 sm:py-28">
        <SectionIntro
          theme="restaurant"
          align="center"
          eyebrow="Dans les deux produits"
          title="Fait pour le terrain, pas pour la démonstration"
          lead="Le même soin des deux côtés : des écrans lisibles au comptoir, des chiffres justes, et rien qui casse quand le réseau tombe."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHARED.map((item) => (
            <div
              key={item.title}
              className="sd-reveal rounded-3xl border border-surface-border bg-surface-raised p-6 shadow-[0_1px_2px_rgba(33,29,22,0.04),0_18px_40px_-28px_rgba(33,29,22,0.35)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fff1e6] text-[#c93f1a] ring-1 ring-[#c93f1a]/10">
                {item.icon}
              </span>
              <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.01em] text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
