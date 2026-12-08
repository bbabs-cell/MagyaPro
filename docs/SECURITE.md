# Sécurité — phase 20

Audit conduit sur l'application en marche, avec de vraies sessions : les
contrôles ont été **attaqués**, pas seulement relus. Une lecture de code dit ce
que le code a l'air de faire ; une requête dit ce qu'il fait.

Le socle est solide. Les trois défauts trouvés ne sont pas des trous de
sécurité : ce sont deux fonctionnalités **cassées par un contrôle de sécurité
qui faisait correctement son travail**, et une dépendance morte.

Aucune migration n'a été nécessaire.

---

## Ce qui a été attaqué, et a tenu

### Cloisonnement entre commerces

Session ouverte sur un restaurant, puis huit tentatives d'atteindre les
ressources d'un autre par leur identifiant, en HTTP, avec les cookies de la
session :

| tentative | réponse |
|---|---|
| lire / modifier / supprimer un plat du voisin | 404 |
| renommer une catégorie du voisin | 404 |
| lire / annuler une commande du voisin | 404 |
| atteindre l'administration de la plateforme | 404 |

**Aucune n'a abouti.** Les réponses sont des 404 et non des 403, ce qui est le
bon choix : un 403 confirmerait que la ressource existe.

Les tests unitaires couvraient déjà cette isolation, mais ils appellent les
fonctions métier directement. Cette sonde passe par les **gardes de route**,
qui sont l'autre couche, et la seule qu'un attaquant rencontre.

**Contrôle positif** : la même sonde, lancée sur les ressources du commerce
attaquant lui-même, renvoie des 200. Sans cette calibration, une sonde qui
n'atteint rien du tout afficherait « aucune fuite » et ne prouverait rien.
J'ai d'abord lancé la sonde avec un compte qui portait encore un rôle Super
Admin accordé en phase 18 pour mesurer des écrans : le résultat était flatteur
et sans valeur. Rôle révoqué, sonde relancée.

### Téléversement de fichiers

| fichier envoyé | réponse |
|---|---|
| script PHP nommé `.png` | 400 |
| HTML nommé `.jpg` | 400 |
| SVG — vecteur scriptable | 400 |
| PNG authentique | 201 |

Le type est décidé par la **signature binaire** du contenu, jamais par le nom
ni par le type annoncé. L'extension du fichier stocké est déduite de cette
détection, si bien que nom et contenu ne peuvent pas diverger. Le refus du SVG
est notable : c'est un vecteur classique de script injecté.

### Limitation de débit

Douze tentatives de connexion avec un mauvais mot de passe : **huit 401, puis
429** à partir de la neuvième. Deux compteurs distincts, par adresse IP et par
adresse e-mail — le premier contre le balayage de comptes, le second contre le
bourrage d'un compte depuis plusieurs adresses.

### Le reste, vérifié

| | état |
|---|---|
| mots de passe | scrypt (RFC 7914), sel aléatoire, comparaison à temps constant |
| jetons de session, codes de secours 2FA | hachés en base, jamais en clair |
| cookie de session | `httpOnly`, `secure` en production, `sameSite=lax` |
| en-têtes | CSP, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, HSTS, `Permissions-Policy` |
| `dangerouslySetInnerHTML` | 3 emplois, tous sûrs — celui des données structurées échappe `<` pour empêcher la fermeture de la balise `script` |
| SQL brut | un seul `SELECT 1`, dans la sonde de santé |
| optimiseur d'images Next | fermé — `remotePatterns` vide, toute image distante refusée |
| en-têtes `x-locale` / `x-public-site` (phase 19) | **non falsifiables** : le middleware les écrit sur chaque branche et supprime `x-locale` quand aucune langue valide n'est demandée. Vérifié en les envoyant depuis un client. |

---

## Les trois défauts

### 1. La politique de sécurité bloquait les polices des vitrines

`style-src` n'autorise que le domaine du site. Les vitrines chargeaient leur
police depuis `fonts.googleapis.com` par une balise `<link>` : **le navigateur
refusait la feuille de style**, silencieusement.

