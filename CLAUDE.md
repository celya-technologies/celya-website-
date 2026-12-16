# celya.be — notes de travail

Site statique trilingue (FR racine, `/nl/`, `/en/`) déployé sur Vercel.
Secrétariat téléphonique belge avec agent vocal — **appels entrants uniquement**.

## Règle bloquante : le vocabulaire belge

**Toute page FR ou NL écrite ou modifiée se relit contre
[`docs/vocabulaire-be.md`](docs/vocabulaire-be.md) avant commit.** Ce fichier
décide si une page se positionne en Belgique : « expert-comptable » ou
« fysiotherapeut » ratent la requête quelle que soit la qualité du texte.

Le hook `.claude/hooks/verif-seo.js` en attrape une partie automatiquement,
mais il ne couvre pas tout le tableau — la relecture reste obligatoire.

## Ce que le site ne dit jamais

- **les seuls montants publics sont les trois formules — grille du 14 novembre
  2026, décision de Bora** : **49, 99 et 199 € hors TVA par mois, pour 100,
  300 et 750 minutes**, décomptées à la seconde. Elle remplace 75 / 150 / 300 €
  et 250 / 750 / 1 750 minutes partout, sans exception. Les montants, quotas,
  minutes et règles de l'offre (mise en service = une mensualité, dépassement =
  passage à la formule du dessus, au-delà de 750 minutes sur devis, messages
  WhatsApp facturés par Meta sur le compte du client — environ 2 € par mois)
  **ne vivent que dans le fichier de données
  central de l'offre** (`data/offre.json`, lot « refonte premium ») : aucun
  gabarit, aucune page source ne les écrit en dur. Aucun autre montant, aucune
  fourchette, rien d'inventé ailleurs. Vérifiable :
  `grep -rE "75 €|250 minutes|1 750"` sur les pages ne renvoie rien.
