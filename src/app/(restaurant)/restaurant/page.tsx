import Link from 'next/link';

import { prisma } from '@/lib/db';
import { env } from '@/lib/env';
import { howItWorksImageUrl, platformLogoUrl, templatePreviewUrl } from '@/lib/storage';
import { getActivePromo } from '@/lib/platform-settings';
import { Logo } from '@/components/ui/logo';
import { PlanGrid } from '@/components/marketing/plan-grid';
import { TemplateSketch } from '@/components/site/template-sketch';
import { PromoBanner } from '@/components/marketing/promo-banner';
import { KitchenDevices } from '@/components/marketing/kitchen-devices';
import { PresentationVideo } from '@/components/marketing/presentation-video';
import { FEATURES, type Feature } from '@/lib/entitlements';
import { optimizedImageProps } from '@/lib/optimized-image';
import { getTemplate } from '@/lib/templates/registry';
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

/**
 * Landing page.
 *
 * Les tarifs, les templates et les démonstrations sont lus en base : ce que
 * voit un visiteur correspond à ce que la plateforme propose réellement. Un
 * changement de prix en administration se reflète ici sans redéploiement.
 */

export const revalidate = 300;

type FeatureItem = {
  term: string;
  detail: string;
  /** La fonctionnalité du plan dont dépend l'élément ; absente si tous l'ont. */
  feature?: Feature;
};

/**
 * La liste détaillée, groupée par moment du service.
 *
 * Chaque élément a été vérifié dans le produit avant d'être écrit ici : une
 * page de présentation qui exagère est fausse, et une page qui oublie ce que
 * le produit fait l'est aussi. Elle oubliait la prise de commande au
 * comptoir, l'écran de cuisine, les rôles d'équipe, les réservations, les
 * avis, la fidélité, le service à table et les trois langues.
 */
const FEATURE_GROUPS: { group: string; items: FeatureItem[] }[] = [
  {
    group: 'Pendant le service',
    items: [
      {
        term: 'Écran de cuisine',
        detail:
          'Les commandes confirmées dans l’ordre d’arrivée, avec le temps d’attente de chacune. Un plat est prêt : un geste, et la salle le voit.',
      },
      {
        term: 'Commandes au comptoir et par téléphone',
        detail:
          'Le client qui appelle ou qui commande sur place passe par le même circuit que le site : même cuisine, même suivi, même chiffre d’affaires. Le réseau tombe ? La commande attend sur l’appareil et part en cuisine dès son retour.',
        feature: FEATURES.COUNTER_ORDERS,
      },
      {
        term: 'Service à table par QR code',
        detail:
          'Un QR code par table : le client consulte la carte, appelle le serveur, demande l’addition — et commande, si vous l’activez.',
        feature: FEATURES.TABLE_SERVICE,
      },
      {
        term: 'Des rôles pour l’équipe',
        detail:
          'Cuisine, comptoir, livreur : chacun ne voit que son poste. Ni vos revenus, ni vos réglages.',
        feature: FEATURES.MULTIPLE_USERS,
      },
      {
        term: 'Un tableau de bord qui se lit d’un coup d’œil',
        detail:
          'Chaque étape a sa couleur, la même sur tous les écrans : une commande à traiter, en préparation, terminée ou annulée se repère sans lire.',
      },
      {
        term: 'Livreurs',
        detail:
          'Vos livreurs prennent une course, encaissent à la remise et confirment la livraison, depuis leur téléphone.',
        feature: FEATURES.MULTIPLE_USERS,
      },
    ],
  },
  {
    group: 'Avec vos clients',
    items: [
      {
        term: 'Fichier client',
        detail:
          'Chaque commande enrichit votre fichier : coordonnées, historique, montant dépensé.',
      },
      {
        term: 'Réservations',
        detail:
          'Le client réserve depuis votre site, vous confirmez ou déclinez. Une réservation prise par téléphone s’ajoute à la main.',
        feature: FEATURES.RESERVATIONS,
      },
      {
        term: 'Avis clients',
        detail:
          'Après sa commande, le client laisse un avis. Rien n’est publié sur votre site sans votre validation.',
        feature: FEATURES.REVIEWS,
      },
      {
        term: 'Fidélité',
        detail:
          'Un client franchit un palier de dépenses : il reçoit automatiquement un code promo à usage unique.',
        feature: FEATURES.LOYALTY,
      },
      {
        term: 'Liens de suivi privés',
        detail:
          'Le lien de suivi d’une commande ou d’une réservation n’ouvre que celle-ci : impossible de deviner celui d’un autre client.',
      },
      {
        term: 'Codes promo',
        detail:
          'Remise en pourcentage ou en montant, avec dates de validité et limite d’utilisation.',
        feature: FEATURES.PROMOTIONS,
      },
    ],
  },
  {
    group: 'Votre site et vos chiffres',
    items: [
      {
        term: 'En trois langues',
        detail:
          'Le site s’affiche en français, en anglais ou en arabe — l’arabe de droite à gauche. Vos plats aussi, si vous saisissez leur traduction ; sinon ils restent en français.',
      },
      {
        term: 'Une vitrine qui donne faim',
        detail:
          'Les sept templates s’animent, chacun avec sa personnalité : votre nom se révèle, vos plats entrent en scène, et les plus commandés sont mis en avant d’après vos vraies ventes.',
      },
      {
        term: 'Le panier toujours sous le pouce',
        detail:
          'Sur téléphone, dès le premier plat ajouté, une barre garde le panier et son montant en bas de l’écran, jusqu’à la commande.',
      },
      {
        term: 'Statistiques',
        detail:
          'Chiffre d’affaires, panier moyen, plats populaires, périodes d’activité.',
      },
      {
        term: 'Paiements',
        detail:
          'Paiement à la livraison et sur place dès aujourd’hui, mobile money à mesure des intégrations. Chaque commande se marque payée en un geste.',
      },
      {
        term: 'Votre nom de domaine',
        detail:
          'Votre propre adresse à la place de celle fournie, avec la configuration vérifiée pour vous.',
        feature: FEATURES.CUSTOM_DOMAIN,
      },
      {
        term: 'Site optimisé',
        detail:
          'Rapide sur connexion mobile, référencé, installable comme une application.',
      },
    ],
  },
];

