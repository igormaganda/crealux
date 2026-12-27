# Brief design — Front & Backoffice Créalux Studio

**Pour** : équipe d'agents IA de design (UI/UX, maquettes haute fidélité)
**Produit** : Créalux Studio — SaaS de studio de marque et de contenu externalisé (mobile-first)
**Référence de design imposée** : **AdsGoo** (studio de génération de publicités) —
<https://adsgoo.laravelbeginner.net/>
**Date** : décembre 2026 · **Version** : 2.0 (remplace la v1 base Scru)

---

## 1. Mission en une phrase

Concevoir **l'ensemble des écrans de la plateforme Créalux** — vitrine publique (front), espace membre client, backoffice staff/admin — en transposant le **langage visuel d'AdsGoo** (studio technique éditorial : page quasi noire, filets fins, accent orange « live », monospace pour les données, bouton primaire inversé, typographie compacte) au produit Créalux, sans jamais casser les règles produit décrites en section 4.

**Ce que vous ne faites pas** : le design des *visuels générés pour les clients* (ceux-là suivent la charte du client, appliquée par un moteur déterministe — voir §4.2). Vous designez **l'interface Créalux elle-même**.

---

## 2. Contexte produit (à connaître avant de dessiner)

- **Qu'est-ce que Créalux** : un « studio de marque et de contenu externalisé » en abonnement. Le client (créatrice beauté, styliste, association, commerce) configure sa marque une fois ; la plateforme génère contenus brandés, planning éditorial ancré sur des dates réelles locales (Tabaski, Korité, journée des dons…), et publie sur les réseaux après validation humaine.
- **4 verticals = 4 landing pages** : Beauté · Mode & créateurs · Associations · Commerces & services. Chaque vertical a sa grille tarifaire (12 combinaisons au total : 3 packs × 4 secteurs), ses presets éditoriaux, ses marronniers.
- **Cible géo** : Dakar, Abidjan, Ouaga, diaspora FR/BE. Langue : **français** (MVP). Devises : **€ et FCFA** affichées ensemble. Fuseaux : Dakar/Abidjan/Paris.
- **Utilisateur type** : gère tout **depuis son téléphone**, pas de compétence graphique, budget serré. Le mobile n'est pas une déclinaison : c'est l'écran principal (375 px d'abord).
- **Prix d'appel** : 19 €/mois (associations) à 49 € (marché), payable par Stripe **et** Mobile Money (Wave/Orange Money) — sans carte bancaire.

---

## 3. Référence de design : analyse AdsGoo

Le site a été analysé (HTML complet + CSS compilés, variables de thème `--ag-*`). Les valeurs ci-dessous sont **extraites du site**, pas estimées. Vous les adoptez comme base du design system Créalux (§5), sauf adaptation de marque explicitement notée.

### 3.1 Palette extraite

| Rôle | Variable | Valeur (mode sombre) | Valeur (mode clair) | Usage constaté |
|---|---|---|---|---|
| **Fond de page** | `--ag-page` | `#0B0C0E` | `#F6F6F5` | page entière, quasi-noir mat |
| Accent **« live »** | `--ag-live` | `#FF6A2B` | `#E8561D` | l'accent de marque — orange vif, utilisé avec parcimonie |
| Accent drapeau / alerte | `--ag-flag` | `#F5A524` | — | ambre, signaux ponctuels |
| Filet | `--ag-hair` | `rgba(255,255,255,.08)` | `rgba(17,17,19,.09)` | bordures de 1 px qui structurent tout |
| Filet renforcé | `--ag-hair-strong` | `rgba(255,255,255,.14)` | `rgba(17,17,19,.16)` | bordures de champs et boutons fantômes |
| Survol | `--ag-hover` | `#222328` | `#E9E9E6` | états hover des surfaces |
| Panneau | `--ag-panel` | `#121214` | `#F2F2F3` | cartes, formulaires héro |
| Terracotta (dégradés visuels) | — | `#C2622D` | — | dégradés d'illustration, jamais pour du texte |
| Crème (illustrations) | — | `#F5EFE7` | — | visuels d'illustration |

