import Link from 'next/link';
import type { Metadata } from 'next';

import { prisma } from '@/lib/db';
import { getActivePromo } from '@/lib/platform-settings';
import {
  BOUTIQUE_SECTORS,
  boutiqueDemoImageUrl,
  boutiqueHowItWorksImageUrl,
  boutiqueLandingAssetUrl,
  boutiqueSectorImageUrl,
} from '@/lib/storage';
import { StorePlanGrid } from '@/components/marketing/store-plan-grid';
import { BoutiqueDevices } from '@/components/marketing/boutique-devices';
import { PromoBanner } from '@/components/marketing/promo-banner';
import { DemoTourButton } from '@/components/boutique/demo-tour-button';
import { SECTOR_LABELS, SECTOR_UNITS, UNIT_CATALOGUE } from '@/lib/boutique/unit-catalogue';
import { getAdditionalStorePercent } from '@/lib/boutique/store-pricing';
import { STORE_FEATURES, type StoreFeature } from '@/lib/boutique/entitlements';
import { PresentationVideo } from '@/components/marketing/presentation-video';
import { optimizedImageProps } from '@/lib/optimized-image';
import {
  Bento,
  BentoShot,
  BenefitCards,
  FaqSection,
  FeatureCatalogue,
  FinalCta,
  HeroChecks,
  HeroGlow,
  ICONS,
  SectionIntro,
} from '@/components/marketing/landing';

export const metadata: Metadata = {
  title: 'MagyaPro Boutique : caisse et stock au carton comme à l’unité',
  description:
    'Caisse tactile et gestion de stock pour commerces : vente au carton, au sac, au mètre ou au kilo, prévision des ruptures et encaissement même sans connexion.',
};
export const dynamic = 'force-dynamic';

type FeatureItem = {
  term: string;
  detail: string;
  /** La fonctionnalité du plan dont dépend l'élément ; absente si tous l'ont. */
  feature?: StoreFeature;
};

/**
 * La liste détaillée, groupée par moment de la journée.
 *
 * Chaque élément a été vérifié dans le produit avant d'être écrit. Elle
 * oubliait la commande vocale, le ticket, les alertes de stock, l'échange
 * Excel, les rôles d'équipe et l'installation sur le téléphone. Deux
 * formulations sont volontairement retenues :
 *
 * - **Excel** : l'import met à jour les prix, les coûts et le stock d'un
 *   catalogue exporté ; il ne crée pas de produits. « Importez votre
 *   catalogue » aurait promis davantage.
 * - **Installation** : le tableau de bord a un manifeste, pas d'agent de
 *   service. Il s'ajoute à l'écran d'accueil et s'ouvre comme une
 *   application ; il ne démarre pas hors connexion, et la page ne le dit pas.
 */