Conséquence : un restaurateur choisissait sa police, l'enregistrait, et rien ne
changeait sur son site. C'est exactement le défaut que votre règle interdit —
une commande qui enregistre une valeur et ne change rien.

Deux issues : ouvrir la politique de sécurité à Google, ou héberger les cinq
polices avec le reste de l'application. **La seconde est retenue** : elle ne
relâche aucune règle, et elle évite d'envoyer l'adresse IP de chaque visiteur
d'une vitrine à un tiers. C'est la même décision qu'en phase 17 pour Manrope.

`preload: false` sur les cinq : une vitrine n'en applique qu'une, et le
navigateur ne télécharge que le fichier dont il a besoin.

### 2. …et ce n'était que la première des deux causes

Après correction, la police choisie **ne s'appliquait toujours pas**. Mesurée
dans le navigateur : toujours Manrope.

L'enveloppe de la vitrine redéfinissait bien `--font-sans`, mais
`font-family: var(--font-sans)` est calculé sur `body`, avec la valeur que la
variable a **à ce niveau**. Redéfinir la variable sur un descendant ne change
pas ce calcul : le descendant hérite simplement de la police déjà résolue.

L'enveloppe redemande maintenant la résolution. Vérifié sur les quatre polices
proposées : chacune s'applique réellement.

**Sans mesure dans un navigateur, j'aurais annoncé cette fonctionnalité
réparée alors qu'elle ne l'était qu'à moitié.**

### 3. Les images téléversées répondaient 404

Les fichiers sont écrits sous `public/uploads`. Or **Next.js ne sert de
`public/` que ce qui s'y trouvait au démarrage du serveur** : une photo envoyée
après coup répondait 404 jusqu'au redémarrage suivant.

Le pilote de stockage local est **celui par défaut**. Tout déploiement qui n'a
pas configuré de stockage objet perdait donc l'affichage de toutes ses images —
alors que l'envoi réussissait et que l'URL était enregistrée en base. Toute la
phase 15 (cadrage, briefs, compression) était en aval de ce trou.

Les fichiers passent désormais par une route dédiée, écrite comme une route qui
lit des fichiers depuis une URL doit l'être :

- la clé repasse par **le même contrôle de chemin qu'à l'écriture** ;
- le type de contenu vient d'une **liste fermée**, d'après une extension que le
  serveur a lui-même décidée à partir de la signature binaire ;
- toute extension inconnue est refusée plutôt que servie sans type ;
- la route ne répond pas du tout si le stockage objet est configuré.

Vérifié : l'image répond 200 en `image/png`, et cinq tentatives de sortie du
répertoire — `../`, `..%2f`, chemins imbriqués, extensions étrangères —
répondent toutes 404.

---

## Dépendances

`npm audit --omit=dev` : **11 vulnérabilités (8 élevées) → 8 (5 élevées)**.

**`swagger-ui-react` supprimé.** Dépendance de production **importée nulle
part** — vérifié sur tout le dépôt. Elle tirait à elle seule la chaîne
`js-yaml`. Retirer ce qui ne sert pas est la correction la plus sûre qui soit.

**`nodemailer` porté en 9.1.1**, à l'intérieur de sa version majeure. L'avis
concerne `resolveContent()` sur les pièces jointes ; **ce produit n'en envoie
aucune**, la faille n'était donc pas atteignable. Je n'ai pas tenté le passage
en 10.x : une bibliothèque d'envoi d'e-mails qui se casse en silence
supprimerait les réinitialisations de mot de passe, ce qui est un risque plus
grand que l'avis corrigé. À faire dans un changement séparé, avec un envoi
réel à vérifier.

**Les cinq avis restants ne sont pas atteignables** : `prisma`,
`@prisma/config`, `deepmerge-ts` et `postcss` n'interviennent qu'à la
construction ; `sharp` n'est appelé que par l'optimiseur d'images de Next, dont
j'ai vérifié qu'il refuse toute source distante.

---

## Deux durcissements que je n'ai pas faits seul