/** L'icône de chaque groupe de la liste complète. */
const GROUP_ICONS: Record<string, React.ReactNode> = {
  'Pendant le service': ICONS.service,
  'Avec vos clients': ICONS.users,
  'Votre site et vos chiffres': ICONS.chart,
};

/**
 * Les zones de livraison, dessinées : un quartier, son tarif, le seuil de
 * gratuité. C'est l'écran du client au moment de valider, réduit à l'essentiel.
 */
function DeliveryZonesVisual() {
  const zones = [
    { name: 'Plateau', fee: '1 000 F' },
    { name: 'Médina', fee: '1 500 F' },
    { name: 'Almadies', fee: '2 500 F' },
  ];
  return (
    <div className="w-full px-7 pb-7 sm:px-8 sm:pb-8">
      <div className="rounded-2xl border border-surface-border bg-surface p-4 transition-transform duration-500 group-hover:-translate-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">Livraison</p>
        <ul className="mt-3 space-y-2">
          {zones.map((zone, index) => (
            <li
              key={zone.name}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm ${
                index === 1 ? 'bg-[#fff1e6] font-semibold text-[#c93f1a] ring-1 ring-[#c93f1a]/20' : 'bg-surface-raised text-ink'
              }`}
            >
              <span>{zone.name}</span>
              <span className="tabular-nums">{zone.fee}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-xl bg-[#2f7d4f]/10 px-3 py-2 text-xs font-medium text-[#2f7d4f]">
          Livraison offerte dès 15 000 F
        </p>
      </div>
    </div>
  );
}

export default async function LandingPage() {
  const [plans, templates, demos, promo] = await Promise.all([
    prisma.plan.findMany({
      where: { isActive: true, product: 'RESTAURANT' },
      orderBy: { position: 'asc' },
    }),
    prisma.template.findMany({
      where: { isActive: true },
      orderBy: { position: 'asc' },
    }),
    prisma.restaurant.findMany({
      where: { isDemo: true, status: 'ACTIVE' },
      select: { name: true, slug: true, description: true, primaryColor: true, coverUrl: true },
      take: 3,
    }),
    getActivePromo(),
  ]);

  const heroLogoUrl = platformLogoUrl();

  /**
   * Ce qu'une fonctionnalité exige comme plan, lu dans les plans réels.
   *
   * Aucun nom de plan n'est écrit dans cette page : l'administration décide
   * où vit chaque fonctionnalité, et la page le reflète au prochain rendu.
   * Une première version de l'écran de prise de commande écrivait
   * « Premium » en dur, et se contredisait dès que l'administration avait
   * fait un autre choix.
   *
   * - incluse partout : rien à signaler ;
   * - dans certains plans : une étiquette les nomme ;
   * - dans aucun : **non affichée**. Elle existe dans le code, mais personne
   *   ne peut l'acheter — la présenter serait promettre ce qui ne se vend pas.
   */
  const availability = (feature?: Feature): { visible: boolean; label: string | null } => {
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
      <section className="relative overflow-hidden border-b border-surface-border bg-[#0b1730]">
        <HeroGlow colors={['#ff5e2e', '#3b5bdb']} />
        <div className="container-page relative py-20 sm:py-24 lg:py-28">
          {/* Même structure que la page Boutique : la promesse à gauche, sa
              preuve à droite. */}
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
            <div className="fade-in-up max-w-2xl">
              <div className="flex items-center gap-3">
                <Logo src={heroLogoUrl} showText={false} className="h-10 w-10" />
                <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#ff9a4d]">
                  MagyaPro Restaurant
                </span>
              </div>

              {/* « la salle » en police de bon de commande, comme « carton »
                  côté Boutique : chaque produit met en avant l'unité de son
                  métier, dans la même typographie. */}
              <h1 className="mt-8 font-display text-[2.75rem] font-extrabold leading-[0.95] tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.25rem]">
                De la commande
                <span className="mt-1 block font-mono text-[2.25rem] font-medium tracking-[-0.01em] text-[#ff9a4d] sm:text-5xl lg:text-[3.5rem]">
                  à la cuisine
                </span>
                sans un papier perdu.
              </h1>

              <p className="mt-7 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                Le client commande depuis sa table ou votre site. Le bon part en cuisine, la
                salle suit, la caisse compte.
              </p>

              {/* Un bouton principal, un secondaire. Le troisième lien vers une
                  démonstration a rejoint la section « Voir MagyaPro en
                  situation » plus bas : trois appels à l'action côte à côte, le
                  visiteur n'en choisit aucun. */}
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/inscription"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-[#c93f1a] px-7 py-4 font-display text-sm font-semibold text-white transition-colors hover:bg-[#ff7145] active:translate-y-px"
                >
                  Commencer gratuitement
                </Link>
                <Link
                  href="#fonctionnement"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-xl border border-white/20 px-7 py-4 font-display text-sm font-medium text-white transition-colors hover:bg-white/5"
                >
                  Voir comment ça marche
                </Link>
              </div>

              {/* Les trois assurances, juste sous les boutons qu'elles
                  rassurent : on les lit au moment de cliquer. */}
              <HeroChecks
                items={['1 mois gratuit', 'Sans carte bancaire', 'En ligne le jour même']}
                className="mt-6 text-white/65"
              />

              {promo && (
                <div className="mt-6">
                  <PromoBanner
                    discountPercent={promo.discountPercent}
                    endsAt={promo.endsAt}
                    label={promo.label}
                  />
                </div>
              )}
            </div>

            {/* L'écran de cuisine, le vrai, sur les trois appareils d'un
                restaurant — animé : voir `KitchenDevices`. Il remplace un bon
                de commande dessiné : la promesse « de la commande à la
                cuisine », montrée telle qu'elle existe. */}
            <div className="w-full max-w-[760px] justify-self-center lg:justify-self-end xl:w-[calc(100%+3rem)] xl:max-w-none">
              <KitchenDevices />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Vidéo */}
      {/* Juste sous la promesse du hero, qu'elle prouve : elle suit une vraie
          commande de la vitrine de démonstration, du menu jusqu'à l'écran de
          cuisine. Elle était d'abord dans la section « Fonctionnalités »,
          quatre écrans plus bas — trop loin pour la plupart des visiteurs,
          qui décident avant d'y arriver. */}
      <section aria-label="Vidéo de présentation" className="container-page pt-16 sm:pt-20">
        <PresentationVideo product="restaurant" />
      </section>

      {/* Colonne unique, sans encadré. La fausse fenêtre de navigateur qui
          occupait la moitié droite (trois pastilles grises et du texte) faisait
          semblant de montrer le produit. L'adresse qu'elle contenait est une
          information réelle : elle rejoint la liste ci-dessous. */}
      <section className="container-page py-20 sm:py-28">
        <SectionIntro
          theme="restaurant"
          eyebrow="Votre site"
          title="Votre restaurant mérite mieux qu’une page de réseau social."
          lead="Vos clients cherchent votre menu, vos horaires et un moyen simple de commander. MagyaPro réunit tout cela sur une adresse qui vous appartient, tenue à jour depuis votre téléphone."
        />
        <BenefitCards
          theme="restaurant"
          items={[
            {
              icon: ICONS.globe,
              title: 'Une adresse à vous',
              detail: `Chaque restaurant reçoit la sienne dès la création, du type chez-fatou.${env.rootDomain.split(':')[0]}. Vous pourrez y associer votre propre nom de domaine si vous en possédez un.`,
            },
            {
              icon: ICONS.wand,
              title: 'Aucune compétence technique',
              detail:
                'Vous remplissez des formulaires, MagyaPro construit le site. Pas de code, pas d’hébergement à gérer.',
            },
            {
              icon: ICONS.refresh,
              title: 'Modifiable à tout moment',
              detail:
                'Un plat épuisé, un prix qui change, un horaire exceptionnel : la modification est visible immédiatement.',
            },
            {
              icon: ICONS.shield,
              title: 'Vos données vous appartiennent',
              detail:
                'Vos clients, vos commandes et votre chiffre d’affaires restent les vôtres, isolés de ceux des autres restaurants.',
            },
          ]}
        />
      </section>

      {/* --------------------------------------------------------- Fonctionnement */}
      {/* Bande sombre à part entière : cette section a sa propre identité
          visuelle plutôt que de se fondre dans le rythme clair/gris des
          sections voisines — elle mérite d'être remarquée en un coup d'œil. */}
      <section id="fonctionnement" className="relative overflow-hidden bg-[#0b1730]">
        <HeroGlow colors={['#3b5bdb', '#ff5e2e']} />
        <div className="container-page relative py-20 sm:py-28">
          <div className="sd-reveal max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#ff9a4d]">
              Fonctionnement
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.025em] text-white sm:text-[2.75rem]">
              En ligne en quatre étapes
            </h2>
            <p className="mt-4 text-white/60 sm:text-lg">
              Guidées de bout en bout, depuis votre téléphone ou votre ordinateur.
            </p>
          </div>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: 1 as const, title: 'Créez votre compte', detail: 'Nom, email, mot de passe. Rien de plus.' },
              { step: 2 as const, title: 'Décrivez votre restaurant', detail: 'Logo, adresse, horaires, réseaux sociaux.' },
              { step: 3 as const, title: 'Composez votre menu', detail: 'Catégories, plats, photos, prix et options.' },
              { step: 4 as const, title: 'Publiez', detail: 'Votre site est en ligne et prêt à recevoir des commandes.' },
            ].map((item) => {
              const imageUrl = howItWorksImageUrl(item.step);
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
                      <span className="absolute bottom-3 left-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[#c93f1a] text-sm font-bold text-white shadow-lg">
                        {item.step}
                      </span>
                    </div>
                  ) : (
                    // Sans illustration, pas de cadre vide : le numéro de
                    // l'étape devient lui-même l'élément visuel de la carte.
                    <p
                      aria-hidden="true"
                      className="px-5 pt-5 font-mono text-4xl font-medium tracking-tight text-[#ff9a4d]"
                    >
                      {String(item.step).padStart(2, '0')}
                    </p>
                  )}
                  <div className="p-5">
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm text-white/55">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------- Fonctionnalités */}
      <section id="fonctionnalites" className="container-page py-20 sm:py-28">
        <SectionIntro
          theme="restaurant"
          eyebrow="Fonctionnalités"
          title="Trois choses qu’une page de réseau social ne fait pas"
        />

        {/* Trois arguments, trois écrans qui les prouvent. Le circuit commande →
            cuisine domine : c'est lui qui porte la promesse du héros et de la
            vidéo, et il est dans tous les plans. La commande à table, qui
            dépend du plan, est dans la liste plus bas, avec son plan. */}
        <Bento
          theme="restaurant"
          items={[
            {
              title: 'De la commande à la cuisine',
              detail:
                'Le client commande depuis votre site, le bon arrive sur l’écran de cuisine, et chaque commande suit son état jusqu’à la remise. Personne ne recopie une commande sur un carnet, personne ne perd un papier.',
              wide: true,
              visual: (
                // L'écran déborde en bas à droite de la tuile : il la remplit
                // au lieu de laisser un vide sous le texte.
                <div className="w-full pl-4 sm:pl-10">
                  <BentoShot
                    src="/marketing/cuisine-ordinateur.webp"
                    width={1632}
                    height={972}
                    sizes={1000}
                    className="-mb-[6%] lg:w-[132%] lg:max-w-none"
                  />
                </div>
              ),
            },
            {
              title: 'Le menu change dans la minute',
              detail:
                'Un plat épuisé se marque en un geste depuis votre téléphone et disparaît aussitôt du site. Vous ne prenez plus de commandes pour un plat que vous ne pouvez pas servir.',
              visual: (
                <div className="w-full pl-7 sm:pl-8">
                  <BentoShot
                    src={howItWorksImageUrl(3)}
                    width={1200}
                    height={620}
                    sizes={420}
                    className="rounded-tl-2xl shadow-[0_-10px_30px_-18px_rgba(0,0,0,0.5)]"
                  />
                </div>
              ),
            },
            {
              title: 'Vos zones de livraison',
              detail:
                'Un tarif par quartier, un minimum de commande, la livraison offerte au-delà d’un montant. Le client voit le coût réel avant de valider, pas au moment où le livreur sonne.',
              visual: <DeliveryZonesVisual />,
            },
          ]}
        />

        <h3 className="sd-reveal mt-24 font-display text-2xl font-extrabold tracking-[-0.02em] text-ink sm:text-3xl">
          Et tout ce qu&apos;un restaurant attend d&apos;un logiciel
        </h3>
        <FeatureCatalogue
          theme="restaurant"
          groups={FEATURE_GROUPS.map((cluster) => ({
            group: cluster.group,
            icon: GROUP_ICONS[cluster.group] ?? ICONS.check,
            items: cluster.items
              .map((item) => ({ ...item, access: availability(item.feature) }))
              .filter((item) => item.access.visible)
              .map((item) => ({ term: item.term, detail: item.detail, label: item.access.label })),
          }))}
        />
      </section>

      {/* ------------------------------------------------------------- Templates */}
      {templates.length > 0 && (
        <section id="templates" className="border-y border-surface-border bg-surface-sunken">
          <div className="container-page py-20 sm:py-28">
            <SectionIntro
              theme="restaurant"
              eyebrow={`${templates.length} vitrines animées`}
              title="Des templates pour chaque style de maison"
              lead="Changez de template quand vous voulez : votre menu, vos photos et vos commandes restent intacts."
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => {
                const previewUrl = templatePreviewUrl(template.key, template.previewImageUrl);
                return (
                <div
                  key={template.id}
                  className="sd-reveal hover-glow group overflow-hidden rounded-3xl border border-surface-border bg-surface-raised shadow-sm transition-all hover:-translate-y-1"
                >
                  <div className="relative h-52 overflow-hidden bg-surface-sunken">
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- aperçu de template, hôte de stockage arbitraire
                      <img
                        {...optimizedImageProps(previewUrl, 384)}
                        loading="lazy"
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <TemplateSketch
                        templateKey={template.key}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-ink">{template.name}</h3>
                    {/* Description tirée du code (`registry.ts`) plutôt que
                        de la base : quand un template change, la page
                        d'accueil le dit au déploiement suivant, sans
                        migration à jouer. */}
                    <p className="mt-1.5 text-sm text-ink-muted">
                      {getTemplate(template.key).description || template.description}
                    </p>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* --------------------------------------------------------- Démonstrations */}
      {demos.length > 0 && (
        <section className="container-page py-20 sm:py-28">
          <SectionIntro
            theme="restaurant"
            eyebrow="Démonstrations"
            title="Voir MagyaPro en situation"
            lead="Ces restaurants sont des exemples créés pour la démonstration. Ils fonctionnent exactement comme le vôtre fonctionnera."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((demo) => (
              <Link
                key={demo.slug}
                href={`/r/${demo.slug}`}
                className="sd-reveal hover-glow group overflow-hidden rounded-3xl border border-surface-border bg-surface-raised transition-all hover:-translate-y-1"
              >
                {/* La couverture du restaurant, comme ses clients la voient en
                    arrivant : on juge un site sur sa photo avant son nom. */}
                <div
                  className="relative h-52 w-full overflow-hidden"
                  style={{ backgroundColor: demo.primaryColor }}
                >
                  {demo.coverUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- couverture de démonstration, hôte de stockage arbitraire
                    <img
                      {...optimizedImageProps(demo.coverUrl, 640)}
                      loading="lazy"
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 left-4 inline-block h-8 w-8 rounded-lg shadow-lg ring-2 ring-white/80"
                    style={{ backgroundColor: demo.primaryColor }}
                  />
                </div>
                <div className="p-6 pt-5">
                  <h3 className="font-semibold text-ink">{demo.name}</h3>
                  {demo.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                      {demo.description}
                    </p>
                  )}
                  <p className="mt-3 flex items-center gap-1 text-sm font-medium text-brand-text">
                    Voir le site
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------------- Tarifs */}
      <section id="tarifs" className="border-y border-surface-border bg-surface-sunken">
        <div className="container-page py-20 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionIntro
              theme="restaurant"
              eyebrow="Tarifs"
              title="Des tarifs lisibles"
              lead="Chaque plan démarre par une période d’essai. Sans engagement."
            />
            <Link
              href="/restaurant/tarifs"
              className="text-sm font-medium text-brand-text underline-offset-4 hover:underline"
            >
              Voir tous les détails →
            </Link>
          </div>

          {promo && (
            <div className="mt-6">
              <PromoBanner
                discountPercent={promo.discountPercent}
                endsAt={promo.endsAt}
                label={promo.label}
              />
            </div>
          )}

          <PlanGrid plans={plans} />
        </div>
      </section>

      {/* ------------------------------------------------------------------- FAQ */}
      <FaqSection
        theme="restaurant"
        lead="Tout ce qu’il faut savoir avant de commencer. Une autre question ? Créez votre compte : l’essai est gratuit, sans carte bancaire."
        items={[
            {
              q: 'Faut-il des connaissances techniques ?',
              a: "Non. Vous remplissez des formulaires depuis votre téléphone ou votre ordinateur, et MagyaPro construit le site. Aucun hébergement ni nom de domaine à acheter pour démarrer.",
            },
            {
              q: 'Combien de temps pour être en ligne ?',
              a: "Le temps de saisir vos informations et vos premiers plats, généralement moins d'une demi-heure. Vous pouvez publier avec quelques plats et compléter le menu ensuite.",
            },
            {
              q: 'Puis-je utiliser mon propre nom de domaine ?',
              a: "Oui, sur les plans qui incluent cette option. Vous ajoutez votre domaine, MagyaPro vous indique l'enregistrement DNS à créer, puis vérifie la configuration.",
            },
            {
              q: 'Comment mes clients paient-ils ?',
              a: "Le paiement à la livraison et le paiement sur place sont disponibles immédiatement. Les paiements mobile money s'ajoutent au fur et à mesure des intégrations ; ils n'apparaissent dans votre tunnel de commande qu'une fois réellement opérationnels.",
            },
            {
              q: 'Puis-je changer de template plus tard ?',
              a: "Oui, autant de fois que vous le souhaitez. Le template ne fait que présenter vos données : votre menu, vos photos, vos commandes et vos clients ne sont jamais affectés.",
            },
            {
              q: 'Mes données sont-elles isolées des autres restaurants ?',
              a: "Oui. Chaque restaurant constitue un espace indépendant. Aucun restaurant ne peut consulter les commandes, les clients ou les statistiques d'un autre.",
            },
          ]}
      />

      {/* -------------------------------------------------------------- CTA final */}
      <FinalCta
        theme="restaurant"
        title="Votre restaurant en ligne dès aujourd’hui."
        lead="Créez votre compte, composez votre menu, publiez. Vous pourrez tout modifier ensuite."
        href="/inscription"
        cta="Commencer gratuitement"
        image={{ src: '/marketing/cuisine-tablette.webp', width: 912, height: 650 }}
        checks={['1 mois gratuit', 'Sans carte bancaire']}
      />
    </>
  );
}