- **l'essai gratuit : 14 jours, dans l'application — décision de Bora du
  19 novembre 2026** (elle remplace « plus aucun essai gratuit » du
  16/11/2026). L'essai dure 14 jours, la carte est demandée à l'inscription,
  rien n'est débité avant la fin de l'essai ; il se prend sur
  `https://app.celya.be/inscription` (« Essai gratuit », NL « Gratis
  proberen », EN « Free trial »), la connexion sur `https://app.celya.be/login`
  (« Se connecter », « Aanmelden », « Log in »). Les deux adresses ne
  s'écrivent qu'une fois, `APP_SIGNUP` et `APP_LOGIN` dans
  `_src/components/shell.mjs` ; les pages NL et EN y ajoutent `?lang=nl` /
  `?lang=en` (l'application est en français et en anglais). La durée et la
  règle vivent dans `data/offre.json` (`regles.essai_jours`, `regles.essai`,
  jeton `{{offre.essai}}`), jamais en dur. **Les pages d'atterrissage restent
  à la seule démo** (aucun lien vers l'application) et « Demander une démo »
  reste partout sur le site. **Plus jamais l'ancien essai de 30 jours** : ni
  « 30 jours d'essai », ni « 30 jours gratuits », ni « 30-day trial ».
  Vérifiable : `node tests/offre.mjs` et `node tests/acces-app.mjs`.
- aucun concurrent nommé
- Celya ne remplace jamais une secrétaire
- l'agent n'évalue jamais un symptôme médical
- **jamais** d'emailing, d'appels sortants, ni de message publicitaire
- **en service depuis le 14 novembre 2026 (décision de Bora), et donc
  annonçable** : le résumé de chaque appel sur WhatsApp au patron ; les
  confirmations et rappels clients sur WhatsApp, avec boutons (Confirmer ·
  Déplacer · Annuler) ; les consignes du patron à Janet par WhatsApp ; Google
  Agenda relié ; l'agenda Celya intégré ; le SMS **de secours seulement** (le
  client sans WhatsApp). Les seuls messages envoyés aux clients du patron sont
  liés à leur appel : confirmation, rappel, modification. **Outlook n'est pas
  relié** et ne s'annonce pas. Les maquettes de téléphone restent aux couleurs
  Celya : on ne reproduit pas l'interface de WhatsApp ni celle de Google.
  (Remplacé le 02/12/2026, décision de Bora : l'iPhone de l'accueil et son
  écran WhatsApp servent sur toutes les pages ; Google Agenda ne s'imite
  toujours pas. Voir le lot « prêt pour les pubs Meta et Google ».)
- aucune revendication multilingue au-delà de FR + NL **en promesse de service**
- **aucun chiffre sans sa source et sa date**
- **aucun tiret long « — » (U+2014), nulle part sur le site : décision de Bora
  du 19 novembre 2026** (il donne au texte un air écrit par une IA). Les titres
  finissent par « | Celya » (`<title>`, `og:title`, `twitter:title`, `name` du
  JSON-LD) ; dans le texte, une virgule, un deux-points, un point ou des
  parenthèses, selon ce qui se lit le mieux ; dans un libellé d'interface, « · »,
  un deux-points ou deux éléments. Le tiret demi-cadratin « – » des plages
  (10–15, 9h–18h) reste, et marque aussi une case vide (tableau des prix,
  calculateurs). Le nom de l'agenda créé chez le client s'écrit « Celya –
  Réservations ». `node tests/tiret-long.mjs` échoue sur tout tiret long
  (caractère, `&mdash;`, `&#8212;`, `\u2014` dans un script) dans les fichiers
  servis et dans `_src/` et `data/` ; seuls les outils d'extraction de
  `_src/tools/` gardent la forme échappée `\u2014` dans leurs chaînes.
  Seconde exception datée au bloc consentement : le commentaire du Consent Mode
  par défaut du `<head>` devient « Consent Mode v2 : tout est refusé… » (un
  caractère d'un commentaire ; le code reste identique à l'octet,
  `tests/consentement.mjs` le vérifie).

## L'entité : Celya Technologies SRL, et la TVA qui n'est pas encore là

Depuis le **04/09/2026**, l'éditeur du site est **Celya Technologies SRL**,
BCE **1042.115.837**, Avenue de Broqueville 136/1, 1200 Woluwe-Saint-Lambert,
administrateur Osman Bora Doğrul. L'ancienne société et son numéro ont quitté
le dépôt le 06/09/2026, et ne doivent jamais y revenir : un `grep -ri` sur
l'ancienne dénomination comme sur son numéro doit renvoyer **zéro**. Le siège,
lui, n'a pas bougé.

**La TVA n'est pas activée.** Le numéro se publie donc en une seule forme,
`BE 1042.115.837 (en cours d'activation)` (NL : `(activering loopt)`, EN :
`(activation in progress)`), et **jamais seul** (entre parenthèses depuis le
19/11/2026 : plus de tiret long sur le site). Le pied de page, lui, porte le
numéro d'entreprise sous son libellé de numéro d'entreprise : `BCE/KBO
1042.115.837`.

Dans le JSON-LD, `Organization` et `LocalBusiness` portent `legalName` et un
`identifier` `PropertyValue` / `BCE` / `1042.115.837` — **et aucun `vatID`** :
`grep -ro vatID` doit renvoyer zéro. Le `founder` de l'`Organization` est Bora
Doğrul.

**Temps 2, le jour où VIES répond `valide` pour BE1042115837** — vérifier
d'abord sur <https://ec.europa.eu/taxation_customs/vies>, puis, seulement
ensuite : remplacer la mention « en cours d'activation » par `BE 1042.115.837`
dans les trois langues, et remettre `"vatID": "BE1042115837"` dans les deux
nœuds JSON-LD des 281 pages.

## Les langues : on les nomme, on ne les compte pas

« Plus de N langues / talen / languages » reste **interdit partout** : un total
ne se vérifie pas. Le hook le bloque et continuera de le bloquer.

Ce qui est autorisé, c'est de **nommer** les langues, à une condition : chacune
doit figurer dans la documentation publique du moteur vocal. Source relevée le
31 août 2026 sur <https://elevenlabs.io/docs/overview/models> — Eleven Flash
v2.5, le modèle basse latence des agents, y liste nommément 32 langues.

**Depuis le 11 septembre 2026, le site ne nomme plus que ce qui tourne.** La
section « Bonjour » des trois accueils (grand mot tournant, légende, nuage des
quatorze langues du moteur) a été réduite, à la demande de Bora, à une question
de FAQ dans les trois langues, dont la réponse est la seule formulation
autorisée : « Chez nos clients belges, Janet répond en français et en
néerlandais, et bascule d'une langue à l'autre en cours d'appel. Une autre
langue ? Parlons-en. » (NL : « Bij onze Belgische klanten antwoordt Janet in
het Frans en het Nederlands, en schakelt ze tijdens het gesprek van de ene taal
naar de andere. Een andere taal? Laten we erover praten. » — EN : « French and
Dutch. She switches from one to the other during the call. Another language?
Let's talk. »). Elle figure aussi dans le `FAQPage` du JSON-LD des trois
accueils. Si le nuage revient un jour, il revient avec sa légende en deux
parties (ce que le moteur gère / ce qui tourne aujourd'hui).

**L'allemand** ne doit apparaître dans **aucune page** comme une promesse de
service. Le hook bloque le motif `Deutsch | Duits*` partout ; l'exception qu'il
lève pour un bloc `<div class="langcloud">` des trois accueils ne s'applique
plus à rien depuis que le nuage a disparu (`grep -rl Deutsch` doit renvoyer
zéro), mais reste en place pour le jour où il reviendrait.

**Inchangé par le lot du 14 novembre 2026.** Les maquettes de ce lot disent
« dans la langue de votre client » (ligne de formule, FAQ) et « Français,
néerlandais et anglais » (grille de l'accueil) : ni l'une ni l'autre ne se
publie. Partout où la maquette les porte, c'est la formulation autorisée
ci-dessus, ou sa forme courte « en français et en néerlandais » (NL « in het
Frans en het Nederlands », EN « in French and Dutch »), qui s'écrit.

**Formulation autorisée pour l'agenda — remplacée le 14 novembre 2026
(décision de Bora).** L'ancienne (« Vous gardez votre logiciel… une connexion
directe peut être étudiée ») ne s'écrit plus. FR : « Votre Google Agenda,
relié : Janet lit vos disponibilités et y écrit les rendez-vous. Pas d'agenda ?
Prenez celui de Celya, intégré et pensé pour votre métier. » NL : « Uw Google
Agenda, gekoppeld: Janet leest uw beschikbaarheid en zet de afspraken erin.
Geen agenda? Neem dat van Celya, ingebouwd en afgestemd op uw vak. » EN :
« Your Google Calendar, connected: Janet reads your availability and writes
the bookings into it. No calendar? Use Celya's, built in and designed for your
trade. » Nombre d'agendas : Essentiel 1, Pro jusqu'à 3, Premier répondant
illimités — ces quotas vivent dans `data/offre.json`. **Outlook : pas relié** ;
s'il faut répondre à la question, c'est « pas aujourd'hui ».

## Les chiffres publiés

Ils viennent du journal d'appels de Celya, **appels entrants seuls** : les
tables de production contiennent la prospection sortante, qui a déjà contaminé
deux publications. Tout chiffre se recompte en base avant d'être écrit.

Relevé au 28 août 2026 : 140 appels reçus · 118 classés par motif · **67 messages
pris** · 90 rendez-vous dont 66 posés par l'agent · 0 enregistrement audio ·
37 tables sur 37 en RLS · médiane 1 min 14, moyenne 1 min 25 · 10 paires qui se
chevauchent, jusqu'à 3 conversations simultanées.

### « Messages pris » : la définition, et la requête qui la produit

C'était la troisième valeur publiée pour cette mesure — 138, puis 71 — et
aucune définition écrite ne la fixait. Elle est fixée ici. **Un « message
pris » est un appel entrant, abouti, pour lequel l'agent a produit une fiche
d'appel, et qui n'a pas débouché sur un rendez-vous.** Un rendez-vous n'est pas
un message : il est compté ailleurs, dans les 90 réservations.

```sql
-- Projet Supabase celya-sales-agent (piufpzeicmvgtieybgra)
select count(*) as messages_pris
from public.calls
where direction   = 'inbound'                              -- appels ENTRANTS seuls
  and status      = 'completed'                            -- l'appel a abouti
  and structured_notes ? 'card'                            -- une fiche d'appel existe
  and coalesce(disposition,'') <> 'rdv_planifie'           -- le RDV n'est pas un message
  and created_at  < timestamptz '2026-08-29 00:00:00+00';  -- arrêté à la fin du 28 août 2026
-- => 67
```

**Ce qu'on exclut, et pourquoi.** Les 107 lignes `direction = 'outbound'` :
c'est la prospection sortante, elle a déjà contaminé deux publications. Les
appels sans fiche (`structured_notes` sans clé `card`) : sans fiche, aucun
message n'a été transmis. Les `disposition = 'rdv_planifie'` : ce sont des
rendez-vous. Aucun statut d'échec ni brouillon ne subsiste — sur cette table,
`status` vaut `completed` sur la totalité des entrants.

**La borne est vérifiée, pas supposée.** Arrêtée à la fin du 28 août 2026, la
même table rend 140 appels reçus et 118 classés par motif : exactement les deux
autres chiffres du relevé. La date du relevé est donc la bonne, et c'était la
valeur qui était fausse. Au même instant la requête donne 67, pas 71 — 71 est
ce qu'elle rend deux jours plus tard, le 30 août : le chiffre avait été compté
un autre jour que le reste du relevé.

**Pour rejouer.** Changer la borne, et changer les trois chiffres ensemble :
ils sont publiés dans la même phrase sur 81 pages et ne se déplacent pas
séparément.

## Design

Aucun fichier CSS modifié, aucune règle, aucune variable, aucune couleur.
Aucun composant visuel nouveau. `bento.js` n'est jamais touché. Compléter une
série existante en suivant exactement le motif en place n'est pas une
modification du système.

**Exception datée — lot « refonte premium » du 14 novembre 2026, validé par
Bora.** Référence visuelle : les maquettes de `docs/maquettes-14-11/` (1440 px,
captures dans `apercus/`), et le brief `PROMPT-refonte-premium.md` du même
dossier. Ce lot remplace le thème sombre par un **thème clair** : nouveaux
tokens dans **un seul fichier CSS** (orange `#FF6A3D`, orange brûlé `#E5522A`,
encre `#151515`, blanc cassé `#FFF7F0`, fond `#FAF1E4`, beige de bloc
`#F4E4CE`, gris `#6B635B` / `#4A4540`, filet `#E8D9C3` ; Newsreader pour les
titres, Figtree pour le texte, JetBrains Mono pour les étiquettes, polices
auto-hébergées ; `theme-color` et `color-scheme` en clair), et **nouveaux
composants**, chacun écrit une fois et appelé partout : en-tête flottant, héros
ruban, badges de certification, emplacement vidéo 16:9, cartes « Ce que Janet
fait pour vous » (texte complet replié dans un `<details>`, jamais supprimé),
cases RDV pris / À rappeler / Urgent, branchement en trois colonnes, « Votre
agenda, ou le nôtre », consignes par WhatsApp, confirmations clients, cartes de
prix, FAQ, CTA final, pied de page. Aucun emoji, aucune icône gadget.

Ce qui ne se négocie pas pendant ce lot :

- **les règles du budget de rendu (section suivante) restent en vigueur** et
  s'appliquent aux nouveaux composants : animations du ruban et du C en CSS
  seul, `transform` / `opacity`, en pause sous `prefers-reduced-motion` et hors
  écran, aucun JS qui tourne en boucle ;
- **le consentement et le chargement de GTM ne bougent pas d'une ligne** ;
- **rien ne dépasse de son cadre**, sur téléphone comme sur ordinateur
  (balayage à 360, 390, 768 et 1440 px, trois langues) ;
- URL, `title`, description, H1, liste et ordre des H2, FAQ visibles,
  `canonical`, `hreflang` et `@graph` ne bougent pas, sauf les corrections de texte devenu faux listées
  par le brief.

**Après ce lot, la règle « aucun composant visuel nouveau » reprend**, avec le
nouveau système comme référence.

**Retour de Bora du 15 novembre 2026 sur la prévisualisation de la PR #32
(même lot, même PR).** Brief : `docs/maquettes-14-11/PROMPT-retour-15-11.md`.

- **Nouveau héros des trois accueils : une vidéo plein écran en fond**, derrière
  la nav et le texte. Fichiers dans `assets/hero/` (boucles de 9 s, sans son) :
  `hero-ordinateur-720.mp4` (1280 × 720) et `hero-ordinateur-poster.webp`,
  `hero-mobile-720.mp4` (720 × 1280) et `hero-mobile-poster.webp`. La source est
  choisie une fois au chargement, par `celya.js` : la version mobile sous 720 px
  de large, la version ordinateur au-dessus. Le poster suit la même règle.
  Sous `prefers-reduced-motion`, seul le poster s'affiche, sans lecture. Hors
  écran, la vidéo est en pause (`.anim-off`), et elle reprend au retour.
  **Pour passer en 1080p, il suffit de déposer `hero-ordinateur-1080.mp4`**
  (ou `hero-mobile-1080.mp4`) dans `assets/hero/` et de relancer
  `node _src/build.mjs` : le générateur prend la version `-1080` si elle
  existe, la `-720` sinon. Aucun code à toucher.
  Ce héros remplace l'ancien héros, le ruban d'appel de l'accueil et le bloc
  vidéo « Voir Celya en 37 secondes ». Les fichiers de `assets/video/` restent
  dans le dépôt.
- **Exception d'opacité au défilement, décidée par Bora le 15 novembre 2026.**
  Elle déroge à la règle « aucune opacité animée au-dessus de la ligne de
  flottaison » du lot du 11 septembre, et elle ne couvre que ceci : sur les
  60 premiers pour cent de la hauteur du héros des accueils, la vidéo grossit
  (scale 1 → 1,06) et se dissout dans le crème (opacity 1 → 0), le texte
  remonte de quelques pixels et s'efface, et le C animé de l'étiquette grandit
  jusqu'à environ 72 px pour se poser en tête de la section suivante. Au retour
  vers le haut, tout se rejoue à l'envers. Contraintes : transform et opacity
  seulement, piloté par l'écouteur `onScroll` unique de `celya.js` à partir de
  mesures en cache (`drect()` / `vrect()`, aucune mesure de mise en page dans
  la boucle), aucun `filter`, `backdrop-filter` ni `will-change` ajouté, et
  aucun effet sous `prefers-reduced-motion`. **Rien d'autre sur le site ne
  bénéficie de cette exception.**
- **Plus de petites écritures dans les héros**, que Bora trouve « trop IA ».
  Aucune accroche au-dessus du H1, aucune sous-ligne sous les boutons, aucune
  pastille de preuve, aucune « offre fondateurs » dans un héros. Un héros
  contient le H1, une phrase et les deux boutons, rien de plus. Les badges Meta
  Tech Provider et Vérifiée par Google passent juste sous le héros, en tête de
  la section suivante. Les accroches de section (au-dessus des H2) restent
  pour l'instant : la liste est dans la PR #32, et c'est Bora qui tranche.
- **Tailles minimales** : 12 px pour un libellé en capitales, 14 px pour toute
  phrase, partout, illustrations comprises. Vérifié par `tests/tailles.mjs`.
- **WhatsApp et Google Agenda** : aucune imitation de leurs interfaces. Les
  téléphones sont des cadres sobres aux couleurs Celya, qui attendent de vraies
  captures (`assets/captures/whatsapp-confirmation.webp`,
  `whatsapp-consignes.webp`, `google-agenda.webp`). Tant qu'un fichier manque,
  l'illustration reste, avec la mention « Exemple ». Dès qu'il est déposé,
  relancer `node _src/build.mjs` suffit. (Remplacé le 02/12/2026 : l'iPhone
  et l'écran WhatsApp de l'accueil partout, plus de mention « Exemple » ; une
  vraie capture déposée prend la place de l'écran dessiné, dans l'iPhone.)
- **Une image ne paraît jamais deux fois sur une même page.** Si un métier
  manque d'images, rien n'est inventé : la carte reste sans visuel, et la liste
  de ce qu'il faut générer est dans la PR.
- Le bloc « Combien vous coûtent les appels manqués ? » a quitté l'accueil.
  `calculateur-appels-manques.html` reste en ligne, telle quelle.

**Lot du 16 novembre 2026 (même PR #32) : tout le site est sur le nouveau
gabarit.** Les 301 pages servies sortent de `node _src/build.mjs` (gabarits
article, billet, blog, contact, légal, métier, prix, accueil, démo, merci,
atterrissage). Aucune page ne charge plus `bento.css`, `bento.js` ni
`fonts.css` : ces fichiers restent dans le dépôt mais sortent du déploiement
(`.vercelignore`), comme `apercu.html` et `apercu-visuel.html`.
`tests/migration.mjs` échoue dès qu'une page servie n'a pas `header.hdr` et
`celya.css`, ou cite encore l'ancien thème.

- **La marque.** Favicon : `celya-favicon.svg` — depuis le 16/11/2026 (après
  fusion de la PR #32), c'est le favicon validé avec le logo le 14/11/2026 :
  le C en traits de voix allégé (12 traits épais), blanc cassé sur carré
  orange `#FF6A3D`. Source : `Bureau/Celya/marque/logo/favicon/` sur le Mac de
  Bora ; ne pas le redessiner. `favicon-48.png`, `favicon-96.png`,
  `favicon-192.png`, `favicon-512.png`, `apple-touch-icon.png` (180),
  `favicon.ico` (16/32/48), `site.webmanifest`. Logo du `@graph`
  (`Organization` et `LocalBusiness`) : `celya-logo-512.png`. Images de
  partage (`og:image`, `twitter:image`, `"image"` du JSON-LD) :
  `assets/partage/partage-fr.png`, `-nl.png`, `-en.png` (1200 × 630, fond
  crème, logo, H1 de l'accueil) ; les articles du blog gardent leur image.
  `og-image.png` et `favicon.svg` n'existent plus : 301 dans `vercel.json`.
  Aucune couleur de l'ancien logo (`22D3EE`, `4F7BFF`, `A855F7`) dans ce qui
  est servi.
- **La vidéo `celya-intro` est retirée du site le 16 novembre 2026** (décision
  de Bora : elle finit sur l'ancien C néon ; une nouvelle vidéo est prévue).
  Plus de `VideoObject` dans le `@graph` des accueils, plus aucun lien ni
  vignette ; les fichiers restent dans `assets/video/`, exclu du déploiement
  (`.vercelignore`). `grep -ri celya-intro` sur le HTML servi rend zéro. La
  nouvelle vidéo reviendra avec son `VideoObject`.
- **Retour de Bora du 16 novembre 2026** : le délai de mise en ligne s'écrit
  « 48 heures » (NL « 48 uur », EN « 48 hours ») partout, jamais « quelques
  jours » ; plus d'« audit gratuit » (contact : « Demander une démo ») ; les
  badges Meta Tech Provider / Vérifiée par Google ne s'affichent en tête que
  sur les accueils, les prix, la démo, le contact et les pages métiers — pas
  sur les articles ni sur le blog ; la politique de confidentialité décrit les
  champs du formulaire (métier, moment de rappel, accord de recontact,
  provenance) ; les exemples de rendez-vous tombent le jeudi 19 novembre
  (remplacé le 02/12/2026 : ils tombent « demain », voir le lot « prêt pour
  les pubs Meta et Google »).
- **Les textes.** Une migration ne réécrit pas : `tests/texte-conserve.mjs`
  vérifie que chaque paragraphe de l'ancienne page se retrouve dans la
  nouvelle. Les seuls écarts sont les textes devenus faux, appliqués par
  `_src/tools/corrections_16_11.py` (visible et FAQPage ensemble) et listés
  page par page dans `tests/corrections-autorisees.json`.
  `conditions.html` et `nl/voorwaarden.html` gardent leur texte : leur
  formulation sur les messages aux clients attend l'accord de Bora.
- **Les outils des pages** (modèles à copier, check-lists, grilles,
  calculateurs) gardent leur script d'origine au caractère près
  (`_src/tools/scripts_page.py`) ; `tests/outils.mjs` vérifie qu'ils répondent.
- **Contact** : même envoi qu'avant (web-lead, source « website form »,
  honeypot, nom + téléphone ou e-mail), plus le métier et l'attribution.
- **Pages d'atterrissage** : `lp/ne-plus-rater-d-appels.html`,
  `lp/garages.html`, `nl/lp/geen-oproepen-meer-missen.html`,
  `nl/lp/garages.html` — noindex, hors sitemap ; même menu que l'accueil depuis le 16/12/2026 (décision de Bora), bouton d'appel à droite, aucun lien vers l'application.

**Lot « conversion Google Ads » du 16 novembre 2026 (décisions de Bora).**
Brief : `docs/maquettes-16-11/PROMPT-conversion-16-11.md`, aperçu validé
`docs/maquettes-16-11/apercu-lp-garages.html` (hors déploiement).

- **Exception datée à la règle « un héros contient le H1, une phrase et les
  deux boutons, rien de plus » : sur les quatre pages d'atterrissage
  seulement** (`lp/garages.html`, `lp/ne-plus-rater-d-appels.html`,
  `nl/lp/garages.html`, `nl/lp/geen-oproepen-meer-missen.html`), le
  formulaire de démo est dans le héros, posé en transparence sur la vidéo de
  l'accueil (même `heroMedia()`, même choix de source par `celya.js`, même
  pause hors écran, poster seul sous `prefers-reduced-motion`). Le texte passe
  sur la vidéo lui aussi, sous un voile crème léger. **Aucune autre page n'en
  bénéficie.** Pas de `backdrop-filter`, pas de `filter`, pas d'ombre : la
  transparence est un voile, jamais un flou. Les pages d'atterrissage n'ont
  **pas** l'effet au défilement des accueils (`data-hv="lp"`) : l'exception
  d'opacité du 15/11 reste aux seuls accueils (le 23/11/2026, l'effet au
  défilement s'étend à la **scène** de ces pages, pas à leur héros). Depuis le
  23/11/2026, le héros porte le H1, la pastille de l'appel et les deux
  boutons, et le formulaire n'est dans le héros qu'au-dessus de 860 px. Contraste mesuré par
  `tests/heros.mjs` (H1, phrase, libellés du formulaire ≥ 4,5 sur le pixel le
  plus clair de la vidéo, à 360, 390, 768 et 1440 px) ; pour tenir 4,5 sur
  la partie orange du H1 à 360 × 640, le voile mobile de l'aperçu est renforcé
  sur ses 260 premiers pixels seulement (.74 → .62 au lieu de .55 → .40).
  Sur ordinateur, le bandeau cookies de ces pages prend sa forme de barre basse
  (celle qu'il a déjà sous 720 px) : en carte au coin bas droit, il recouvrait
  le bouton du formulaire — position seule, le consentement ne bouge pas. La barre mobile
  (« Appeler Janet » / « Être rappelé », vers `#lp`) est sur ces pages ; le
  bouton des prix **et celui de l'appel final** renvoient au formulaire de la
  page (`#lp`), plus à `demo.html` (décision de Bora du 16/11/2026, retour sur
  la PR #34). **Une action, un seul nom** (décision du 17/11/2026) : sur ces
  pages, tout bouton qui mène au formulaire dit « Être rappelé pour une démo »
  (NL « Bel mij terug voor een demo »), le libellé du bouton du formulaire ;
  plus aucun « Demander une démo » ; la barre mobile garde sa forme courte,
  « Être rappelé » / « Bel mij terug ». Le reste du site ne change pas. **Le bandeau en barre basse sur ordinateur reste propre aux
  pages d'atterrissage** : il ne s'étend pas au reste du site (même décision).
  Le `mailto:sales@celya.be` du pied de page reste : « aucune adresse e-mail
  dans le HTML ou le JS » vise le formulaire, qui n'en porte aucune.
- **La scène « Un appel, de bout en bout »** (`scene()` dans
  `_src/components/blocks.mjs`, écrite une fois) : un téléphone aux couleurs
  Celya, mention « Exemple », cinq étapes sur une boucle de 15 s (l'appel, le
  rendez-vous, le résumé au patron, la confirmation du client, la consigne du
  patron). CSS seul, quatre `@keyframes` en `transform` / `opacity`, aucun JS
  qui tourne ; elle se met en pause **d'un bloc** (`[data-anim-root]`,
  `celya.js`) pour que ses étapes restent en phase, et ne tourne que lorsque
  son téléphone est entier à l'écran — aucune étape ne s'anime alors hors
  écran ; le surlignage de la liste d'étapes ne suit le téléphone qu'au-dessus
  de 860 px, quand la liste est à côté de lui ;
  sous `prefers-reduced-motion`, l'état final, fixe, les cinq étapes lisibles.
  Aucun H2 dedans (une étiquette et un H3). Textes dans les données :
  `data/metiers.json` (`<métier>.<langue>.scene`) pour les pages métiers et la
  page d'atterrissage garages, `data/i18n.json` (`scene.generique`) ailleurs ;
  exemple daté du jeudi 19 novembre (« demain » depuis le 02/12/2026). Placée sous les badges des accueils, des
  pages métiers et des pages d'atterrissage ; en version compacte (téléphone
  seul) après la première section des articles. Vérifiée par `tests/scene.mjs`.
- **Pages d'atterrissage, dans cet ordre** (remplacé le 23/11/2026, voir le
  lot « site mobile » ci-dessous) : héros, badges, scène, Comment ça
  marche (quatre étapes, `ol.steps`), les cases RDV pris / À rappeler /
  Urgent, « Appelez-la, comme un client » (`tryCall()`), prix, FAQ en cinq
  questions (« Vos questions, nos réponses »), appel final. Les trois
  bénéfices ont disparu (`tests/corrections-autorisees.json`). Sur la page
  générique, qui avait déjà « Faut-il changer de numéro ? », la cinquième
  question est « Et si je décroche moi-même ? » (décision de Bora du 16/11).
- **Un jour écrit à côté d'une date est le bon** (`tests/dates.mjs`, FR, NL,
  EN, en toutes lettres comme en abrégé, année 2026 quand elle n'est pas
  écrite). Les exemples de `data/metiers.json` portaient des jours de 2025 ;
  le 16/11/2026, chacun a gardé son jour de la semaine (il est cité dans les
  dialogues : « À samedi ! ») et pris la date 2026 de ce jour dans la semaine
  de l'exemple : samedi 21, mardi 17, vendredi 20, lundi 23 novembre. Les
  indépendants passent au jeudi 19 : c'est le même rendez-vous que leur scène.
  (Le 02/12/2026, toutes ces dates d'exemple deviennent « demain ».)
  Même règle pour « maandag 3 augustus » (au lieu de 5) dans deux articles NL.
- **« Comment ça marche » des accueils NL et EN** : la liste des quatre étapes
  était vide depuis l'extraction du 14/11 ; elle porte de nouveau le texte de
  l'ancienne page, mot pour mot (`1c2ce15^:nl/index.html`, `en/index.html`).

**Lot « accès à l'application » du 19 novembre 2026 (décision de Bora, PR
#35).** Brief : la règle de l'essai ci-dessus.

- **En-tête des pages avec menu** (révisé le 19/11/2026, décision de Bora :
  deux gros boutons côte à côte se disputaient le clic), dans `.hdr-cta` :
  « Se connecter » en lien texte (`.hdr-login`, 15 px, 600, encre), puis
  **un seul bouton, « Demander une démo » en orange** (`.hdr-demo`), la
  conversion principale. **« Essai gratuit » n'est plus dans l'en-tête** : il
  vit sous les grilles de prix et dans le menu mobile. « Appeler Janet » n'y
  est pas non plus ; il reste dans les héros, la barre mobile, les CTA et
  l'en-tête des pages d'atterrissage. **Sous 720 px (décision de Bora du
  24/11/2026, qui remplace celle du 19/11)**, la barre montre, dans cet ordre,
  le logo, « Se connecter » (lien texte), le bouton orange de démo au libellé
  court, « Démo » (NL « Demo », EN « Demo » ; clé `demo_short`, dans la barre
  seulement : le lien garde son nom accessible complet), et le menu ; ailleurs
  (héros, bas de page, menu), le libellé complet ne change pas, et au-dessus de
  720 px rien ne change. **La langue est un sélecteur « FR ▾ »** (`langDrop`,
  `.drop.hdr-lang`) qui ouvre les autres langues au survol et au clavier,
  comme le menu des métiers ; le menu mobile garde ses trois liens.
- **Le menu passe en burger sous 1181 px** (`max-width:1180px` dans
  `celya.css`, `innerWidth>1180` dans `celya.js` : les deux ensemble), comme
  avant le 19/11. Mesuré : l'en-tête FR complet tient dès 1065 px, NL dès 985,
  EN dès 950 ; 1180 laisse 115 px de marge.
- **Menu mobile** (refait le 23/11/2026, voir le lot « site mobile »
  ci-dessous) : « Essai gratuit · 14 jours » (pleine largeur, orange) ; « Se
  connecter » ; plus de « Demander une démo » dans le panneau. **Pied de page** : « Se connecter » après Contact dans la
  colonne Entreprise / Bedrijf / Company (`foot_cols[].login` dans
  `data/i18n.json`).
- **Sous chaque grille de prix** (hors pages d'atterrissage, composant
  `priceGo`) : « Commencer l'essai gratuit » (orange), « Demander une démo »
  (contour), puis la règle de l'essai, de `data/offre.json`.
- **Mesure** : au clic, `sign_up_start` (essai) ou `login_click` (connexion),
  avec `place` (`header` pour la connexion seulement, `menu`, `pricing`, `footer`), `page`, `lang` ; par
  l'écouteur de clic existant de `celya.js` (`a[data-app]`, `data-place`),
  seulement avec l'accord cookies, comme les autres événements. `click_call`
  et `generate_lead` ne changent pas ; le bloc consentement non plus.

**Lot « site mobile » du 23 novembre 2026 (décisions de Bora).** Brief du
23/11/2026 ; la maquette jointe (`maquette-mobile-23-11.patch`, sur `5ab3480`)
et les vidéos `parcours-telephone.mp4` / `parcours-ordinateur.mp4` ne sont pas
arrivées dans la session qui a construit le lot : il suit le brief, et la
prévisualisation de la PR fait foi. Le site était trop chargé
sur téléphone : un menu simple, des pages des pubs qui montrent le produit, une
scène qui raconte l'appel pendant qu'on descend.

**Les quatre exceptions datées de ce lot :**

1. **Composants nouveaux** : le menu mobile en accordéon, la pastille de
   l'appel, la scène pilotée au défilement et le carrousel des prix sont
   autorisés pour ce lot. **Après le lot, la règle « aucun composant visuel
   nouveau » reprend.**
2. **Le héros des pages d'atterrissage** contient le H1, la pastille de
   l'appel et les deux boutons. La pastille remplace la phrase (« Pendant que
   vous êtes sous la voiture… » et ses équivalents, retirées des sources et
   listées dans `tests/corrections-autorisees.json`).
3. **L'effet au défilement**, jusqu'ici réservé aux accueils, s'étend à la
   **scène** des quatre pages d'atterrissage. Seulement `transform` et
   `opacity` ; aucun `filter`, `backdrop-filter` ni `will-change` ajouté ;
   piloté par l'écouteur `onScroll` unique de `celya.js` à partir de mesures en
   cache (`drect()`), aucune mesure de mise en page dans la boucle.
4. **Le nouvel ordre des pages d'atterrissage** remplace celui du lot du
   16/11 : héros (H1, pastille, deux boutons, vidéo) · badges · la scène qui
   suit le doigt · le formulaire (sous 860 px ; au-dessus, il reste dans le
   héros) · « Chaque appel, rangé dans la bonne case » · les prix (en
   carrousel sous 720 px) · la FAQ · l'appel final. « Comment ça marche » (il
   redit la scène) et « Appelez-la, comme un client » (l'appel final dit la
   même chose) quittent ces pages (`tests/corrections-autorisees.json`,
   `h2_retires` et `texte`). Vérifié par `tests/lp.mjs`.

**Ce que le lot a fixé :**

- **Menu mobile** (toutes les pages avec menu, FR, NL, EN ; `shell.mjs`) : les
  entrées de l'en-tête de l'ordinateur, dans le même ordre, une ligne chacune
  en 18 px séparées par un filet ; « Votre métier » s'ouvre sur place
  (`<details class="mnav-met">`) : les métiers en deux colonnes puis « Tous
  les métiers → », tous les liens écrits dans le HTML. En bas, un seul bouton,
  « Essai gratuit · 14 jours », puis sur une ligne « Se connecter » à gauche
  et FR / NL / EN à droite ; « Demander une démo » reste dans l'en-tête. Le
  panneau se pose sous l'en-tête, la liste défile seule et les actions du bas
  restent visibles ; il ne descend jamais sous le bandeau cookies
  (`--cbanner-h`). Voile sombre derrière (`.mnav-veil`, un fond `rgba`, jamais
  de flou). Le bouton devient une croix et son `aria-label` passe de « Menu »
  à « Fermer » (`data-open` / `data-close`). Un appui sur le voile, sur un
  lien ou Échap ferme le menu : un seul écouteur de clic délégué, le nombre
  d'`addEventListener` de `celya.js` ne bouge pas (`tests/attribution.mjs`).
  La page derrière ne défile pas : `overflow:hidden` sur la **racine seule**
  (`html.mnav-open`) ; sur `body`, il en ferait un conteneur de défilement et
  décrocherait l'en-tête collant des articles. La barre d'appel du bas se
  cache. Zones d'appui de 44 px au moins. Vérifié par `tests/acces-app.mjs`
  (bloc `mnav`, et ses mutants).
- **La pastille de l'appel** (`livePill()`, `blocks.mjs`) : sous le H1,
  au-dessus du bouton d'appel, sur ordinateur comme sur téléphone ; quatre
  états (`data/i18n.json`, clé `live`, `[titre, détail]`) dans la même case de
  grille, boucle de 10 s en CSS seul (`@keyframes lc`), le C animé de la marque
  à gauche ; en pause hors écran (`.anim-off`) ; sous `prefers-reduced-motion`,
  « Rendez-vous pris » seul et fixe. Fond plein, aucun flou, aucune ombre. Le
  texte entier est lu par les lecteurs d'écran (`.sr`).
- **Le formulaire de démo** (`demoForm()`, `demo.html` et pages
  d'atterrissage) : nom, téléphone et métier visibles ; l'e-mail, le moment de
  rappel et le message repliés sous « Ajouter un détail (facultatif) » (NL
  « Meer vertellen », EN « Add a detail ») ; un champ replié invalide s'ouvre
  avant de recevoir le focus. L'envoi ne change pas : mêmes champs, mêmes
  noms, même ordre, même web-lead, même honeypot (`tests/formulaire.mjs`).
  `contact.html` a son propre formulaire (nom, société, téléphone **ou**
  e-mail) : il n'est pas touché par ce lot.
- **Pages d'atterrissage : le formulaire** est écrit une fois, dans sa section
  (`section.lpf`), après la scène. Au-dessus de 860 px, `<main>` devient une
  grille d'une colonne et cette section partage la première rangée avec le
  héros : le formulaire reprend la colonne droite du héros, en transparence,
  comme avant. Le bouton « Être rappelé pour une démo » du héros y mène. La
  barre d'appel du bas se cache tant que le formulaire est à l'écran et
  pendant la scène (`[data-mbar-hide]`, `celya.js`).
- **La scène qui suit le doigt** (`scene(…, { drive: true })`, pages
  d'atterrissage seulement ; téléphone et ordinateur) : le téléphone se fixe à
  l'écran (`position: sticky`) pendant environ 2,75 hauteurs d'écran. Les
  animations de la scène sont coupées et `celya.js` pose trois variables à
  chaque défilement : `--t` (l'instant, en secondes de la boucle de 15 s),
  `--p` (l'écran affiché, à virgule pendant le glissement) et `--pr`
  (l'avancée, de 0 à 1). Les écrans glissent de droite à gauche sur le dernier
  quart de chaque étape, le sortant s'efface en glissant ; dans une étape, les
  bulles et les lignes arrivent l'une après l'autre (`--r`, leur seuil) ;
  chaque écran arrive avec sa première bulle. Ordinateur : la liste à côté,
  l'étape en cours surlignée, un rail orange qui relie les points et se
  remplit. Téléphone : une légende sous l'écran (titre et phrase de l'étape,
  qui glisse) et une fine barre orange ; la liste est masquée à l'œil mais
  reste lue. Si on remonte, tout se rejoue à l'envers ; si on s'arrête, tout
  s'arrête. **Rien de tout ça sous `prefers-reduced-motion` ni sous 600 px de
  haut** : la scène d'avant (boucle de 15 s). Le titre de la scène (étiquette
  et H3) passe au-dessus de la piste sur ces pages. Vérifié par
  `tests/scene.mjs`.
- **Les prix des pages d'atterrissage, en carrousel sous 720 px**
  (`prices(…, { swipe: true })`) : une carte par écran, `scroll-snap`, les
  voisines qui dépassent, la carte Pro au centre au départ (une fois, au
  chargement) et trois points dessous (suivis par `IntersectionObserver`,
  aucun écouteur de défilement de plus). Au-dessus de 720 px, rien ne change.
- **Corrigé en passant** : sur les accueils, la vidéo grossie au défilement
  (×1,06) dépassait de la page en largeur dès qu'on descendait (371 px pour
  360) ; le héros coupe désormais en largeur seulement (`overflow-x:clip`).

**Lot « prêt pour les publicités » du 17 novembre 2026 (décisions de Bora,
même PR #34).** Le site reçoit du trafic payant (Google Ads, Meta Ads). La
mesure passe toujours par GTM (GTM-KF9QCKB2), chargé après « Accepter » : ce
lot ne touche pas à ce mécanisme ; il corrige ce que le site dit et ce qu'il
garde.

- **Exception datée à « le consentement et le chargement de GTM ne bougent pas
  d'une ligne » : seul le texte du message du bandeau change**, dans les trois
  langues — FR « Mesure et publicité (Google Analytics, Google Ads, Meta) :
  à vous de choisir. », NL « Cookies voor metingen en advertenties (Google
  Analytics, Google Ads, Meta): u beslist. », EN « Cookies for analytics and
  ads (Google Analytics, Google Ads, Meta): you choose. » ; le lien « En savoir
  plus » reste. Le moment où GTM se
  charge, les appels `gtag('consent', …)`, les boutons, la clé
  `celya-consent`, la position et la hauteur du bandeau ne changent pas d'un
  octet : `tests/consentement.mjs` masque les trois messages et exige que tout
  le reste du bloc soit identique à l'octet à celui de `main`, et que les
  messages soient exactement ceux-là. **Les trois tiennent en 2 lignes à
  360 px** (bandeau de 121 px, comme avant le lot). La première formulation FR
  et EN (« Cookies de mesure et de publicité… », « Cookies for analytics and
  advertising… ») en prenait 3 (142 px) : Bora a retenu le 17/11 les variantes
  mesurées. Deux lignes à 360 px = 656 px de texte au plus, lien « En savoir
  plus » compris, et la coupure se fait au mot : mesurer avant de changer.
- **Plus aucune ressource de Google Fonts** (décision du 17/11/2026) : les
  polices sont auto-hébergées depuis le 14/11 ; le dernier reste, un
  `preconnect` vers `fonts.gstatic.com` dans le `<head>` de 124 pages NL, a
  disparu des sources et des pages, et la notice cookies (FR, NL, EN) ne dit
  plus que le site charge des polices depuis Google. Vérifiable :
  `grep -rE "fonts\.(googleapis|gstatic)\.com"` sur les pages servies rend
  zéro.
- **Les notices nomment les outils publicitaires** : `cookies.html`,
  `privacy.html` et leurs versions NL et EN listent Google Ads (conversions,
  gclid) et le Meta Pixel (Meta Platforms Ireland ; conversions, fbclid),
  chargés seulement après « Accepter », l'identifiant de clic gardé 90 jours
  au plus sur l'appareil, le lien vers la politique de chaque éditeur ; la
  politique de confidentialité dit que l'identifiant de clic part avec le
  formulaire de démo, et la base légale (consentement). Écarts listés dans
  `tests/corrections-autorisees.json`. « Aucun traceur publicitaire » ne
  s'écrit plus ; « aucun traceur publicitaire **sans votre accord** » si.
- **L'attribution tient 90 jours, et seulement avec l'accord** (`celya.js`,
  clé `celya-attrib`). Sans accord : `sessionStorage` seulement, comme avant.
  Après « Accepter » : recopiée dans `localStorage` avec la date d'arrivée
  (les 90 jours comptent depuis le clic sur l'annonce, pas depuis la dernière
  visite) ; un visiteur qui revient la retrouve ; une nouvelle arrivée avec
  des paramètres la remplace ; au-delà de 90 jours, effacée. Après
  « Refuser », ou sans accord à l'ouverture d'une page (accord retiré en
  effaçant les données du site), `localStorage` ne garde rien. Le lien avec
  les boutons du bandeau passe par l'écouteur `click` existant (il suit celui
  du bouton, qui a déjà écrit le choix) : aucun écouteur nouveau, et le bloc
  consentement n'est pas touché. Vérifié par `tests/attribution.mjs` (J+1,
  J+89, J+91, refus, accord retiré, nouvelle arrivée).
- **Les événements** `click_call` et `generate_lead` gardent leur nom (Google
  Ads est réglé dessus) et portent `form` (le `data-lead` : `demo`, `contact`,
  `lp-garages`, `lp-ne-plus-rater-d-appels`, `lp-geen-oproepen-meer-missen`),
  `page`, `lang` ; `generate_lead` porte aussi `metier` et `event_id`, le
  même identifiant que celui envoyé à web-lead (`event_id` dans le corps),
  pour dédoublonner plus tard le pixel Meta et les envois serveur. **Aucun nom
  de régie ni identifiant de compte dans le code du site** : tout se règle
  dans GTM.
- **Ce que web-lead reçoit pour l'envoi à Meta depuis le serveur (lot du
  10/12/2026, jumeau du prompt AK de `celya-sales-agent`).** Le corps gagne,
  après les champs d'avant (mêmes noms, même ordre) : `consent_ads` (toujours,
  un booléen : `consented()`), `page_url` (toujours, `location.origin +
  location.pathname`, ni paramètres ni ancre) et, **seulement avec l'accord**,
  `fbp` et `fbc` (les cookies `_fbp` et `_fbc` tels quels, s'ils existent) et
  `attrib_t` (la date d'arrivée de l'attribution, `a.t`). Sans accord, aucun
  des trois ne part, même vide. `placement` (le réseau et l'emplacement d'une
  pub Meta, `fb_…`, `ig_…`) rejoint `PARAMS` et les champs cachés
  (`HIDDEN`, `_src/components/form.mjs`) : il part avec ou sans accord, comme
  les UTM. `generate_lead` ne change pas. Les notices cookies et vie privée
  (FR, NL, EN) le disent dans la ligne du Meta Pixel. Vérifié par
  `tests/attribution.mjs` (section 9) et `tests/formulaire.mjs`.

**Lot « accueil du 28 novembre 2026 » (décisions de Bora du 28/11/2026).**
Prototype validé par Bora le 28/11 au soir : `docs/maquettes-28-11/` (hors
déploiement), `prototype/page.html` pour le rendu, `nouveau.css` pour les
retouches (sections 1 à 27 ; **la 22, un héros collant sous une feuille qui
glisse, est rejetée et remplacée par la 25**), `references/` pour la page
entière à 390 et 1440 px et la transition du héros. Porté sur les **trois
accueils** par le générateur : composants dans `_src/components/accueil.mjs`
(et une variante de `scene()` et de `prices()`, appelée par les accueils
seulement : les 298 autres pages sont identiques à l'octet), textes dans
`data/i18n.json` (`home.nh_*`, `home.quick`, `home.wa_tabs`,
`home.orders_tags`, `home.fait_ex`) et `data/metiers.json`
(`<métier>.accueil`), images dans `assets/accueil/`, CSS dans `celya.css`
(section « accueil du 28 novembre 2026 », une seule règle finale par élément).
Les cinq décisions, et leur portée exacte :

1. **Les téléphones sont des iPhone réalistes, et l'écran WhatsApp en a
   l'interface (mode sombre).** Sur les accueils, les cadres sobres « qui
   attendent de vraies captures » sont remplacés par des iPhone (`iphone()`,
   `waPhone()`). Cette décision remplace, **pour les accueils seulement**,
   « on ne reproduit pas l'interface de WhatsApp ». Elle ne permet pas
   d'imiter Google Agenda. Les autres pages gardent leurs cadres Celya
   (étendue à toutes les pages le 02/12/2026, décision de Bora).
2. **Plus de mention « Exemple »** sur les illustrations des accueils (scène,
   fiche, semaine d'agenda, téléphones). Elle reste partout ailleurs
   (disparue de toutes les pages le 02/12/2026, décision de Bora).
3. **Exception au héros « H1, une phrase et les deux boutons, rien de plus »,
   sur les trois accueils seulement** : le héros porte aussi la carte « L'appel
   / Le résumé » (deux onglets en boutons radio, aucun JS ; l'appel est une
   conversation en trois temps de 6 s sur une boucle de 18 s, les trois temps
   empilés dans la même case : la carte ne saute jamais ; en mouvement réduit,
   le troisième seul ; en pause hors écran). **Sous 720 px**, le fond est la
   photo `appelant` dans un cadre arrondi, visage visible, titre, carte et
   boutons posés dessus, **pas de vidéo** (aucune ne se charge). **Au-dessus**,
   la vidéo `hero-ordinateur-*` : héros long, vidéo à droite fondue à gauche
   et en bas, fond peint derrière le texte, titre éparpillé sur la hauteur
   (« Elle répond à votre place. » décalé à droite, les boutons en bas).
4. **La transition du héros remplace l'exception d'opacité du 15/11 sur les
   accueils.** Ordinateur (dès 1100 px), pilotée par `animation-timeline:
   scroll(root)` : la vidéo recule (scale 1 → 0,8) et s'efface, le texte monte
   de 90 px et s'efface, la carte monte plus vite (160 px), le fond peint
   descend et pâlit, les badges montent en apparaissant. Téléphone et
   tablette : le cadre s'éloigne (scale 0,9, il descend, l'opacité baisse),
   piloté par `view()`. Conditions : CSS seul, sous `@supports
   (animation-timeline: scroll())`, `transform` et `opacity` seulement, rien
   sous `prefers-reduced-motion`, aucun écouteur de défilement nouveau.
   L'ancien effet du 15/11 (la vidéo qui grossissait à 1,06, le C qui se
   posait à 72 px, et son code dans `celya.js`) a disparu.
5. **Le fond peint** (`assets/accueil/fond-peint.webp`, lentement animé, en
   pause hors écran) est permis à quatre endroits : le héros sur ordinateur,
   « Ce que Janet fait pour vous », les prix, l'appel final « Écoutez-la,
   plutôt que de nous croire ».

Ce que le lot a fixé en le portant, et qui se vérifie (`node
tests/accueil-28-11.mjs`, `tests/heros.mjs`, `tests/scene.mjs`) :

- **Le contraste reste à 4,5** sous chaque texte du héros, carte comprise,
  mesuré sur le pixel le plus clair **et** le plus sombre sous ses lignes, à
  1440, 1280, 390 et 360 px. Pour le tenir, deux écarts au prototype : le voile
  crème derrière le titre, sur ordinateur, est plus couvrant (.92 → .90 au lieu
  de .88 → .62 : sur la peinture, l'orange `--o-txt` tombait à 3,3) et le bord
  gauche de la vidéo reste transparent sous la fin de « à votre place. » ; sur
  téléphone, l'italique du titre passe à `#FFD5BF` (au lieu de `#FFC9AE`) et le
  voile du haut de la photo à .78 ; les onglets de la carte sont sur un fond
  `rgba(21,21,21,.72)`. Les phrases du prototype en 11, 12, 13 et 13,5 px sont
  remontées à 14 px.
- **Les boutons du héros restent dans le premier écran, et rien ne les
  recouvre** : sur un téléphone de moins de 800 px de haut, ils passent juste
  sous la phrase, la carte dessous ; bandeau cookies affiché, l'espace devant
  la carte se réduit. À 390 × 844 et au-dessus, la disposition du prototype.
- **Le résumé de la carte dit « Sur votre WhatsApp, après l'appel »** (le
  prototype disait « 30 secondes après » : un chiffre sans source ne se
  publie pas).
- **Les métiers** : une bande de photos de professionnels au travail (onze
  photos du kit, une fois chacune), dans l'ordre de Bora (cabinets médicaux,
  restaurants, indépendants, garages, vétérinaires, plombiers, fiduciaires,
  chauffagistes, syndics, électriciens, serruriers), chaque carte avec le nom,
  la phrase du client et trois capacités. Aller-retour (`alternate`), jamais
  de copie des cartes ; en pause au survol, au focus et hors écran ; en
  mouvement réduit, une bande à défiler au doigt. En anglais, les sept métiers
  sans page EN gardent leur carte, sans lien (nom et phrase dans
  `data/metiers.json`).
- **WhatsApp, une section à deux onglets** (`id="whatsapp"`) : « Vos clients
  confirment en un clic » et « En congé ? Dites-le-lui sur WhatsApp » gardent
  leurs deux H2, dans leur ordre ; les deux panneaux ont la même forme.
- **« Comment ça marche »** : sur téléphone, un fil qui se remplit au
  défilement (`view()`), **toujours sans chiffre** (le point orange du
  23/11/2026) ; au-dessus, quatre grandes lignes éditoriales.
- **La vidéo du héros ne porte que sa qualité** (`data-q="720"` ou `"1080"`,
  la -1080 dès que le fichier existe, comme avant) : `celya.js` compose
  l'adresse de la vidéo et du poster à partir de cette liste fermée et ne
  recopie jamais une adresse lue dans la page (alerte CodeQL « DOM text
  reinterpreted as HTML », 29/11/2026).
- **Les sections se posent comme des feuilles** (bords hauts arrondis, statiques).
- **Un seul écouteur nouveau dans `celya.js`**, et il est daté : le survol de
  l'index « Ce que Janet fait pour vous » coche sa radio (délégué, sur
  l'index ; `tests/attribution.mjs` le compte à part). Tout le reste passe par
  des radios, du CSS ou des `IntersectionObserver` : barre d'accès rapide,
  puces des prix (par l'écouteur de clic existant), post-it.
- **Rendu inutile et retiré** : `heroVideo()`, l'étiquette « Appel entrant ·
  Janet répond » et son C qui descendait, les règles `.hv-in`, `.hv-txt`,
  `.hv-tag`, `.hv-slot`, le téléphone et le petit agenda de « Branchée sur
  vos outils » (`home.wa_feed`, `.phone-s`, `.feed`, `.tool-cal`), la mention
  « Exemple » de la fiche (`home.fiche_ex`), `home.hero_tag`.

Les décisions de Bora du 28/11 ne touchent rien d'autre : le budget de rendu,
le consentement et GTM (à l'octet), les tailles minimales, aucun tiret long,
les prix lus dans `data/offre.json` seulement, les langues nommées et jamais
comptées, rien qui dépasse de son cadre, et les autres pages (en-tête, menu,
pied de page, FAQ et son JSON-LD, articles, pages métiers, pages
d'atterrissage) restent ce qu'elles étaient.

**Lot « prêt pour les pubs Meta et Google » du 2 décembre 2026 (demande de
Bora).** Les quatre pages d'atterrissage (`lp/garages.html`,
`lp/ne-plus-rater-d-appels.html`, `nl/lp/garages.html`,
`nl/lp/geen-oproepen-meer-missen.html`) reçoivent le trafic payant. Trois
changements, rien d'autre (boutons, formulaire, web-lead, honeypot,
`generate_lead`, `event_id`, focus, bandeau cookies : identiques) :

- **Le héros des deux pages garages porte la photo du métier**
  (`assets/metiers/garages-{800,1600}.{avif,webp}` : pont élévateur, mécano,
  lumière chaude) **au lieu de la vidéo générique**, qui montrait un atelier
  sans voiture. `heroPicture()` (`blocks.mjs`) : `<picture>` avif puis webp,
  srcset 800/1600, `width`/`height` posés, `fetchpriority="high"`, et
  `heroPicturePreload()` la précharge dans le `<head>` (mêmes srcset et sizes).
  Liste des métiers concernés : `HERO_PIC` dans `_src/layouts/lp.mjs`. Sur
  ordinateur, même cadre et même voile que la vidéo. **Sous 861 px, la photo
  passe sous le texte, dans le flux** (`.lpv-pic`) et prend la hauteur qui
  reste dans le premier écran (280 px au moins) : le titre, la pastille, les
  boutons et la réassurance restent sur le crème, quelle que soit la longueur
  du texte, et le cadrage (`object-position` 30 %) garde la voiture levée et
  le mécano. Les deux pages génériques gardent la vidéo, à l'identique.
  `celya.js` sort du bloc vidéo s'il n'y a pas de `<video>`.
- **Exception datée à « un héros contient le H1, une phrase et les deux
  boutons, rien de plus » et à « aucune sous-ligne sous les boutons » : sur
  les quatre pages d'atterrissage seulement**, une ligne de réassurance
  (`reassure()`, `p.lp-ok`, 14 px, gris existants) sous les boutons du héros,
  sous le bouton du formulaire et sous l'appel final : FR « Essai gratuit
  {{offre.essai}} jours · Sans engagement · Résiliable chaque mois », NL
  « Gratis proef van {{offre.essai}} dagen · Zonder verbintenis · Maandelijks
  opzegbaar » (`data/i18n.json`, clé `lp_reassure` ; la durée vient de
  `data/offre.json`, jamais en dur). Aucun lien : ces pages restent à la seule
  démo. `demo.html` n'a pas cette ligne. **À confirmer par Bora** :
  « Résiliable chaque mois » ne s'accorde pas avec
  `comment-arreter-le-service.html`, qui renvoie préavis et formalités au
  contrat.
- **Plus de date figée dans l'exemple d'appel** : « jeudi 19 nov. · 10h »,
  « Jeudi 19 novembre », « jeudi 19 novembre à 10:00 » et les autres dates
  d'exemple (samedi 21, mardi 17, vendredi 20, lundi 23 novembre) deviennent
  « Demain · 10:00 », « Demain », « demain à 10:00 » (NL « Morgen », « morgen
  om… », EN « Tomorrow », « tomorrow at… »), dans `data/metiers.json` et
  `data/i18n.json`, donc sur toutes les pages qui reprennent l'exemple
  (accueils, métiers, articles, pages d'atterrissage). Les répliques suivent
  (« À demain ! », « Tot morgen! », « See you tomorrow! », la table « demain
  soir ») ; la consigne de la scène devient « Bloque-moi la semaine
  prochaine. » (bloquer « demain » contredisait le rendez-vous de demain) ; la
  carte du héros des accueils perd ses numéros de jour (« Mercredi à 9h »,
  « Jeudi à 10h »). Restent, parce que ce ne sont pas des dates d'exemple : les
  jours fériés, « Dernière mise à jour », les congés « du 23 au 27 décembre »
  et la semaine d'agenda des accueils (« Lun 11 … Ven 15 »).

Vérifié par `node tests/lp.mjs` (photo, préchargement, plus de vidéo sur les
pages garages ; réassurance trois fois par page, et la page rendue avec une
autre durée d'essai porte cette durée ; aucune page servie ne contient
« 19 nov »). Captures de la prévisualisation : `docs/captures-02-12/`.

**Même lot, même PR (#40), décision de Bora du 2 décembre 2026 : un seul
cadre de téléphone pour tout le site.** L'iPhone de l'accueil (île, barre
d'état, tranche) remplace partout l'ancien cadre plat aux couleurs Celya, et
la mention « Exemple » disparaît partout ; ceci remplace la portée « accueils
seulement » des décisions 1 et 2 du 28/11 et les cadres sobres du 15/11
(Google Agenda ne s'imite toujours pas).

- `iphone()`, `waPhone()`, `confirmPhone()`, `ordersPhone()` vivent dans
  `_src/components/iphone.mjs`, écrits une fois ; `accueil.mjs` et
  `blocks.mjs` les importent (les trois accueils sont restés identiques à
  l'octet au déplacement). `scene()` prend l'iPhone par défaut (l'option
  `frame` des accueils ajoute seulement la barre de cinq segments) ;
  `confirm()` et `orders()` (pages métiers, articles) montrent le même écran
  WhatsApp que l'accueil ; `capture()` pose une vraie capture dans l'iPhone.
  `phone()`, `exTag` et le CSS du cadre plat (`.phone`, `.ph-scr`, `.ex-tag`,
  `.phone-shot`) ont disparu.
- **Mêmes tailles qu'à l'accueil** : 282 × 580, à 90 % sous 720 px (la règle
  `.p-home .iph` vaut désormais pour tout `.iph`). Le redressement au
  défilement (`iph-lift`) et la bande d'étapes restent propres aux accueils
  (exception datée du 28/11).
- Trois ajustements, pour que rien ne dépasse ni ne soit rogné : dans la scène
  qui suit le doigt (pages d'atterrissage), l'iPhone prend sa hauteur de son
  écran (`--bh`) : 580 px quand la place y est, moins sinon, et il tient sous
  l'en-tête épinglé dès 600 px de haut ; en mouvement réduit, l'iPhone de la
  scène prend la hauteur des cinq étapes empilées (sur l'accueil, depuis le
  28/11, elles étaient rognées) ; la conversation WhatsApp est un peu plus
  serrée (marges et interlignes, textes toujours à 14 px) : les consignes
  débordaient de l'écran de 5 px en FR, 19 en EN et 50 en NL, accueils
  compris.

Vérifié par `node tests/telephones.mjs` (et `--mutants`) : aucune page avec un
cadre plat (`.phone` sans `.iph`) ni l'étiquette `ex-tag`, tout iPhone complet,
plus de CSS ni de source de l'ancien cadre ; dans Chromium à 360, 390, 768 et
1440 px (pages métiers, pages d'atterrissage, articles, blog ; FR, NL, EN),
chaque iPhone dans la largeur de l'écran, rien ne dépasse de la page, aucune
étape ni aucun message coupé.

**Lot « Écoutez-la » du 13 décembre 2026 (décisions de Bora, maquette
validée le 13/12/2026 : `docs/maquettes-13-12/`, hors déploiement).** Le site
disait que Janet répond bien, sans qu'on l'entende nulle part : un bloc fait
écouter un appel de son métier, de la sonnerie au message que le patron reçoit
sur WhatsApp.

- **Sa place : l'accueil français seulement**, juste après le groupe du héros
  (héros, barre d'accès rapide, badges) et avant « Un appel, de bout en
  bout » (`section#ecouter`, `ecoute(c)` dans `_src/components/accueil.mjs`).
  `nl/index.html`, `en/index.html` et les 298 autres pages restent identiques
  à l'octet. Un lien « Écouter un appel » y ramène depuis l'appel final de
  l'accueil français (seconde ligne `.cta-sub`, sous « Elle vous répond et vous
  réserve une démo. »).
- **Quatre appels d'exemple** (garage, kiné, salon, plombier), voix de
  synthèse, commerces inventés : **aucune mention « Exemple »** (comme partout
  depuis le 02/12/2026), et nulle part « vrai appel », « appel réel »,
  « enregistrement » ni « client de Celya ». Peu de mots : le titre, un bouton,
  le reste est l'appel ; pas d'étiquette, de pastille, de compteur, de cadre ni
  de point décoratif.
- **Le titre passe au bloc (option B du brief).** Le bloc porte le H2
  « Écoutez-la, *plutôt que de nous croire.* », et l'appel final de l'accueil
  français prend « À vous de *juger.* » (retour de Bora du 13/12/2026 : « Le
  plus simple ? Appelez-la. » répétait « Appelez-la maintenant. Elle
  décroche. » juste dessous). Écarts listés dans `tests/corrections-autorisees.json`
  (`index.html`, `h2_ajouts` et `h2_modifies`). **Exception datée : dans ce bloc
  seulement, l'italique du H2 est en `--o2`**, comme dans le H1.
- **Exception datée au montant : « à partir de 85 € »**, le prix du balayage
  du salon inventé, dit dans le son et repris dans le message final et la
  transcription. Ce n'est pas un prix de Celya. `tests/prix-seo.mjs` l'accepte
  sur `index.html` dans cette chaîne exacte et nulle part ailleurs
  (`HORS_GRILLE` et `HORS_GRILLE_CHAINE`).
- **Les photos du bloc lui sont propres** (`assets/ecoute/<id>-{800,1600}.{avif,webp}`,
  converties des jpg 1920 × 1080 de `docs/maquettes-13-12/photos/`, arrivés
  le 13/12/2026) : aucune ne paraît ailleurs sur l'accueil (`node
  tests/ecoute.mjs`, section `images` ; `tests/accueil-28-11.mjs`, image en
  double). La photo du métier affiché (le garage) se charge avec la page,
  pour être là quand on arrive sur le bloc ; les trois autres, au choix du
  métier. **Sous 720 px (retour de Bora du 13/12/2026), la photo n'est plus
  sous le texte** : elle occupe le haut de la carte (250 px), derrière le
  choix du métier, nette, et se fond dans le beige de la carte (transparente
  jusqu'à 45 %, `--beige` à 100 %) ; le C, le texte, le bouton et la frise
  sont sur le beige plein, leur contraste ne dépend plus de la photo. Le
  sujet est à droite : `cadrage` (`data/ecoute.json`, « 83% 62% », posé en
  `--nx` sur l'image, lu par `object-position` sous 720 px) le garde dans le
  cadre ; au-dessus, la photo est centrée sous son voile, comme sur la
  maquette. Changer une photo : déposer ses quatre fichiers, régler `photo`
  et `cadrage`, relancer le générateur.
- **Remplacer les appels, sans toucher au composant** : déposer les quatre
  mp3 en `assets/ecoute/<id>.mp3` (ids de la liste fermée `garage`, `kine`,
  `salon`, `plombier`, dans cet ordre : `celya.js` compose l'adresse du mp3 et
  des instants à partir d'elle, jamais d'un texte lu dans la page), remplacer
  `data/ecoute.json` (même forme : nom, lieu, appelant, durée, photo, trois
  moments clés, message final, prises de parole, phrases avec l'instant de
  chaque mot, enveloppe à 15 images par seconde), puis `node _src/build.mjs` :
  il vérifie les données, réécrit l'accueil et `assets/ecoute/<id>.json`, et
  `--check` compare ces fichiers comme une page. Les instants sont calés sur
  les mp3 : on ne les coupe pas.
- **Ce qui se charge** : au chargement, une seule photo (les trois autres
  panneaux sont en `display:none`, leur photo ne se charge qu'au choix du
  métier) ; rien d'autre. Au premier clic sur le bouton ou sur un point de la
  frise, le mp3 du métier et ses instants. Jamais de lecture automatique. Un
  seul son à la fois : changer de métier arrête l'appel et remet le panneau au
  repos. Sans JS, un lecteur `<audio controls preload="none">` remplace le
  bouton.
- **Budget de rendu** : aucun `@keyframes` (le fondu de la photo est une
  transition depuis `@starting-style`), aucun `requestAnimationFrame` direct
  (le suivi passe par `RAF()`, seulement en lecture et bloc à l'écran), aucun
  écouteur de défilement ; les clics passent par l'écouteur délégué commun.
  **Exception datée dans `tests/attribution.mjs`** : deux écouteurs sur
  l'élément audio du bloc, `ended` et `error`, pour arriver au bout et
  signaler une erreur même hors écran. Dans la boucle : `transform` (barres du
  C en `scaleY`, frise en `scaleX`), des classes, et les mots remplacés au
  changement de phrase (`textContent`). Mouvement réduit : le C immobile, la
  phrase entière d'un coup, la frise avance, aucun fondu.
- **Hauteur fixe** : la zone de texte empile ses états dans la même case de
  grille, avec deux gabarits invisibles (la plus longue phrase de Janet et
  celle de la personne qui appelle, tirées des données) : la carte ne change
  jamais de hauteur pendant l'appel.
- **Mesure** : `ecoute_play` (premier lancement de chaque appel) et
  `ecoute_fin` (au bout), avec `metier`, `page`, `lang`, par `track()`, donc
  seulement avec l'accord. Le bloc consentement et GTM ne bougent pas.

**Exception datée — lot « design & proportions » du 11 septembre 2026, validé
par Bora le même jour.** Ce lot est un brief CSS : `bento.css` y est modifié
(logo et bouton de nav, pied de page à colonnes titrées, `aside.t-answer` des
sous-pages, tokens `--fs-*` et `--space-in/--space-out`, reveal sans opacité,
hero de l'accueil). `bento.js` y est touché sur **un seul point** : le premier
cycle de la démo d'appel démarre sur l'écran rempli (la conversation affichée),
jamais sur l'écran vide. Rien d'autre dans `bento.js` ne bouge, et la règle
ci-dessus reprend après ce lot.

**Ce que le lot a fixé, et qui se vérifie d'un `grep` ou d'une mesure :**

- **Sept tailles de fonte, trois interlignes, rien en dur** : `--fs-display`
  (h1 de l'accueil, grands nombres), `--fs-h1` (h1 des sous-pages, titres de
  chapitre `.fs-head h2`), `--fs-h2`, `--fs-h3` (24), `--fs-body` (17),
  `--fs-small` (14), `--fs-label` (12, capitales espacées seulement) ;
  `--lh-tight`, `--lh-heading`, `--lh-body`. À 1440 l'accueil rend exactement
  12 · 14 · 17 · 24 · 40 · 56 · 72 ; `grep -cE 'font-size:[0-9.]+px' bento.css`
  rend 1 (l'exception mesurée de `.day-blk span` sous 760 px). Aucune phrase
  sous 14 px ; `.it` est à `1em`.
- **Deux espacements** : `--space-in` (96 px, entre blocs d'un même chapitre,
  classe `.sec-in`, bandes `.cine` et ce qui les suit) et `--space-out`
  (200 px, entre chapitres) ; 64 / 120 sous 720 px. `--secgap` n'existe plus.
- **Le bouton d'appel** : un seul balisage, `<span class="cta-l">` (libellé
  long) / `<span class="cta-s">` (court), bascule par container query sous
  640 px de conteneur ; le qualificatif `<span class="cta-q">` vit dans la
  ligne `.proof`, avant le numéro. Plus de sous-ligne.
- **Le héro des sous-pages** : 7 colonnes + `aside.t-answer` (« Sur cette
  page », trois liens d'ancre vers les H2, ids `s-…` posés sur les H2) sur les
  pages sans démo ; 8 + 4 avec démo étirée. Le générateur est dans l'historique
  du lot (phase 3).
- **Les apparitions** : état de repos visible, `translateY(12px) → 0` en
  400 ms (`--ease-reveal`), **aucune opacité animée** au-dessus de la ligne de
  flottaison ; les tracés qui se dessinent restent.
- **Pas de numéro d'eyebrow** (`.kick > b` numérique) ; seuls les étapes
  d'installation et le diagnostic de la page prix gardent leurs chiffres.
  **Depuis le 23/11/2026 (décision de Bora), le parcours d'un appel n'a plus
  de chiffres** : ni « 1 · » dans le téléphone de la scène, ni compteur dans
  sa liste, ni grand chiffre sur les cartes de « Comment ça marche »
  (`ol.steps`) ; un point orange de 8 px, aligné sur la première ligne.
- **Tuiles métiers** : quatre par rangée, `aspect-ratio 3/4`, duotone par
  `filter` sur une image **qui ne bouge plus** (le zoom au survol a disparu :
  un filtre sur un élément animé est interdit), carrousel `scroll-snap` sous
  720 px.
- **`/en/pricing.html`** existe (traduction de `prix.html`), hreflang
  réciproques avec `prix.html` et `nl/prijzen.html`, « Pricing » dans la nav EN.

**Exception datée — lot « héro mobile » du 12 septembre 2026, demandé par Bora
le même jour.** Second brief CSS, limité au premier écran des trois accueils
sous 720 px. `bento.css` y est modifié (blocs `@media(max-width:720px)` et
`@media(max-width:480px)`, plus le fond du bandeau cookies en barre basse) ;
`index.html`, `nl/index.html` et `en/index.html` gagnent un
`<span class="kick-geo">` autour du pays dans l'accroche de marque. `bento.js`
y est touché sur **un seul point**, le second depuis le début : le bandeau
cookies publie sa hauteur dans `--cbanner-h` et la retire au clic. Le
consentement et le chargement de GTM ne bougent pas d'une ligne. La règle du
haut reprend après ce lot.

Ce que le lot a fixé, et qui se mesure (harnais Chromium à 393 × 730, 390 × 640
et 360 × 640, iPhone Safari, barre visible) :

- **La photo n'est plus une bande, c'est le fond du héro.** La bande de 289 px
  coupée net au menton disparaît : `.hero-jwrap` passe en `position:absolute`
  sur toute la largeur, au rapport de la source (`aspect-ratio:864/1100`) pour
  que le visage entre en entier, et le texte se pose dessus (`.hero-in` en
  `z-index:1`).
- **Aucune arête.** Le bas du portrait se dissout par masque (opaque jusqu'à
  56 %, transparent à 88 %) **et** le voile finit en `rgba(7,10,20,0)` à 100 %
  après être passé par `var(--bg)` à 88 % : le fond de page, aurore comprise,
  reprend la main sans marche. Mesuré : le plus grand saut de luminance d'une
  ligne à la suivante sous la nav tombe de **0,027 à 0,0015** (× 17).
- **L'accroche tient sur une ligne.** Le pays est dans un
  `<span class="kick-geo">` masqué sous 720 px ; il reste « Celya · secrétariat
  téléphonique IA » (NL « Celya · AI-telefoonsecretariaat », EN « Celya · AI
  phone answering »). `.kick` sous 720 px : `line-height:1.4`,
  `align-items:center` (le symbole se centre sur la ligne), `letter-spacing`
  ramené à `.08em`, `gap:8px`. La dérogation `.kick-brand span{white-space:
  normal}` n'a plus lieu d'être et a disparu.
- **Une seule accroche passe encore à la ligne, et sous 480 px seulement** :
  celle du chapitre métiers (`.pc-head .kick`, 45 signes en casse normale à
  14 px), qui débordait le document de 4 px à 360 px — `body{overflow-x:hidden}`
  la rognait au lieu de la montrer. `white-space:normal` + `line-height:1.4`
  sous 480 px, le `letter-spacing` ne bouge pas. Vérifié :
  `document.scrollWidth == innerWidth` sur les trois accueils à 360, 390 et
  393 px, 9 cas sur 9.
- **Le h1 de l'accueil passe à `clamp(32px,8.5vw,40px)` sous 720 px** — seule
  dérogation à `--fs-display`, qui rendait 48 px et cinq lignes sur 393. Trois
  lignes en FR, deux en NL et EN.
- **Les deux boutons sont dans le premier écran.** Empilés, pleine largeur,
  `gap:12px`. Bas de « Prendre rendez-vous » : **509 px à 393 × 730** (seuil
  660) et **505 px à 360 × 640** (seuil 600) ; il était à 781 et 747.
- **Contraste** relevé sur le pixel le plus clair de la photo sous chaque bloc,
  texte masqué : accroche ≥ 5,18, h1 ≥ 7,20, paragraphe ≥ 6,07. Le seuil est
  4,5.
- **Le bandeau cookies ne recouvre plus les boutons.** Il se posait à 399 px du
  haut sur un écran de 640 (`bottom:84px`, 157 px de haut) et couvrait les deux
  boutons du héro dans 7 des 9 cas mesurés. Sous 720 px il devient une barre
  basse : `bottom:0`, pleine largeur, `border-radius:0`, bord haut seul,
  padding 12/16, message à 14 px sur deux lignes, Refuser / Accepter sur la
  ligne du message tant que 210 px lui suffisent et dessous sinon. **Hauteur
  107 px** dans huit cas sur neuf. Son fond passe de `rgba(13,18,32,.97)` à
  **`#0D1220` opaque** : en barre pleine largeur, 3 % d'un texte clair sur un
  panneau presque noir vaut quatre fois la luminance du fond, et le texte du
  dessous se lisait à travers. Même couleur, alpha à 1 — c'est la seule couleur
  que le lot déplace.
- **`--cbanner-h`** : `bento.js` publie la hauteur du bandeau sur
  `document.documentElement` à l'affichage, la met à jour sur le `onResize`
  commun et sur `document.fonts.ready`, et la retire au clic sur l'un ou
  l'autre bouton. `onResize` n'a pas de retrait : la fonction de mesure porte
  donc un drapeau et ne fait plus rien une fois le bandeau fermé — sans quoi
  elle réécrivait `--cbanner-h: 0px` sur un nœud détaché à chaque
  redimensionnement. Sous 720 px le héro rend `padding-bottom:calc(12px +
  var(--cbanner-h,0px))`. **Attention à ce que cette variable fait et ne fait
  pas** : le bandeau est `position:fixed`, le padding du héro ajoute de la
  place *sous* les boutons, il ne les remonte pas. Ce qui dégage les boutons,
  c'est la barre à `bottom:0` et sa hauteur plafonnée. Mesuré, bandeau
  affiché : **aucun élément de `.cta-row` recouvert, 9 cas sur 9**, dans les
  trois langues et aux trois tailles.
- **Reste ouvert** : en français à 360 px le message tient sur 3 lignes et le
  bandeau fait 126 px, au-dessus du plafond de 112. Le texte déroulé mesure
  796 px et il en faudrait 656 pour deux lignes — aucun réglage de gouttière ne
  comble 140 px, seule la formulation le peut. Le néerlandais passe à 1 px
  près (658 pour 656) : il tient, sans marge. Aucun bouton n'est recouvert dans
  ni l'un ni l'autre cas.
- Le budget de rendu tient : aucun `backdrop-filter` ni `will-change` ajouté,
  aucun `filter:` sur un élément qui bouge, aucun écouteur nouveau (le bandeau
  passe par le `onResize` commun).

## Les prix dans le SEO et pour les assistants IA (lot du 28 novembre 2026)

Demande de Bora du 28/11/2026. Tout passe par le générateur, rien n'est écrit
page par page ni en dur :

- **JSON-LD** (`_src/lib/jsonld.mjs`, appelé par `render()` après les jetons) :
  chaque nœud `Service` reçoit `offers`, un `AggregateOffer` (lowPrice et
  highPrice de la grille, `offerCount`, EUR, `url` = la page prix de la
  langue). **« Hors TVA » ne s'écrit que dans une `priceSpecification`**
  (décision de Bora du 28/11/2026, zéro avertissement au validateur
  schema.org) : celle de l'`AggregateOffer` (`UnitPriceSpecification`,
  minPrice / maxPrice, `MON`, `valueAddedTaxIncluded: false`) et celle de
  chaque `Offer`, jamais sur une offre elle-même. Sur `prix.html`,
  `nl/prijzen.html` et `en/pricing.html`, les trois `Offer` déjà écrites
  passent dans cet `AggregateOffer`, avec une `description` (minutes, « pour », contenu de la
  carte, textes de `data/offre.json`) et une `url` vers la carte
  (`#formule-<id>`, id posé par `priceCards(c, { anchors: true })`). L'
  `Organization` reçoit `sameAs` (Instagram, TikTok ; pas de Facebook tant que
  son lien n'est pas dans le pied de page). Le JSON-LD ressort à la même mise
  en forme qu'avant : une page sans `Service` ne change que par `sameAs`.
- **Aucun `Service` ne porte `availableLanguage` ni `inLanguage`** (décision
  de Bora du 28/11/2026 : schema.org ne les connaît pas sur un `Service`,
  avertissements du validateur). Retirés des sources des 35 pages. La langue
  reste dite par le texte, le `WebSite` / `WebPage` et l'`availableLanguage`
  du `contactPoint` de l'`Organization`, qui ne bouge pas.
  `tests/prix-seo.mjs` échoue si l'une revient ou si le `contactPoint` perd la
  sienne. Validateur schema.org au 28/11/2026 : 0 erreur, 0 avertissement sur
  les 35 pages `Service`.
- **`/llms.txt`** est écrit par `node _src/build.mjs` (`_src/lib/llms.mjs`)
  depuis `data/offre.json`, et `--check` le compare comme une page. Ne pas
  l'éditer à la main.
- **Meta description des trois accueils** : « dès … HT par mois » par le jeton
  `{{offre.min_eur}}`, sous 158 caractères (`check.py`).
- **Sitemap** : chaque URL porte `<lastmod>`, la date du dernier commit qui a
  touché la page, ou la date du jour si elle a changé depuis.
- **`tests/prix-seo.mjs`** échoue sur tout montant en euros hors grille (texte
  et JSON-LD, listes et plages lues nombre par nombre ; les montants qui ne
  sont pas des prix de Celya sont listés page par page avec leur raison dans
  `HORS_GRILLE`), sur un `Service` sans `offers` et sur une page prix
  incomplète. `--mutants` vérifie qu'il crie sur une copie cassée.

## Budget de rendu (lot performance du 5 septembre 2026)

Le site n'est pas lourd, il était occupé : la décoration saturait le GPU et le
thread principal (page qui figeait Chrome, INP dégradé). Les règles qui en
sortent tiennent en cinq lignes et se vérifient d'un `grep` :

- `backdrop-filter` : **2 occurrences maximum** dans `bento.css` — la nav
  (`header.top`) et le menu déroulant (`.drop-panel`). Le troisième, le panneau
  du héro (`.hero-demo`), a disparu le 11 septembre 2026 : la vignette vidéo a
  pris sa place dans le héro de l'accueil, sans flou. Partout ailleurs, le verre
  dépoli est un fond `var(--glass)` (`rgba(14,20,38,.86)`) plus la bordure
  `--line`.
- **aucun `filter:` sur un élément qui bouge.** Le flou de l'aurore est calculé
  dans le canvas par `bento.js`, pas par le compositeur.
- **rien ne s'anime hors écran** : `bento.js` pose `.anim-off` sur chaque bloc
  sorti du viewport et sur chaque élément qui porte une animation ; le CSS met
  ses animations en pause. Vérifiable via `document.getAnimations()`.
- une seule boucle `requestAnimationFrame` (`RAF()`), un seul écouteur scroll
  et un seul resize (`onScroll` / `onResize`) ; **aucune mesure de mise en page
  dans une boucle** — passer par `vrect()` / `drect()`, qui sont en cache.
- `will-change` : **un seul élément**, le grain `body::after` (`.hero-demo`
  portait le second, il n'existe plus). Pas plus sans mesure.

Une animation qui change `height`, `box-shadow` ou `background-position`
repeint à chaque image : préférer `transform` / `opacity`, ou l'accepter en
connaissance de cause (le dégradé qui glisse sur les mots, `gpan`, l'est).

## Deux pièges du dépôt

- Le JSON-LD est en `@graph` : toujours le traiter comme tel.
- Neuf URL sont en 410 via `vercel.json` → `/api/gone`. **Ne jamais les lier.**

## Vérifications avant commit

```
python3 check.py     # h1 unique, title <= 60, desc 70-158, canonical,
                     # JSON-LD, FAQPage == texte visible, liens morts, 410
python3 sitemap.py
node sweep.js        # Chromium 360, 390, 768, 1280 et 1440 px, pages FR
node sweep_nl.js     # idem, pages NL
node sweep_en.js     # idem, pages EN (ajouté le 14/11/2026)
node .claude/hooks/verif-seo.js <fichiers>
node _src/build.mjs --check          # les pages publiées == ce que produit le générateur
node tests/seo-avant-apres.mjs       # title, description, H1, H2, FAQ, hreflang, @graph vs origin/main
node tests/offre.mjs                 # aucun montant ni durée d'essai hors data/offre.json, plus d'ancienne grille ni d'essai de 30 jours
node tests/tailles.mjs               # 12 px (libellés) / 14 px (phrases) minimum
node tests/heros.mjs                 # premier écran, contraste sur la vidéo, pause, poids (accueils + LP)
node tests/formulaire.mjs            # formulaire démo (facultatif replié, 23/11), UTM, dataLayer, barre mobile
node tests/budget-rendu.mjs          # backdrop-filter, will-change, keyframes, rAF, écouteurs
node tests/consentement.mjs          # bloc consentement + GTM identique à l'octet (hors texte du message, 17/11/2026)
node tests/migration.mjs             # toute page servie sur le nouveau gabarit (16/11/2026)
node tests/texte-conserve.mjs        # aucun paragraphe perdu par la migration
node tests/outils.mjs                # modèles, check-lists, grilles, calculateurs répondent
node tests/scene.mjs                 # la scène : placement, textes, pause, mouvement réduit, aucun chiffre, pilotée au défilement (23/11)
node tests/telephones.mjs            # un seul cadre de téléphone (l'iPhone), aucun .phone plat ni « Exemple », rien de coupé (02/12)
node tests/telephones.mjs --mutants  # chaque vérification ci-dessus crie sur une copie cassée
node tests/lp.mjs                    # pages d'atterrissage : ordre (23/11), pastille, formulaire, carrousel des prix, barre mobile, photo garages, réassurance, aucune date figée (02/12)
node tests/dates.mjs                 # chaque jour de la semaine correspond à sa date (2026 par défaut)
node tests/attribution.mjs           # UTM / gclid / fbclid / placement : session sans accord, 90 jours après « Accepter », rien après « Refuser » ; ce que web-lead reçoit pour Meta (10/12)
node tests/tiret-long.mjs            # aucun tiret long dans les fichiers servis, _src/ et data/ (19/11/2026)
node tests/acces-app.mjs             # Se connecter / Essai gratuit, menu mobile (23/11) : liens, ordre, cadre, fermeture, événements
node tests/acces-app.mjs --mutants   # chaque vérification ci-dessus crie sur une copie cassée
node tests/prix-seo.mjs              # aucun montant hors grille (texte, JSON-LD, llms.txt), offers sur chaque Service (28/11/2026)
node tests/prix-seo.mjs --mutants    # chaque vérification ci-dessus crie sur une copie cassée
node tests/accueil-28-11.mjs         # accueils du 28/11/2026 : carte du héros, métiers, onglets WhatsApp, barre d'accès rapide, bande des étapes, rien ne dépasse, H1/H2
node tests/accueil-28-11.mjs --mutants  # chaque vérification ci-dessus crie sur une copie cassée
node tests/ecoute.mjs                # bloc « Écoutez-la » (13/12/2026) : place, données et mp3, chargement au clic, bouton, métier, frise, hauteur fixe, cadre, clavier, mesure
node tests/ecoute.mjs --mutants       # chaque vérification ci-dessus crie sur une copie cassée
```

**Le générateur (lot du 14/11/2026).** Les pages migrées ne s'éditent plus à
la main : leur source est `_src/pages/<chemin>.html`, les composants dans
`_src/components/`, les gabarits dans `_src/layouts/`, les données dans
`data/`. `node _src/build.mjs` réécrit les pages aux mêmes URL. Ne jamais
relancer un outil d'extraction de `_src/tools/` sur une page déjà générée : il
lit la page publiée, et l'ancienne n'existe plus que dans git.

Le faux positif connu de `contact.html` (le champ honeypot hors écran) est à
ignorer définitivement.

## Déploiement

**Le dépôt est relié à Vercel par l'intégration Git** (app Vercel for GitHub,
projet `celya-website`, équipe `bora`). Vérifié le 12 septembre 2026 sur
l'historique du projet : le seul déploiement Production est « Merge pull
request #26 », branche `main`, source Git. **`vercel --prod` n'est jamais
lancé.**

**Donc : fusionner vers `main` met en production, tout seul, dans la minute.**
Il n'y a pas de seconde étape, pas de garde-fou, pas de fenêtre pour se
raviser. Trois conséquences, dans cet ordre :

1. **Rien ne se fusionne sans que la prévisualisation ait été validée.** Chaque
   PR reçoit son déploiement de prévisualisation (le commentaire de
   `vercel[bot]` en porte l'URL) : c'est là que le travail se regarde, sur le
   vrai rendu et sur un vrai téléphone. La fusion vient après, jamais avant.
2. **Claude ne fusionne jamais.** Ouvrir la PR, oui ; la fusionner
   reviendrait à déployer. C'est Bora qui fusionne.
3. Le sitemap se resoumet dans la Search Console après coup, quand les URL
   ont bougé.

**Claude ne déploie jamais** — ce qui, ici, veut dire : ne pousse jamais sur
`main` et ne fusionne jamais une PR.