**`script-src 'unsafe-inline'`.** C'est la faiblesse réelle de la politique de
sécurité : elle affaiblit la protection contre le script injecté. Next.js
dépend de scripts en ligne pour l'hydratation ; la corriger proprement demande
une valeur à usage unique (`nonce`) posée par le middleware et propagée à
chaque script, ce qui touche tout le rendu. `object-src 'none'` et
`base-uri 'self'` sont déjà verrouillés, ce qui couvre les débordements les
plus graves.

**HSTS sans `includeSubDomains`.** Les vitrines sont servies sur des
sous-domaines, qui ne sont donc pas couverts. L'ajouter serait correct — mais
un navigateur **mémorise cette directive pour un an** : si un seul sous-domaine
n'est pas servi en HTTPS, il devient inaccessible, et l'on ne peut pas revenir
en arrière côté visiteur. C'est une décision d'exploitation, pas un correctif :
je vous la laisse.

---

## Reproductible

`scripts/audit-authz.mjs` et `scripts/audit-upload.mjs` rejouent les deux
sondes. Le premier porte en tête l'avertissement de calibrage : **toujours le
lancer aussi sur ses propres ressources**, faute de quoi « aucune fuite » ne
veut rien dire.

`playwright-core` s'installe sans être enregistré (`--no-save`) :
`package.json` ne gagne aucune dépendance.

**29 fichiers, 317 tests, tous au vert.** `tsc`, `eslint src/ tests/` et le
build de production sans erreur.

---

## Ce que cette phase n'a pas couvert

**Le parcours de paiement chez les fournisseurs.** Les webhooks vérifient leur
signature — c'était déjà audité — mais je n'ai pas rejoué de paiement complet
avec un fournisseur réel.

**Les permissions fines par rôle, en HTTP.** La sonde éprouve le cloisonnement
entre commerces. À l'intérieur d'un même commerce, un employé qui tenterait une
action réservée à l'administrateur n'a pas été testé par requête — seulement
par les tests unitaires de rôles.

**La résistance à la charge.** La limitation de débit fonctionne ; son
comportement sous un afflux distribué n'a pas été éprouvé.

**Le test humain.** Choisissez une police dans Apparence, enregistrez, et
ouvrez votre vitrine : elle doit réellement changer. Puis téléversez une photo
de plat et rechargez la page publique — elle doit s'afficher immédiatement,
sans redémarrage.

---

# Audit complet — octobre 2026

Revue de code de toutes les routes, puis sondes HTTP sur un build de
production avec de vraies sessions. Trois failles corrigées, une mise à jour
de dépendance qui comptait, et des points laissés à votre décision.

## Corrigé

### 1. Élévation de privilèges par la gestion d'équipe — élevé

Côté Boutique, le rôle **Administrateur** détient `employees:manage`. Rien ne
limitait ce qu'il pouvait accorder : il pouvait s'attribuer, sur sa propre
adhésion, `subscription:manage`, `store:delete`, `cash:manage`… ou créer un
compte complice avec ces droits. Même défaut côté Restaurant dès qu'un
propriétaire déléguait `team:manage`.

Désormais, on ne délègue que ce que l'on détient (`permissionsBeyond`,
`storePermissionsBeyond`), et personne ne modifie sa propre adhésion.
Sonde HTTP, connecté en Administrateur :

| tentative | réponse |
|---|---|
| s'accorder `subscription:manage` + `store:delete` | 403 |
| créer un complice avec `subscription:manage` | 403 |
| contrôle positif : créer un caissier sans ajout | 201 |

### 2. Code 2FA devinable avec le mot de passe — moyen

Le compteur d'essais portait sur le **jeton** de connexion en attente. Une
connexion réussie au mot de passe remet les compteurs de connexion à zéro et
émet un nouveau jeton, avec huit nouveaux essais : on pouvait enchaîner et
finir par trouver les six chiffres. Un compteur **par compte**
(`2fa:user:<id>`) survit maintenant au changement de jeton. Un test le
prouve, et il échoue sans le correctif.

### 3. `sharp` / libvips atteignable — élevé (dépendance)