function featureGroups(additionalPercent: number): { group: string; items: FeatureItem[] }[] {
  return [
    {
      group: 'Vendre',
      items: [
        {
          term: 'Caisse tactile',
          detail: 'Scan code-barres par la caméra, remises, TVA, paiements multiples et fractionnés.',
        },
        {
          term: 'Commande vocale',
          detail:
            'Dites « 3 cartons d’eau minérale » : la caisse remplit le panier. La reconnaissance est celle du navigateur, sans abonnement ni coût à l’usage.',
        },
        {
          term: 'Ticket de caisse',
          detail: 'Chaque vente a son ticket, à imprimer ou à montrer au client.',
        },
        {
          term: 'Promotions',
          detail: 'Codes promo en pourcentage ou en montant, avec dates et limites d’usage.',
        },
        {
          term: 'Clients & crédit',
          detail: 'Fichier client, vente à crédit, historique des paiements.',
        },
      ],
    },
    {
      group: 'Tenir le stock',
      items: [
        {
          term: 'Alertes de stock',
          detail: 'Chaque produit a son seuil ; en dessous, il est signalé dans vos alertes.',
        },
        {
          term: 'Dates de péremption',
          detail:
            'Les produits proches de leur date passent en orange, les périmés en rouge, sans ouvrir une seule fiche.',
        },
        {
          term: 'Achats & fournisseurs',
          detail:
            'Commandes, réceptions, coût d’achat moyen pondéré par le stock, dettes fournisseurs.',
        },
        {
          term: 'Échange avec Excel',
          detail:
            'Exportez le catalogue dans un tableur, mettez à jour prix, coûts et stock, puis réimportez-le.',
        },
        {
          term: 'Analyses automatiques',
          detail: 'Capital immobilisé, produits qui dorment, marges réelles, ventes à perte.',
        },
      ],
    },
    {
      group: 'Piloter',
      items: [
        {
          term: 'Caisses & finances',
          detail: 'Ouverture et fermeture de caisse, dépenses, bénéfice net.',
        },
        {
          term: 'Un tableau de bord qui se lit d’un coup d’œil',
          detail:
            'Chaque état a sa couleur, la même partout : rupture en rouge, stock bas en ambre, commande fournisseur en route en bleu.',
        },
        {
          term: 'Des rôles pour l’équipe',
          detail:
            'Caissier, vendeur, gestionnaire de stock, comptable : chacun ne voit que ce que son poste demande.',
          feature: STORE_FEATURES.MULTIPLE_USERS,
        },
        {
          term: 'Plusieurs boutiques',
          detail: `Ouvrez-en une autre quand vous voulez, avec son propre stock et sa propre équipe. Elle coûte ${additionalPercent} % de votre plan, pas un abonnement entier.`,
        },
        {
          term: 'Double authentification',
          detail: 'La connexion de votre équipe protégée par un code à usage unique.',
        },
        {
          term: 'Sur l’écran d’accueil',
          detail:
            'Le tableau de bord s’ajoute à l’écran d’accueil du téléphone et s’ouvre comme une application.',
        },
      ],
    },
  ];
}

/** L'icône de chaque groupe de la liste complète. */
const GROUP_ICONS: Record<string, React.ReactNode> = {
  Vendre: ICONS.cart,
  'Tenir le stock': ICONS.box,
  Piloter: ICONS.chart,
};

/**
 * La caisse pendant une coupure, dessinée : la vente gardée sur l'appareil,
 * puis partie au retour du réseau. Les libellés sont ceux de la caisse.
 */