**Neutres d'encre** : texte principal `#FAFAFA` sur sombre / `#111113` sur clair ; atténué `#A8A29E` sur sombre.

**Signature du site** : aucune ombre portée, aucun fond coloré plein — la hiérarchie vient des **filets 1 px** (hairlines), du contraste encre/page et de l'orange réservé aux moments d'action. Le mode sombre est le thème par défaut ; un switcher clair/sombre existe (`--ag-page` et `--ag-live` changent de valeur, la structure ne change pas).

### 3.2 Typographie

| Élément | Valeur extraite |
|---|---|
| Police **sans** | **Geist Variable** (400–600) — tout le texte courant |
| Police **mono** | **Geist Mono Variable** (`--ag-mono`) — labels techniques, prix, compteurs, données, code |
| H1 héro | `clamp(2.5rem, 5.2vw, 4rem)` (40 → 64 px), **lignes courtes empilées** : « Paste a link. / Get ads that sell. » |
| Titres de section | 24–32 px |
| Corps | 13–15 px (densité éditoriale assumée) ; légendes 12 px |
| Interlettrage | `-0.01em` sur boutons et titres |

### 3.3 Composants et formes

| Composant | Spécification extraite |
|---|---|
| **Bouton primaire** `.ag-btn` | **inversé** : fond = couleur d'encre (`#FAFAFA`), texte = couleur de page (`#0B0C0E`) — pas d'orange plein |
| **Bouton fantôme** `.ag-btn-ghost` | fond transparent, bordure 1 px `--ag-hair-strong`, hauteur 44 px (2.75 rem), padding horizontal 1.1 rem, 15 px / graisse 520, radius 8 px |
| CTA navigation | pill `rounded-full`, hauteur 36 px, même inversion |
| Rayons | chips et pills : `rounded-full` (159 usages) · boutons : 8 px · panneaux : 10–14 px · formulaire héro : `rounded-xl` |
| **Aucune ombre** | la séparation est faite par les filets, jamais par des ombres |
| Transition | `--ag-ease: cubic-bezier(.2,.7,.2,1)`, durées .18 s |
| Gouttière page | `--ag-gutter: clamp(16px, 4vw, 24px)` |

### 3.4 Structure de la page (ordre des sections)

1. Nav minimale : Site · Create · Tools + CTA pill « Start »
2. **Héro avec formulaire intégré** : titre empilé 2 lignes + carte-formulaire à filet (champ « coller un lien » + bouton) — l'action est dans le hero, pas sous
3. Galerie de résultats finis (« Finished ads, ready for the feed ») avec lecteurs vidéo
4. Processus en avant/après (« Seven hand-offs, or… ») avec onglets Before/After
5. Démonstrateurs à onglets (éditeur : hooks, styles boxed/bubble…)
6. Recherche / analyse (formulaire à bordure fine dans la page)
7. Localisation (« One ad, in 16 languages »)
8. Cloisonnement client / marque (« Every client, kept apart and on brand »)
9. Agents avec budget (« within a budget you set ») + onglets MCP/REST, transcripts
10. **Tarifs « Everything an ad needs, counted »** — compteur en mono, grille à filets
11. FAQ (Questions)
12. Closing CTA + footer asymétrique

**À retenir du site** : chaque section raconte **une seule idée produit** avec sa démonstration interactive ; les données (prix, compteurs, statuts) sont toujours en **mono** ; la page respire par les filets et l'encre, pas par la couleur.

---

## 4. Règles produit NON NÉGOCIABLES (le design doit les rendre visibles)

Ces règles viennent du cahier des charges. Toute maquette qui les contredit sera refusée.

### 4.1 Transparence « honest-state »

- **Jamais d'état simulé** : un connecteur réseau non connecté s'affiche comme non connecté (avec la raison), jamais comme actif. Une génération en repli déterministe s'affiche comme telle.
- Chaque suggestion de planning affiche **sa source** (fête nationale, journée mondiale, événement déclaré par le client…) — en **Geist Mono**, c'est le rôle naturel de cette police.
- Prix affiché = prix payé, en € **et** FCFA — les deux devises toujours côte à côte, en mono.