La phase 20 jugeait `sharp` inatteignable parce que l'optimiseur refuse les
images distantes. Il accepte en revanche les **chemins locaux** :
`/_next/image?url=/uploads/…` fait décoder par libvips une image téléversée,
y compris une preuve de paiement envoyée **sans compte**, en AVIF (format
concerné par les avis libheif). `sharp` passe en 0.35.5 ; l'optimiseur a été
vérifié en marche (200, WebP 256×256).

Next.js passe aussi en **15.5.27** (deux avis d'empoisonnement du cache
SSG/ISR en auto-hébergement, ce qui concerne le déploiement Railway).

`npm audit --omit=dev` : 11 → 8.

### 4. Identifiants de mesure d'audience — durcissement

`googleAnalyticsId` et `metaPixelId` n'acceptent plus que lettres, chiffres
et tirets. Ils ne sont pas encore injectés sur les vitrines, mais
`cookie-consent.tsx` interpole ce type de valeur dans un script inline :
une apostrophe y aurait suffi.

### 5. Adresse IP falsifiable (moyen) — corrigé

`clientIp` lisait le premier élément de `X-Forwarded-For`. C'est le client qui
le contrôle quand le proxy ajoute à l'en-tête au lieu de le remplacer. Vérifié
en direct : 10 mauvaises connexions avec un `X-Forwarded-For` différent à chaque
fois donnaient 10 réponses 401 et aucun 429. Tous les compteurs par IP étaient
concernés, ainsi que l'IP du journal d'audit.

L'adresse est désormais lue selon l'hébergeur, avec `CLIENT_IP_SOURCE` :

| Valeur | Lit | Quand |
|---|---|---|
| `vercel` | `x-real-ip` (posé et écrasé par Vercel) | automatique sur Vercel |
| `cloudflare` | `cf-connecting-ip` | derrière Cloudflare |
| `rightmost` | dernier élément de `X-Forwarded-For` | défaut hors Vercel, un seul proxy qui ajoute |
| `leftmost` | premier élément (ancien comportement) | seulement derrière un proxy qui remplace l'en-tête |

Sur la production actuelle (Vercel), aucun réglage n'est à faire : la variable
`VERCEL` suffit à choisir `x-real-ip`. Tests : `tests/client-ip.test.ts`.

### 6. Contrôle d'`Origin` sur les écritures (faible) — corrigé

La protection CSRF reposait sur le seul cookie `SameSite=Lax`. Or les sous-domaines des vitrines sont « même
site » que le domaine racine pour le navigateur. `route()` refuse désormais (403) toute écriture (POST, PUT,
PATCH, DELETE) dont l'en-tête `Origin` ne correspond pas à l'hôte de la requête, `Origin: null` compris. Les
appels sans `Origin` (webhooks, tâches planifiées, appels entre serveurs) ne sont pas concernés. Aucune API
n'est appelée depuis une autre origine. Tests : `tests/origin-check.test.ts`.

### 7. Secret cron et codes TOTP (faibles) — corrigé

- **Secret cron** comparé à temps constant (`timingSafeEqual` sur les
  condensés SHA-256 des deux valeurs) : la longueur et le premier caractère
  différent ne se lisent plus dans le temps de réponse.
- **Code TOTP à usage unique** : la fenêtre du dernier code accepté est
  retenue (table `rate_limit_hits`, clé `totp-step:<compte>:<fenêtre>`, pas
  de migration) et toute fenêtre égale ou antérieure est refusée. Un code
  intercepté n'ouvre plus une seconde connexion.
- **Trouvé en chemin — tolérance d'horloge** : `epochTolerance` est en
  secondes dans otplib 13. La valeur `1` ne tolérait qu'une seconde, pas une
  fenêtre : un code tapé juste après le changement de fenêtre, ou depuis un
  téléphone qui retarde, était refusé. Rétablie à 30 s.

Deux tests le prouvent dans `tests/auth.test.ts` ; ils échouent tous deux
avec l'ancien code.

### 8. Domaines, preuves de paiement, suivi de réservation (faibles) — corrigé