function OfflineVisual() {
  return (
    <div className="w-full px-7 pb-7 sm:px-8 sm:pb-8">
      <div className="space-y-2.5 transition-transform duration-500 group-hover:-translate-y-1">
        <div className="flex items-center gap-3 rounded-2xl border border-[#e0bd52]/25 bg-[#e0bd52]/10 px-4 py-3">
          <span className="text-[#e0bd52]">{ICONS.wifiOff}</span>
          <p className="text-sm text-[#f3ece1]/85">
            <span className="font-semibold text-[#e0bd52]">Hors ligne.</span> 1 vente en attente de synchronisation.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-[#2f7d4f]/40 bg-[#2f7d4f]/15 px-4 py-3">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2f7d4f] text-white">{ICONS.check}</span>
          <p className="text-sm text-[#f3ece1]/85">
            <span className="font-semibold text-[#7fd1a0]">Réseau revenu.</span> 1 vente envoyée.
          </p>
        </div>
      </div>
    </div>
  );
}

export default async function BoutiqueLandingPage() {
  const [plans, promo, demos, additionalPercent] = await Promise.all([
    prisma.plan.findMany({ where: { isActive: true, product: 'STORE' }, orderBy: { position: 'asc' } }),
    getActivePromo(),
    prisma.store.findMany({
      where: { isDemo: true, status: 'ACTIVE' },
      select: { name: true, slug: true, description: true, businessType: true, primaryColor: true },
      orderBy: { createdAt: 'asc' },
    }),
    getAdditionalStorePercent(),
  ]);

  const logoUrl = boutiqueLandingAssetUrl();

  /**
   * Ce qu'une fonctionnalité exige comme plan, lu dans les plans Boutique
   * réels — même règle que la page Restaurant, aucun nom de plan écrit ici :
   *
   * - incluse partout : rien à signaler ;
   * - dans certains plans : une étiquette les nomme ;
   * - dans aucun : non affichée, puisque personne ne peut l'acheter.
   */
  const availability = (feature?: StoreFeature): { visible: boolean; label: string | null } => {
    if (!feature) return { visible: true, label: null };
    const including = plans.filter((plan) => plan.features.includes(feature));
    if (including.length === 0) return { visible: false, label: null };
    if (including.length === plans.length) return { visible: true, label: null };
    const names = including.map((plan) => plan.name).join(', ');
    return { visible: true, label: `${including.length === 1 ? 'Plan' : 'Plans'} ${names}` };
  };

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#1c1712]">
        <HeroGlow colors={['#e0bd52', '#c2603d']} />
        <div className="container-page relative py-20 sm:py-24 lg:py-28">
          {/* Deux colonnes plutôt qu'un bloc centré : le texte pose la
              promesse, les écrans la prouvent, côte à côte. Même structure
              que la page Restaurant. */}
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
            {/* Même entrée que côté Restaurant — le fondu de 180 ms du système,
                pendant que les appareils montent à côté. */}
            <div className="fade-in-up max-w-2xl">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- image de plateforme, hôte de stockage arbitraire
                  <img {...optimizedImageProps(logoUrl, 48)} alt="" className="h-10 w-10 object-contain" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e0bd52] font-display text-lg font-bold text-[#1c1712]"
                  >
                    M
                  </span>
                )}
                <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#e0bd52]">
                  MagyaPro Boutique
                </span>
              </div>

              {/* Le mot « carton » est composé dans une police de ticket de caisse : le
                  titre et l'objet qu'il décrit parlent la même langue. Il
                  remplace le mot en dégradé, motif qu'on trouve sur la moitié
                  des pages de logiciels. */}
              <h1 className="mt-8 font-display text-[2.75rem] font-extrabold leading-[0.95] tracking-[-0.03em] text-[#f3ece1] sm:text-6xl lg:text-[4.25rem]">
                Vendez au
                <span className="mt-1 block font-mono text-[2.25rem] font-medium tracking-[-0.01em] text-[#e0bd52] sm:text-5xl lg:text-[3.5rem]">
                  carton
                </span>
                comme à l&apos;unité.
              </h1>

              <p className="mt-7 max-w-xl text-base leading-relaxed text-[#f3ece1]/70 sm:text-lg">
                La caisse qui compte votre stock dans vos vraies unités : carton, sac, mètre,
                kilo. Elle encaisse même quand le réseau tombe.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/boutique/inscription"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-[#e0bd52] px-7 py-4 font-display text-sm font-semibold text-[#1c1712] transition-colors hover:bg-[#eccb63]"
                >
                  Commencer gratuitement
                </Link>
                <Link
                  href="/boutique#fonctionnement"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-xl border border-[#f3ece1]/20 px-7 py-4 font-display text-sm font-medium text-[#f3ece1] transition-colors hover:bg-[#f3ece1]/5"
                >
                  Voir comment ça marche
                </Link>
              </div>

              {/* Les trois assurances, juste sous les boutons qu'elles
                  rassurent : on les lit au moment de cliquer. */}
              <HeroChecks
                items={['1 mois gratuit', 'Sans carte bancaire', 'Fonctionne sans connexion']}
                className="mt-6 text-[#f3ece1]/65"
              />

              {promo && (
                <div className="mt-6">
                  <PromoBanner discountPercent={promo.discountPercent} endsAt={promo.endsAt} label={promo.label} />
                </div>
              )}
            </div>

            {/* MagyaPro Boutique, le vrai, sur les trois appareils d'un
                commerce — animé : voir `BoutiqueDevices`. Il remplace un
                ticket dessiné : la vente au sac et le stock qui baisse,
                montrés tels qu'ils existent. */}
            <div className="w-full max-w-[760px] justify-self-center lg:justify-self-end xl:w-[calc(100%+3rem)] xl:max-w-none">
              <BoutiqueDevices />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Vidéo */}
      {/* Juste sous la promesse du hero, qu'elle prouve : elle suit une vraie
          vente de la vitrine « Marché du Coin » — un carton d'eau vendu au
          prix du carton, le ticket qui s'imprime, la rupture annoncée. Même
          place que sur la page Restaurant. */}
      <section aria-label="Vidéo de présentation" className="container-page pt-16 sm:pt-20">
        <PresentationVideo product="boutique" />
      </section>

      {/* Colonne unique, sans encadré. La maquette de navigateur qui occupait la
          moitié droite était un faux écran dessiné en div : trois pastilles
          grises et du texte. Elle prétendait montrer le produit sans rien en
          montrer. Le ticket du hero, lui, est un vrai objet. */}
      <section className="container-page py-20 sm:py-28">
        <SectionIntro
          theme="boutique"
          eyebrow="Votre métier"
          title="Un logiciel de facturation ne connaît pas votre rayon."
          lead="Il sait éditer une facture. Il ne sait pas qu’un carton contient douze bouteilles, que le prix du carton n’est pas douze fois celui de la bouteille, ni que votre client repart avec trois bouteilles et un carton dans la même vente. MagyaPro est construit autour de ça."
        />
        <BenefitCards
          theme="boutique"
          items={[
            {
              icon: ICONS.box,
              title: 'Vos unités, pas les nôtres',
              detail:
                'Carton, sac, bidon, rouleau, mètre, kilo, paire, avec un prix propre à chaque conditionnement. Le stock reste juste, quelle que soit la façon dont vous vendez.',
            },
            {
              icon: ICONS.wifiOff,
              title: 'La vente passe même sans réseau',
              detail:
                'Vous encaissez hors connexion ; tout se synchronise au retour du signal. Une coupure n’arrête pas votre journée.',
            },
            {
              icon: ICONS.bolt,
              title: 'Chaque vente compte',
              detail:
                'La caisse décrémente le stock en temps réel. Jamais de vente enregistrée sans mouvement correspondant.',
            },
            {
              icon: ICONS.devices,
              title: 'La même caisse partout',
              detail:
                'Téléphone, tablette ou ordinateur, rien à installer. Vous ouvrez MagyaPro dans votre navigateur et le stock reste le même partout.',
            },
            {
              icon: ICONS.shield,
              title: 'Vos données vous appartiennent',
              detail:
                'Votre catalogue, vos clients et votre chiffre d’affaires restent isolés de ceux des autres boutiques.',
            },
          ]}
        />
      </section>

      {/* --------------------------------------------------------- Fonctionnement */}
      <section id="fonctionnement" className="relative overflow-hidden border-y border-white/10 bg-[#241d16]">
        <HeroGlow colors={['#c2603d', '#e0bd52']} />
        <div className="container-page relative py-20 sm:py-28">
          <SectionIntro
            theme="boutique"
            eyebrow="Fonctionnement"
            title="Prêt à vendre en quatre étapes"
            lead="Guidées de bout en bout, depuis votre téléphone ou votre ordinateur."
          />
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: 1 as const, title: 'Créez votre compte', detail: 'Nom, email, mot de passe. Rien de plus.' },
              { step: 2 as const, title: 'Configurez votre boutique', detail: 'Secteur d\'activité, devise, taxe, langue.' },
              { step: 3 as const, title: 'Ajoutez vos produits', detail: 'Catégories, variantes, prix, stock de départ.' },
              { step: 4 as const, title: 'Vendez', detail: 'Caisse ouverte, votre boutique est prête à encaisser.' },
            ].map((item) => {
              const imageUrl = boutiqueHowItWorksImageUrl(item.step);
              return (
                <li
                  key={item.step}
                  className="sd-reveal group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] transition-colors hover:border-white/25"
                >
                  {imageUrl ? (
                    <div className="relative h-44 w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element -- illustration de plateforme, hôte de stockage arbitraire */}
                      <img
                        {...optimizedImageProps(imageUrl, 384)}
                        loading="lazy"
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
                      />
                      <span className="absolute bottom-3 left-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[#e0bd52] text-sm font-bold text-[#1c1712] shadow-lg">
                        {item.step}
                      </span>
                    </div>
                  ) : (
                    // Sans illustration, pas de cadre vide : le numéro de
                    // l'étape devient lui-même l'élément visuel de la carte.
                    <p
                      aria-hidden="true"
                      className="px-5 pt-5 font-mono text-4xl font-medium tracking-tight text-[#e0bd52]"
                    >
                      {String(item.step).padStart(2, '0')}
                    </p>
                  )}
                  <div className="p-5">
                    <h3 className="font-semibold text-[#f3ece1]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#f3ece1]/55">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------- Fonctionnalités */}
      {/* Douze cartes identiques mettaient sur le même plan ce qui distingue
          MagyaPro et ce que fait n'importe quel logiciel de caisse. Le lecteur
          survolait les douze et n'en retenait aucune. Trois éléments portent
          désormais l'argument, en pleine largeur ; les neuf autres, attendus
          mais nécessaires, sont regroupés par moment de la journée. */}
      <section id="fonctionnalites" className="container-page py-20 sm:py-28">
        <SectionIntro
          theme="boutique"
          eyebrow="Fonctionnalités"
          title="Trois choses qu’un logiciel de caisse ordinaire ne fait pas"
        />

        {/* Trois arguments, trois écrans qui les prouvent : la caisse avec un
            sac au panier, la vente qui attend le réseau, les ruptures
            annoncées sur le téléphone du gérant. */}
        <Bento
          theme="boutique"
          items={[
            {
              title: 'Le carton et la bouteille',
              detail:
                'Vous déclarez qu’un carton contient douze bouteilles, puis vous saisissez les deux prix. Ils sont indépendants : le prix du carton n’est jamais douze fois celui de la bouteille. En caisse, vous choisissez l’un ou l’autre et le stock reste juste.',
              wide: true,
              visual: (
                // La tablette déborde en bas à droite de la tuile : elle la
                // remplit au lieu de laisser un vide sous le texte.
                <div className="w-full pl-4 sm:pl-10">
                  <BentoShot
                    src="/marketing/boutique/hero-tablette.webp"
                    width={912}
                    height={650}
                    sizes={1000}
                    className="-mb-[5%] lg:w-[122%] lg:max-w-none"
                  />
                </div>
              ),
            },
            {
              title: 'La caisse tient sans réseau',
              detail:
                'La vente est enregistrée sur l’appareil et repart toute seule dès que le signal revient. Une coupure de connexion ne vous fait pas fermer la caisse ni ressortir le cahier.',
              visual: <OfflineVisual />,
            },
            {
              title: 'La rupture annoncée avant',
              detail:
                'MagyaPro mesure votre rythme de vente réel sur les semaines passées et en déduit la date de rupture de chaque produit. Vous commandez avant que le rayon soit vide, pas après.',
              visual: (
                <div className="mx-auto h-44 w-40 overflow-hidden">
                  <BentoShot src="/marketing/boutique/hero-telephone.webp" width={360} height={746} sizes={180} />
                </div>
              ),
            },
          ]}
        />

        <h3 className="sd-reveal mt-24 font-display text-2xl font-extrabold tracking-[-0.02em] text-[#f3ece1] sm:text-3xl">
          Et tout ce qu&apos;une boutique attend d&apos;un logiciel
        </h3>
        <FeatureCatalogue
          theme="boutique"
          groups={featureGroups(additionalPercent).map((cluster) => ({
            group: cluster.group,
            icon: GROUP_ICONS[cluster.group] ?? ICONS.check,
            items: cluster.items
              .map((item) => ({ ...item, access: availability(item.feature) }))
              .filter((item) => item.access.visible)
              .map((item) => ({ term: item.term, detail: item.detail, label: item.access.label })),
          }))}
        />
      </section>

      {/* ---------------------------------------------------------------- Secteurs */}
      <section id="secteurs" className="border-y border-white/10 bg-[#241d16]">
        <div className="container-page py-20 sm:py-28">
          <SectionIntro
            theme="boutique"
            eyebrow="Secteurs"
            title="Pensé pour votre activité"
            lead="Chaque secteur arrive avec ses unités de vente déjà en place : le mètre pour le tissu, la pointure pour la chaussure, le sac pour le ciment."
          />
          {/* Vignettes serrées, sans encadré. La section « Comment ça fonctionne »
              utilise déjà la grille de quatre cartes à image ; répéter la même
              famille de mise en page ici donnerait deux fois le même écran. */}
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {BOUTIQUE_SECTORS.map((sector) => {
              const imageUrl = boutiqueSectorImageUrl(sector);
              return (
                <div key={sector} className="sd-reveal group relative overflow-hidden rounded-3xl border border-white/10">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    {imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- illustration de plateforme, hôte de stockage arbitraire
                      <img
                        {...optimizedImageProps(imageUrl, 384)}
                        loading="lazy"
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      // Sans illustration, la vignette montre l'argument même de
                      // la section : les unités de vente déjà prêtes pour ce
                      // secteur, tirées du catalogue réel du produit.
                      <div className="flex h-full w-full flex-wrap content-center gap-1.5 bg-[#e0bd52]/10 p-4">
                        {(SECTOR_UNITS[sector] ?? [])
                          .filter((code) => code !== 'PIECE')
                          .slice(0, 4)
                          .map((code) => (
                            <span
                              key={code}
                              className="rounded-full border border-[#e0bd52]/35 px-2.5 py-1 font-mono text-[11px] text-[#e0bd52]"
                            >
                              {UNIT_CATALOGUE[code]?.label ?? code.toLowerCase()}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                  {/* Le nom posé sur l'image, comme une enseigne. */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <h3 className="absolute bottom-3 left-4 right-4 text-sm font-semibold text-white">{SECTOR_LABELS[sector]}</h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Démonstrations */}
      {demos.length > 0 && (
        <section className="container-page py-20 sm:py-28">
          <SectionIntro
            theme="boutique"
            eyebrow="Démonstrations"
            title="Voir MagyaPro Boutique en situation"
            lead="Ces boutiques sont des exemples créés pour la démonstration. Elles fonctionnent exactement comme la vôtre fonctionnera."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {demos.map((demo) => {
              const imageUrl = boutiqueDemoImageUrl(demo.slug);
              return (
                <div
                  key={demo.slug}
                  className="sd-reveal flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition-all hover:-translate-y-1 hover:border-white/20"
                >
                  {/* La caisse de la vitrine, capturée : chaque secteur s'y
                      reconnaît à ses unités — le mètre, la pointure, le sac. */}
                  {imageUrl && (
                    <div className="aspect-[4/3] overflow-hidden border-b border-white/10 bg-[#ebe4d8]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- image de plateforme, servie par l'optimiseur */}
                      <img
                        {...optimizedImageProps(imageUrl, 360)}
                        width={720}
                        height={540}
                        alt={`La caisse de ${demo.name}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    {!imageUrl && (
                      <span
                        aria-hidden="true"
                        className="mb-4 inline-block h-10 w-10 rounded-xl shadow-sm"
                        style={{ backgroundColor: demo.primaryColor }}
                      />
                    )}
                    <h3 className="font-semibold text-[#f3ece1]">{demo.name}</h3>
                    <p className="mt-0.5 text-xs text-[#f3ece1]/50">{SECTOR_LABELS[demo.businessType] ?? demo.businessType}</p>
                    {demo.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#f3ece1]/60">{demo.description}</p>
                    )}
                    <div className="mt-auto pt-4">
                      <DemoTourButton
                        slug={demo.slug}
                        className="block w-full rounded-xl bg-[#e0bd52] px-3 py-2.5 text-center text-sm font-semibold text-[#1c1712] transition-colors hover:bg-[#eccb63] active:translate-y-px disabled:opacity-60"
                      >
                        Explorer le tableau de bord
                      </DemoTourButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------------- Tarifs */}
      <section id="tarifs" className="border-y border-white/10 bg-[#241d16]">
        <div className="container-page py-20 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionIntro
              theme="boutique"
              eyebrow="Tarifs"
              title="Des tarifs lisibles"
              lead="Chaque plan démarre par une période d’essai. Sans engagement."
            />
            <Link href="/boutique/tarifs" className="text-sm font-medium text-[#e0bd52] underline-offset-4 hover:underline">
              Voir tous les détails →
            </Link>
          </div>

          {promo && (
            <div className="mt-6">
              <PromoBanner discountPercent={promo.discountPercent} endsAt={promo.endsAt} label={promo.label} />
            </div>
          )}

          <StorePlanGrid plans={plans} />
        </div>
      </section>

      {/* ------------------------------------------------------------------- FAQ */}
      <FaqSection
        theme="boutique"
        lead="Tout ce qu’il faut savoir avant d’ouvrir la caisse. Une autre question ? Créez votre compte : l’essai est gratuit, sans carte bancaire."
        items={[
            {
              q: 'Faut-il des connaissances techniques ?',
              a: 'Non. Vous configurez votre boutique depuis votre téléphone ou votre ordinateur, en quelques étapes guidées.',
            },
            {
              q: 'Combien de temps pour démarrer ?',
              a: 'Le temps de créer votre compte et vos premiers produits, généralement moins d\'une demi-heure.',
            },
            {
              q: 'Puis-je utiliser MagyaPro sur plusieurs appareils ?',
              a: 'Oui. Téléphone, tablette ou ordinateur : le catalogue, le stock et les ventes sont les mêmes partout, mis à jour au fur et à mesure.',
            },
            {
              q: 'Je vends au carton et à l’unité, avec des prix différents. C’est possible ?',
              a: 'C’est précisément ce pour quoi MagyaPro a été conçu. Vous déclarez qu’un carton contient 12 bouteilles, puis vous saisissez le prix du carton ET le prix de la bouteille. Ils sont indépendants : le prix du carton n’est jamais un simple calcul. En caisse, vous choisissez l’un ou l’autre ; le stock reste juste dans les deux cas.',
            },
            {
              q: 'Que se passe-t-il si je perds la connexion en pleine vente ?',
              a: 'Vous continuez à encaisser. La vente est enregistrée sur l’appareil et part automatiquement dès que le réseau revient. Une coupure n’arrête pas votre journée.',
            },
            {
              q: 'Comment mes clients paient-ils ?',
              a: 'Vous configurez vous-même les moyens de paiement acceptés en caisse (espèces, mobile money, carte...) depuis vos réglages.',
            },
            {
              q: 'Je tiens deux boutiques. Puis-je gérer les deux ?',
              a: `Oui, avec le même compte. Vous ouvrez la seconde depuis votre tableau de bord, vous passez de l'une à l'autre en un geste et vous suivez le total des deux sur un seul écran. Stock, ventes et équipe restent séparés. Une boutique supplémentaire coûte ${additionalPercent} % du tarif de votre plan, en plus de ce que vous payez déjà.`,
            },
            {
              q: 'Mes données sont-elles isolées des autres boutiques ?',
              a: 'Oui. Chaque boutique constitue un espace indépendant. Aucune boutique ne peut consulter les ventes, les clients ou le stock d\'une autre.',
            },
          ]}
      />

      {/* -------------------------------------------------------------- CTA final */}
      <FinalCta
        theme="boutique"
        title="Votre boutique, prête à vendre dès aujourd’hui."
        lead="Créez votre compte, ajoutez vos produits, ouvrez la caisse. Vous pourrez tout modifier ensuite."
        href="/boutique/inscription"
        cta="Commencer gratuitement"
        image={{ src: '/marketing/boutique/hero-ordinateur.webp', width: 1632, height: 972 }}
        checks={['1 mois gratuit', 'Sans carte bancaire']}
      />
    </>
  );
}