### 4.2 Validation humaine avant publication

- **Aucun contenu publié sans validation traçable** : l'espace membre doit rendre cette étape omniprésente et valorisante (pas un simple lien « valider »). Statuts visibles : brouillon → en attente de validation → validé → programmé → publié / échec.
- Les visuels générés portent la **charte du client**, pas celle de Créalux. Les maquettes d'exemples de visuels doivent donc être neutres (placeholder générique), la charte Créalux reste celle de l'interface.

### 4.3 Mobile-first, données locales

- Conception à **375 px d'abord**, puis tablette, puis desktop (max-width contenu ~1200 px).
- Toutes les dates/heures sont pensées pour des fuseaux Dakar/Abidjan/Paris (mention du fuseau quand une heure de publication est affichée — en mono).
- Le français est la langue de toutes les maquettes (labels, boutons, exemples réalistes : « Boutique Teranga », « Maison Karité »…).
- **Afro-représentation** : les photos d'illustration des maquettes (personnes, univers) doivent être afro-représentatives — c'est un positionnement produit, pas une option.

### 4.4 Accessibilité & performance (chiffres du CDC)

- Contrastes **AA** minimum sur tous les textes (attention : l'orange `#FF6A2B` ne sert **jamais** de couleur de texte courant — voir annexe).
- Zones tactiles ≥ 44 × 44 px (la hauteur de bouton extraite le garantit : 44 px).
- Landing pages : **LCP < 1,5 s** mobile → pas d'image héro > 200 Ko, pas de carrousel bloquant ; le mode sombre est un fond plat, il ne coûte rien.
- Écrans app : **< 3 s** sur mobile moyen ; états de chargement dessinés (skeletons à filets), jamais d'écran blanc.

---

## 5. Design system Créalux v3 (transposition d'AdsGoo)

### 5.1 Thème : dualité sombre / clair par zone du produit

AdsGoo vit en sombre avec un switcher. Créalux transpose en **attribuant un thème par zone**, mêmes tokens :

| Zone | Thème | Raison |
|---|---|---|
| Vitrine + landing pages | **Sombre** `#0B0C0E` | impact de marque, positionnement studio premium |
| Espace membre | **Clair** `#F6F6F5` | lecture prolongée de données, plein soleil, appareils bas de gamme |
| Backoffice | **Clair** `#F6F6F5` | tableaux, audit, journées complètes |

Le design system est construit en **paires de tokens sombre/clair** (comme `--ag-*` d'AdsGoo) : même composant, deux valeurs, aucune structure différente.

### 5.2 Tokens de couleur — mapping depuis l'existant

| Rôle | Token | Sombre | Clair | Issu de |
|---|---|---|---|---|
| Fond de page | `--page` | `#0B0C0E` | `#F6F6F5` | AdsGoo `--ag-page` |
| Panneau / carte | `--panel` | `#121214` | `#FFFFFF` | AdsGoo panel (blanc en clair pour les surfaces de travail) |
| Filet | `--hair` | `rgba(255,255,255,.08)` | `rgba(17,17,19,.09)` | AdsGoo |
| Filet renforcé | `--hair-strong` | `rgba(255,255,255,.14)` | `rgba(17,17,19,.16)` | AdsGoo |
| Survol | `--hover` | `#222328` | `#E9E9E6` | AdsGoo |
| Encre | `--ink` | `#FAFAFA` | `#111113` | AdsGoo |
| Encre atténuée | `--muted` | `#A8A29E` | `#5B5A56` | AdsGoo + Créalux |
| **Accent live** (actions, progression) | `--live` | `#FF6A2B` | `#E8561D` | AdsGoo — **remplace le lime Créalux `#D5FE38`** |
| Alerte / quota épuisé | `--flag` | `#F5A524` | `#B45309` | AdsGoo amber, assombri en clair |
| Erreur / validation refusée | `--danger` | `#FF8A7A` | `#841B31` | **bordeaux Créalux conservé en clair** (lisibilité), variante éclaircie en sombre |
| Terracotta (dégradés d'illustration uniquement) | — | `#C2622D` | — | AdsGoo |

**Verticals** : aucune teinte sectorielle — le cloisonnement visuel se fait par **filets et libellés mono** (ex. `BEAUTÉ`), pas par des couleurs de section. Si une signalétique sectorielle s'avère nécessaire, elle reste un point d'accent `--live` + libellé mono, jamais un fond.

**L'orange `#FF6A2B` est un accent, pas une couleur de surface** : boutons secondaires, indicateurs live, points de progression, liens actifs. Les fonds restent encre/page/panneau.

### 5.3 Typographie

- **Sans : Geist Variable** (400/500/600) — textes, navigation, boutons.
- **Mono : Geist Mono Variable** — prix €/FCFA, dates/heures/fuseaux, quotas, statuts de publication, sources d'événements, identifiants d'audit. Cette police est le langage de l'honnêteté produit : tout ce qui est **comptable ou vérifiable** est en mono.
- Échelle de référence (desktop, déclinée en `clamp()`) : H1 `clamp(2.5rem, 5.2vw, 4rem)` lignes courtes empilées · H2 28–32 px · H3 20 px · sur-titre mono 12–13 px uppercase · corps 15 px (13 px minimum en compact) · légende 12 px. Interlettrage `-0.01em` sur titres et boutons.
- Aucune police décorative. L'expressivité vient de l'empilement des lignes du H1 et du mono, pas d'un caractère fantaisie.

### 5.4 Composants (spécifications imposées)

- **Bouton primaire** : **inversé** — fond `--ink`, texte `--page`, radius 8 px, hauteur 44 px (36 px en nav), 15 px / graisse 520. C'est le CTA « Commencer », « Valider », « Publier ».
- **Bouton fantôme** : bordure 1 px `--hair-strong`, texte `--ink`, mêmes dimensions ; état hover : fond `--hover`.
- **Bouton live** (rare) : bordure 1 px `--live` + texte `--live`, pour les actions en cours de série (ex. « Arrêter la génération »). Interdit en fond orange plein.
- **Cartes** : fond `--panel`, filet 1 px `--hair`, radius 10–14 px, **aucune ombre** ; mise en avant = filet `--hair-strong` + libellé mono, jamais une couleur de fond.
- **Chips/statuts** : pill `rounded-full`, 12 px mono uppercase ; statuts : brouillon (filet, texte `--muted`), en attente (`--flag` bordure et texte), validé (`--live`), programmé (fond `--ink`, texte `--page`), publié (point `--live` + check), échec (`--danger`).
- **Formulaires** : champs 44 px, radius 8 px, bordure `--hair-strong` (focus : bordure `--live`), labels au-dessus en 13 px (jamais en placeholder seul), données saisies en mono (montants, @pseudos, dates). Le **formulaire héro des landings suit le pattern AdsGoo** : carte à filet intégrée au hero, champ + bouton sur une ligne.
- **Tableaux** (backoffice) : lignes 48 px, séparées par filets `--hair` (pas de zébrures), en-tête mono 11–12 px uppercase, données chiffrées en mono ; mobile = cartes empilées à filets, jamais de scroll horizontal de page (scroll interne au conteneur).
- **Navigation app** : barre supérieure à filet bas + tab bar mobile 5 entrées max (Accueil · Créer · Planning · Réseaux · Compte), item actif = point `--live` + libellé encre, les autres en `--muted`.
- **Icônes** : ligne fine (Lucide ou équivalent), 16/20/24 px, trait 1.5 px, couleur `--ink` ou `--muted`.
- **Transitions** : `cubic-bezier(.2,.7,.2,1)`, 0.18 s, sur couleurs et filets uniquement — jamais de mouvement de bloc.

### 5.5 Ce qui change par rapport au site de référence

- AdsGoo est un site vitrine : vous adaptez son langage **à une application de travail** (formulaires longs, tableaux, statuts, files). Le mode clair devient le thème de travail de l'app et du backoffice (voir 5.1).
- Le hero « collez un lien » d'AdsGoo devient chez Créalux un hero à **choix de secteur** : 4 tuiles mono (BEAUTÉ / MODE / ASSOCIATIONS / COMMERCES) dans la carte-formulaire — le vertical capté à l'entrée pilote toute la suite produit.
- Les dégradés terracotta/crème d'AdsGoo restent **réservés aux vignettes d'illustration des visuels générés**, jamais à l'interface.

---

## 6. FRONT VITRINE — inventaire des écrans

Structure des pages **calquée sur AdsGoo** : sections pleine largeur séparées par filets, une idée par section, démonstration intégrée, prix en mono.

### 6.1 Accueil générique `/`
1. Nav minimale : Créalux + 4 secteurs + Tarifs + connexion + CTA pill « Commencer ».
2. **Hero à formulaire** : titre empilé 2–3 lignes (« Votre studio de marque. / Externalisé, en abonnement. ») + carte-formulaire : choix du secteur (4 tuiles mono) + bouton primaire inversé « Commencer ».
3. « Comment ça marche » : 4 étapes numérotées en mono (01 Kit → 02 Marronniers → 03 Validation → 04 Publication), séparées par filets.
4. Avant/après à onglets (pattern AdsGoo « Seven hand-offs ») : **« Sept allers-retours avec l'agence — ou Créalux »** : onglet A (processus agence : 500 K FCFA, délais, allers-retours) / onglet B (Créalux : kit appliqué, dates locales, validation en 2 clics).
5. Galerie de visuels finis (mockups de posts publiés, afro-représentatifs), légendes mono avec canal + date.
6. Les 4 verticals : grille à filets, libellé mono par secteur, promesse en une ligne.
7. Programme fondateurs : 20 places à −30 %, compteur en mono.
8. Tarifs (raccourci vers le registre) + FAQ à accordéons à filets.
9. Footer asymétrique (pattern AdsGoo : colonne marque étroite + large colonne liens).

### 6.2 Landing vertical × 4 `/beaute` `/mode` `/associations` `/commerces`
Même squelette que 6.1, avec :
1. Hero à message sectoriel exact (ex. Beauté : « Votre marque publiée aussi souvent que vous créez : lancement, rituel, avis clientes ») + carte-formulaire pré-remplie sur le secteur.
2. **Vitrine** : 3 exemples de visuels générés du secteur (mockups de posts — afro-représentatifs), légende mono `CAROUSSEL · 1:1 · IG`.
3. Marronniers sectoriels : frise à filets des 10 dates clés (ex. Mode = Tabaski, Black Friday, rentrée collections…), dates en mono, source affichée.
4. Grille tarifaire du secteur : 3 packs en cartes à filets, **prix en mono € + FCFA sur deux lignes**, quotas comptés ligne à ligne (pattern « Everything…, counted » d'AdsGoo) ; le pack du milieu porte le filet renforcé + libellé mono `POPULAIRE`.
5. Démonstrateur à onglets du flux sectoriel (ex. Associations : appel aux dons → convocation AG → remerciements).
6. Témoignage (photo + nom + ville) + FAQ courte.
7. **Le CTA d'inscription retient le vertical** (URL taguée) — le bouton dit « Commencer — Beauté ».

### 6.3 Registre des plans `/registre`
Tableau à filets des 12 combinaisons (4 secteurs × 3 packs) : secteur, formule, prix € et FCFA en mono, posts/mois, réseaux. Mobile : cartes groupées par secteur. Note programme fondateurs visible.

### 6.4 Checkout `/checkout/[vertical]/[pack]` + confirmation
- Récap pack : prix en mono, € et FCFA côte à côte, mention « prix affiché = prix payé ».
- Choix du moyen de paiement : Stripe (€, carte) **ou** Mobile Money (FCFA — Wave/Orange Money) — deux blocs à filets équivalents, aucun privilège visuel.
- États : chargement webhook (skeleton à filets), succès (check `--live`, prochaines étapes : kit de marque), échec (message + bouton réessayer, jamais de perte du panier).

---

## 7. ESPACE MEMBRE — inventaire des écrans (mobile-first)

Thème clair, surfaces blanches à filets, données en mono. C'est un **outil de travail** : hiérarchie claire, statuts omniprésents, aucune décoration qui bruit.

### 7.1 Connexion / inscription
2 onglets ; inscription = email + mot de passe + pays + secteur (pré-rempli si arrivé d'une landing). Message anti-énumération unique (design : message d'état standardisé, pas d'indices).

### 7.2 Tableau de bord
- Carte d'activation : kit → première validation → première publication — progression par points `--live` sur filet (le « funnel » rendu motivant).
- Quota du mois en mono (12 / 20 publications), statut abonnement, prochains rendez-vous du planning (3 dates, fuseau affiché).
- Raccourcis : terminer le kit, valider en attente, ajouter un événement.

### 7.3 Kit de marque
- **Parcours guidé 3 étapes** (première fois) : identité (nom, ville, pays, fuseau) → charte (couleurs, police, ton) → logo (upload PNG/JPEG ou monogramme). Stepper à filets, sauvegarde à chaque étape.
- **État finalisé** : carte « Charte v{n} » (nuancier à filets, police, ton, logo) + bouton « Modifier » ; l'éditeur s'ouvre en place, l'enregistrement crée une version — l'historique des versions est visible et sélectionnable (numéros en mono).
- **Bibliothèque de la marque** : grille de vignettes (logo, photos), upload (2 Mo, PNG/JPEG), suppression, badge origine/licence en mono ; vide = état vide explicite avec CTA.

### 7.4 Marronniers
Grille de visuels (les 10 de base + additionnels) : chaque carte = aperçu du visuel, statut pill (mono), bouton valider/refuser. Vue détail plein écran mobile avec légende + hashtags copiables + export manuel.

### 7.5 Campagnes
- Liste des campagnes (nom, objectif, statut) + création guidée (brief court, ton, canal).
- Détail : rendus générés (grille), génération de copy (état affiché : `IA` ou `REPLI DÉTERMINISTE` en mono — **toujours visible**), cycle de validation, programmation (date + heure locale + fuseau + canal, en mono).

### 7.6 Planning
- **Deux vues** : liste (chronologique, cartes suggestions — motif, date mono, canal, **source**) et **agenda mensuel** (grille lundi-premier, jours séparés par filets : suggestion = texte `--muted`, acceptée = point `--flag`, programmée = point `--live` + heure mono, écartée = barrée).
- Actions : accepter / rejeter / déplacer (sélecteur de date) / ajouter un événement client (modale).
- Bandeau connecteurs (état réel par canal, raison affichée en mono).

### 7.7 Réseaux
Une carte à filets par canal (Instagram, TikTok, Facebook, LinkedIn) : état du connecteur (actif = point `--live` / en attente d'activation côté studio — avec raison en mono), compte déclaré (@pseudo + lien profil, en mono), déclaration/édition/suppression en place. Jamais de badge « connecté » décoratif.

### 7.8 Abonnement
Pack courant, prix €/FCFA en mono, quota restant, historique des paiements (montant, prestataire, statut — tableau à filets), mise à niveau/downgrade, résiliation (parcours de rétention sobre, en 1 écran).

### 7.9 Données (RGPD)
Export des données (bouton, état de préparation), suppression du compte (double confirmation, conséquences listées), consentements et journal d'audit lisible (horodatage mono).

---

## 8. BACKOFFICE — inventaire des écrans (staff + admin)

Même design system en thème clair, densité d'information supérieure, tableaux à filets maîtrisés. Navigation latérale desktop / tab bar mobile.

### 8.1 Console staff `/staff`
- **Funnel d'activation** : kit finalisé → première validation → première publication (taux par étape et par vertical, chiffres en mono).
- Publications : ventilation par canal (Instagram/TikTok/Facebook/LinkedIn), statuts temps réel, erreurs avec détail, retry.
- Coûts IA par vertical (tableau à filets : tâche, modèle, coût moyen, latence — mono).
- Incidents ouverts, file de modération.

### 8.2 Administration `/admin`
- Clients : liste filtrable (vertical, pack, pays, statut), fiche organisation (marque, charte courante + versions, équipe et rôles, abonnement, quota, journal d'audit).
- Plans : les 12 combinaisons, prix €/FCFA, quotas (édition versionnée — l'historique doit être visible).
- Presets & templates par vertical (aperçu visuel de chaque preset).
- Calendrier événementiel : base sourcée (source, pays, confiance, validité — en mono), événements clients.
- Utilisateurs & rôles (RBAC), journal d'audit global avec recherche.

### 8.3 États transverses backoffice
Chaque tableau : chargement (skeleton à filets), vide (message + action), erreur (retry), pagination. Les actions sensibles (suppression, édition prix) demandent une confirmation modale avec rappel de la règle concernée (ex. « prix affiché = prix payé : le registre sera mis à jour »).

---

## 9. Livrables attendus

1. **Maquettes haute fidélité** : desktop 1440 px + mobile 375 px pour **chaque écran** des §6, §7, §8 (les vues tablette seulement pour tableau de bord, planning agenda et backoffice).
2. **Design system** : feuille de tokens en paires sombre/clair (`--page`, `--panel`, `--hair`, `--live`, `--ink`, `--muted`, `--flag`, `--danger`, `--hover` + typographie Geist/Geist Mono + échelle clamp), bibliothèque de composants avec tous les états (défaut, hover, focus, actif, désactivé, chargement, erreur).
3. **Variantes d'états** : pour chaque écran app, au minimum vide / peuplé / erreur.
4. **Prototype cliquable** du parcours d'or mobile : landing beauté → inscription → kit → marronniers → validation → programmation.
5. **Notes d'implémentation** : polices (Geist via Google Fonts ou équivalent sous licence libre), tailles en tokens, ordre de lecture, comportements responsive (points de rupture, ce qui se replie).

Format de restitution : fichiers sources (Figma ou équivalent) + export images organisé par zone (front / espace / backoffice).

---

## 10. Anti-patterns (refus direct)

- Simuler un état (connecteur actif factice, « publié » sans validation, dates sans source).
- **Fond orange plein, section colorée, ombre portée** — les trois n'existent pas dans ce système : la hiérarchie vient des filets et de l'encre.
- Orange `#FF6A2B` en couleur de texte courant (réservé aux accents, points et bordures — voir annexe).
- Texte anglais, ou devise unique (€ sans FCFA) sur un prix ; prix hors police mono.
- Placeholder image générique non afro-représentatif sur une landing.
- Carrousel hero lourd, animation de bloc, transition > 300 ms, ou tout ce qui menace LCP < 1,5 s.
- Champ formulaire avec label en placeholder seul, zone tactile < 44 px, contraste sous AA.
- Charte du client appliquée à l'interface Créalux (les deux identités ne se mélangent jamais).
- Tableau à scroll horizontal de page (le scroll est interne au composant, version mobile en cartes).
- Dégradés terracotta/crème sur l'interface (réservés aux vignettes de visuels générés).

---

## Annexe — vérification des contrastes (paires imposées)

Avant de livrer, contrôler chaque paire en AA (≥ 4,5:1 texte normal, ≥ 3:1 grand texte) :

| Fond | Texte | Verdict attendu |
|---|---|---|
| `#0B0C0E` (page sombre) | `#FAFAFA` (encre) | OK — contraste maximal |
| `#0B0C0E` | `#A8A29E` (atténué) | à vérifier — si < AA, éclaircir vers `#C9C5BD` |
| `#F6F6F5` (page claire) | `#111113` | OK |
| `#F6F6F5` | `#E8561D` (live clair) | grand texte seulement ; texte courant → assombrir vers `#C2410C` |
| `#0B0C0E` | `#FF6A2B` (live sombre) | OK pour liens/accents ≥ 18 px ; éviter en texte courant |
| `#F5A524` (flag) | sur `#0B0C0E` | accent OK ; jamais texte courant |
| `#841B31` (danger clair) sur `#FFFFFF` | `#FFFFFF` | OK |
| `#FAFAFA` (bouton primaire) | `#0B0C0E` | OK |

Toute correction de teinte pour atteindre AA doit être documentée dans les notes d'implémentation (le token corrigé remplace la valeur extraite d'AdsGoo).