- **Domaine personnalisé revendiqué sans vérification.** Un domaine en attente
  bloquait l'adresse pour tous : revendiquer le domaine d'un autre suffisait à
  l'empêcher de l'ajouter. La valeur TXT attendue est désormais dérivée du
  couple restaurant/domaine (HMAC avec `SESSION_SECRET`) et une revendication
  en attente est reprise par le restaurant qui la demande
  (`lib/domain-claims.ts`). Le vrai propriétaire retrouve la même valeur et son
  enregistrement DNS le vérifie aussitôt ; seul un domaine vérifié reste
  attaché. Le restaurant dépossédé garde une trace au journal.
- **Preuves de paiement publiques.** Elles vont dans un bucket sans accès
  public (`S3_PRIVATE_BUCKET`) et ne sont servies que par
  `/api/fichiers-prives/…`, à l'équipe MagyaPro et aux membres du commerce
  destinataire ; toute autre demande reçoit « introuvable ». Tant que la
  variable n'est pas renseignée, l'envoi continue de fonctionner comme avant.
  Les preuves déjà envoyées restent à leur ancienne adresse.
- **Lien de suivi de réservation.** Il portait l'identifiant (`cuid()` v1,
  horodatage et compteur) et permettait d'annuler sans compte. Il porte
  désormais 32 octets aléatoires dont seule l'empreinte est stockée ; les
  réservations antérieures restent joignables par leur identifiant.

Tests : `tests/private-data.test.ts`.

### 9. Lien de suivi de commande (faible) — corrigé

Même schéma que l'ancien suivi de réservation : le lien portait l'identifiant
de la commande (`cuid()` v1) et montrait le code de remise et la position du
livreur, permettait d'envoyer une preuve de paiement et de laisser un avis. Il
porte désormais 32 octets aléatoires dont seule l'empreinte est stockée
(`lib/orders/access.ts`). Toute nouvelle commande en reçoit une — celles
saisies au comptoir aussi, sans lien remis à personne. Les commandes
antérieures restent joignables par leur identifiant : leurs liens circulent
déjà par WhatsApp et SMS. Tests : `tests/private-data.test.ts`.

## À décider — non corrigé

**Dépendances restantes :** `nodemailer` (corrigé seulement en 10.x, majeure
à tester avec un envoi réel), `postcss` interne à Next et `deepmerge-ts`
(build seulement), `uuid` via `exceljs` (fonctions v3/v5/v6 avec tampon,
non utilisées).

## Vérifié, et qui tient

Toutes les routes non publiques passent par un garde ; le commerce vient
toujours de la session. Les prix sont recalculés côté serveur, et produits,
zones et codes promo filtrés par restaurant. Webhook Wave : HMAC à temps
constant et horodatage à ±5 min. Téléversements : type lu dans la signature
binaire. La visite de démonstration ne peut pas encaisser. Les URL saisies
sont limitées à http/https. Jetons de session et de réinitialisation hachés,
sessions révoquées au changement de mot de passe.

**35 fichiers, 382 tests, tous au vert** ; `tsc`, `eslint` et le build de
production sans erreur. `npm run typecheck:tests` échouait déjà avant cet
audit (`units.test.ts`, `opening-hours.test.ts`), sans lien avec ces
changements.

# Audit complet — décembre 2026

Revue de toutes les routes d'API (167), de la base Supabase, de la
production et des dépendances.

## Corrigé

### 1. Base de données ouverte sur internet par l'API Supabase — critique

Supabase expose le schéma `public` par une API REST, utilisable avec sa clé
« publique », conçue pour être distribuée. 35 tables créées par les
migrations n'avaient pas de RLS, et les rôles `anon` et `authenticated`
avaient tous les droits dessus : `users` (e-mails, empreintes de mots de
passe), `sessions`, `orders`, `customers`, `payments`, `subscriptions`…
étaient lisibles **et modifiables** sans passer par l'application. Vérifié par
un simple comptage (aucune donnée lue) : `users` 24 lignes, `orders` 127.

Corrigé en production le 2026-12-07 : RLS activée sur toutes les tables, droits
retirés aux deux rôles, y compris pour les tables à venir. Vérifié ensuite :
l'API répond 401 sur toutes les tables testées, le site fonctionne.
L'application n'est pas concernée : elle se connecte en propriétaire des
tables, qui contourne la RLS. Migration
`20261208120000_fermer_api_publique_supabase` : la correction ne dépend plus
d'une manipulation faite à la main.

À vérifier par le propriétaire : les journaux de l'API de Supabase, pour savoir
si quelqu'un a lu ces tables avant la correction.

### 2. Next.js 15.5.27 — critique (dépendance)

Exécution de code à distance par l'optimiseur d'images, et dénis de service.
Passé en 15.5.29. Reste un avertissement PostCSS embarqué dans Next : il porte
sur la compilation de feuilles de style fournies par un attaquant, ce que
l'application ne fait jamais.

### 3. Fiches liées d'une autre boutique — moyen

La catégorie, la marque, le fournisseur d'un produit et la catégorie parente
n'étaient pas vérifiés : un produit pouvait être rangé dans la catégorie d'une
autre boutique, dont le nom s'affichait ensuite. `assertStoreLinks` les refuse
désormais (404). Test : `tests/boutique-store-links.test.ts`.

### 4. Statistiques publiques et aperçu des prix sans limite — moyen

`/api/public/analytics` acceptait autant de requêtes qu'on voulait : on pouvait
gonfler les statistiques d'un restaurant ou remplir la base.
`/api/public/devis` permettait d'essayer des codes promo en masse. Les deux
sont limités par IP ; l'aperçu avec code promo a sa propre limite
(`promoPreview`, 30 par 10 minutes).

### 5. Preuves de paiement visibles de toute l'équipe — faible

Tout membre d'un commerce, livreur et cuisinier compris, pouvait ouvrir les
captures de paiement des clients. Il faut maintenant la permission de l'écran
qui les affiche : `payments:view` pour les preuves de commande,
`subscription:view` pour les reçus d'abonnement.

### 6. Taille des requêtes et import Excel — faible

`readJson` lisait un corps de taille quelconque : il est maintenant borné à
512 Ko. L'import Excel (archive compressée) est limité à 5 Mo et 5 000 lignes,
pour qu'un fichier piégé ne se décompresse pas en plusieurs gigaoctets.

## Constaté hors du code — à faire par le propriétaire

- **Vitrines hors service.** `<slug>.magyapro.com`, l'adresse donnée à chaque
  restaurant, répond 522 (Cloudflare n'atteint aucun serveur). Le domaine
  générique `*.magyapro.com` n'est pas déclaré sur le projet Vercel, et
  l'enregistrement DNS générique passe par Cloudflare vers une origine qui ne
  répond pas. `www.magyapro.com/r/<slug>` fonctionne.
- **`*.boutique.magyapro.com`** : déclaré sur Vercel, mais sans certificat
  (connexion coupée). Sans conséquence tant que les boutiques n'ont pas de
  site public.

## Dépendances restantes

`exceljs` (unzipper, uuid, archiver) : la faille « Zip Slip » concerne
l'extraction sur disque, l'application lit en mémoire. `nodemailer` : faille
entre plusieurs transports SMTP, l'application n'en a qu'un. `zod` 3 :
épuisement mémoire sur de très grandes collections, borné par la taille des
requêtes. `prisma` : outil de développement. Mises à jour majeures à prévoir,
aucune urgence.

## Vérifié, et qui tient

Les 167 routes passent par `route()` (contrôle d'`Origin`) et une garde. Le
changement de commerce actif vérifie l'appartenance. Les mises à jour suivent
toutes une lecture filtrée par commerce. Liens de suivi à clé aléatoire.
Connexion, réinitialisation et 2FA limitées, jetons hachés, sessions révoquées
au changement de mot de passe. Webhook Wave signé, horodaté, comparé à temps
constant. Cron protégé par secret. Fichiers envoyés reconnus par leurs octets,
SVG refusé. Aucun script injectable (identifiants de mesure filtrés, JSON-LD
échappé, liens limités à `http(s)`). Cookie de session limité à l'hôte
principal. En-têtes de production : CSP à nonce, HSTS, `nosniff`,
`X-Frame-Options`.

## Non couvert cette fois

La sonde HTTP entre deux commerces (`scripts/audit-authz.mjs`) n'a pas été
relancée : les gardes ont été relues route par route.
