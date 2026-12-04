<div align="center">

# Khaïma 2046 — le musée du futur

**Un musée des réussites humaines de 2006 à 2046, pensé comme une khaïma du désert : on y entre avec un billet, on y marche dans le temps avec un guide, on y sauve des souvenirs qui s'effacent, et on y laisse un mot pour l'avenir.**

### Bande-annonce : le projet en 47 secondes

[![Regarder la bande-annonce de Khaïma 2046 sur YouTube](https://img.youtube.com/vi/6SL1KhqpsaY/maxresdefault.jpg)](https://www.youtube.com/watch?v=6SL1KhqpsaY)

**[Regarder la bande-annonce sur YouTube](https://www.youtube.com/watch?v=6SL1KhqpsaY)** : l'histoire, le parcours du visiteur et comment jouer, en voix off et sous-titrée en français.

[Site en ligne](https://musee-2046-eight.vercel.app) · [Mode simple (accessible)](https://musee-2046-eight.vercel.app/simple/) · [Rapport du projet (PDF)](docs/rapport/rapport-khaima-2046.pdf) · [Défi CESI — Mascotte](#11-défi-cesi--mascotte) · [Défi BGH — Data Detective](#12-défi-bgh--data-detective) · [Documentation backend](docs/BACKEND.md)

`Next.js 16` · `TypeScript` · `Tailwind CSS v4` · `Zustand` · `React Three Fiber` · `Web Speech API` · `Supabase` · `Vercel`

**Version 2** · 15 œuvres · 6 salles · audioguide · mascotte-guide

</div>

---

## Sommaire

1. [Le projet en une minute](#1-le-projet-en-une-minute)
2. [Nouveautés de la version 2](#2-nouveautés-de-la-version-2)
3. [Réponse au sujet](#3-réponse-au-sujet)
4. [Parcours du visiteur](#4-parcours-du-visiteur)
5. [Architecture technique](#5-architecture-technique)
6. [Choix techniques et compromis](#6-choix-techniques-et-compromis)
7. [Backend : le musée vivant](#7-backend--le-musée-vivant)
8. [Qualité : performance, accessibilité, mobile, SEO](#8-qualité--performance-accessibilité-mobile-seo)
9. [Outils de mesure utilisés](#9-outils-de-mesure-utilisés)
10. [Contenu et sources](#10-contenu-et-sources)
11. [Défi CESI — Mascotte](#11-défi-cesi--mascotte)
12. [Défi BGH — Data Detective](#12-défi-bgh--data-detective)
13. [Lancer le projet](#13-lancer-le-projet)
14. [Limites connues et pistes](#14-limites-connues-et-pistes)
15. [Équipe, méthode et licence](#15-équipe-méthode-et-licence)

---

## 1. Le projet en une minute

En 2046, Mariem, ingénieure de Nouakchott, est revenue avec des souvenirs du futur. Ils s'effacent. Le visiteur entre dans la **Khaïma 2046**, prend son billet, choisit un guide et parcourt un chemin de sable qui va de **2006** (le passé, réel et sourcé) à **2046** (le futur, imaginé). En chemin, il découvre **quinze œuvres réparties en six salles**, franchit la Porte de 2026, sauve les cinq souvenirs du futur, puis signe le livre d'or : son idée pour 2046 rejoint celles des autres visiteurs, en direct. Un **audioguide** peut raconter toute la visite, et le guide choisi l'accompagne comme une **mascotte** qui aide sans jamais s'imposer.

| Ce que le visiteur fait                         | Ce que le projet démontre                                    |
| ----------------------------------------------- | ------------------------------------------------------------ |
| Prend un billet et choisit un guide             | Une expérience personnalisée sans compte ni mot de passe     |
| Choisit sa salle et marche dans un musée en 3D  | Une scène WebGL légère, chargée à la demande                 |
| Accomplit une mission (objectifs, score, temps) | De la gamification sans pression ni pénalité                 |
| Active l'audioguide                             | Une visite entièrement racontée, avec description des images |
| Règle ou fait taire son guide                   | Une mascotte d'interface utile, contextuelle et contrôlable  |
| Bascule en mode simple                          | Une version 100 % accessible, sans 3D ni animation           |
| Signe le livre d'or                             | Un backend sécurisé, en temps réel, avec modération          |

---

## 2. Nouveautés de la version 2

La version 1 était complète et en ligne. La version 2 a été développée pendant la Nuit de l'Info, en six étapes, chacune sur sa propre branche Git, testée puis fusionnée : la version 1 n'a jamais été cassée (tag `v1.0.0`).

| Étape | Nouveauté                                    | Ce qui change pour le visiteur                                                                                                                                                                                             |
| ----- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | **Expérience de la mission, mobile d'abord** | Un seul panneau ouvert à la fois ; sur téléphone, Mission et fiches s'ouvrent en feuille depuis le bas sans cacher le chemin ; message « Bravo ! … Il vous reste N objectifs » ; Porte de 2026 annoncée dans les deux sens |
| 1     | **Choix de la salle**                        | Le visiteur choisit sa première salle dès l'écran de départ ; les salles affichent trois états distincts (choisie, terminée, à faire) ; un clic amène au prochain stand non visité                                         |
| 2     | **Salle « Aventures humaines »**             | Trois réussites collectives réelles et sourcées : M-Pesa (2007), Solar Impulse 2 (2016), la première image d'un trou noir (2019)                                                                                           |
| 3     | **Audioguide du musée**                      | Un clic pour l'activer, puis chaque stand est lu quand on s'arrête devant, avec la description de l'image ; « Vous quittez… » quand on s'éloigne ; Pause, Reprendre, Couper                                                |
| 3     | **Audioguide du mode simple**                | « Écouter toute la visite » : lecture œuvre par œuvre, Précédent, Suivant, carte en cours mise en évidence, respect du filtre de salle                                                                                     |
| M     | **Mascotte-guide** (défi CESI Arras)         | Le guide choisi devient un compagnon contextuel : aide en cas d'inactivité ou d'erreur, « Me montrer le chemin », niveaux Discrète / Normale / Bavarde, mode insistant, choix mémorisé                                     |
| Fix   | **Cohérence visuelle**                       | Les stands du passé restent toujours allumés ; un souvenir du futur est sauvé dès qu'on ouvre sa fiche, par n'importe quel chemin, et la fiche l'indique : « Souvenir sauvé ! »                                            |

---

## 3. Réponse au sujet

Le sujet 2026 demande un **musée des réussites de l'humanité entre 2006 et 2046**, avec des visites guidées, des salles thématiques, des collections insolites, des expositions permanentes ou éphémères, des souvenirs du futur qui s'effacent, un musée **ouvert à toutes et tous** et l'envie de **construire l'avenir**.

| Exigence du sujet                            | Réponse dans Khaïma 2046                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Réussites de 2006 à 2046                     | 15 œuvres : 10 du passé (réelles, datées, sourcées) et 5 du futur (imaginées, signalées comme telles)                    |
| Visites guidées                              | 3 guides au choix (Mariem, Cheikh Ahmed, Nour), visite guidée, audioguide complet et mascotte-guide pendant la mission   |
| Salles thématiques                           | 6 salles : IA & Numérique, Santé, Environnement, Espace, Éducation & Société, Aventures humaines                         |
| Collections insolites, collectifs passionnés | La salle « Aventures humaines » : argent par SMS au Kenya, avion solaire, 200 chercheurs pour photographier un trou noir |
| « Vos souvenirs du futur s'effacent »        | Les stands du futur sont gris et effacés : le visiteur doit les sauver un par un                                         |
| « Le temps presse »                          | Un temps de mission affiché, sans pénalité (masquable)                                                                   |
| Ouvert à toutes et tous                      | Mode simple, audioguide avec audiodescription, navigation clavier, lecteur d'écran, mouvement réduit                     |
| Donner envie de construire l'avenir          | Le livre d'or : « Qu'inventerez-vous avant 2046 ? », partagé en direct entre visiteurs                                   |
| « Faites-nous rêver »                        | Identité saharienne (khaïma, aube, dunes), billet en 3D, mission, ciel d'étoiles                                         |

---

## 4. Parcours du visiteur

```
Accueil ──► Guichet (prénom) ──► Billet 3D ──► Choix du guide ──► Mission (choix de la salle)
                                                                    │
         ┌──────────────────────────────────────────────────────────┘
         ▼
   Musée 3D (2006 → 2046)
   · avatar contrôlable, enseignes d'année, 6 salles
   · Porte de 2026, 5 souvenirs à sauver
   · audioguide (un clic) · mascotte-guide (« Me montrer le chemin »)
         │
         ▼
   Livre d'or (/reves) ──► « Mission accomplie » (score, temps, rang)

   À tout moment : Mode simple (/simple) · Fiche d'œuvre (/oeuvre/[id])
   Réservé : Bureau du conservateur (/admin)
```

| Route          | Rôle                                                                                   |
| -------------- | -------------------------------------------------------------------------------------- |
| `/`            | Accueil, guichet et billet d'entrée                                                    |
| `/guide`       | Choix du guide (cartes en 3D)                                                          |
| `/musee`       | Musée 3D, mission, audioguide et mascotte                                              |
| `/oeuvre/[id]` | Fiche détaillée d'une œuvre (15 pages générées)                                        |
| `/simple`      | Mode simple : toutes les œuvres en texte, gros caractères, « Écouter toute la visite » |
| `/reves`       | Livre d'or partagé                                                                     |
| `/admin`       | Bureau du conservateur (connexion, statistiques, modération), non indexé               |

---

## 5. Architecture technique

### Vue d'ensemble

```
┌──────────────────────────── Navigateur ────────────────────────────┐
│                                                                    │
│  Next.js 16 (export statique)                                      │
│  ├─ Pages (App Router)      → HTML pré-rendu, servi par Vercel     │
│  ├─ Features (React)        → galerie, scene, jeu, audioguide,     │
│  │                            mascotte, reves, simple…             │
│  ├─ Store Zustand persisté  → progression, billet, préférences     │
│  ├─ Voix (Web Speech API)   → audioguide, lecture, mascotte        │
│  └─ Scène 3D (R3F)          → chargée uniquement sur /musee        │
│                                                                    │
│            │ supabase-js (chargé uniquement sur /reves et /admin)  │
└────────────┼───────────────────────────────────────────────────────┘
             ▼
┌──────────────────────────── Supabase ──────────────────────────────┐
│  PostgreSQL : signatures, admins                                   │
│  Row Level Security · Auth (admin seul) · Realtime · RPC · Trigger │
└────────────────────────────────────────────────────────────────────┘
```

Il n'y a **aucun serveur applicatif** à maintenir : le site est un ensemble de fichiers statiques servi par un CDN (Vercel), et le navigateur parle directement à la base, protégée par des règles de sécurité côté PostgreSQL.

### Organisation du code

```
src/
├─ app/                  Routes Next.js (pages courtes, sans logique)
├─ features/             Une fonctionnalité = un dossier, importé via son index.ts
│  ├─ accueil/           Accueil, guichet, billet
│  ├─ choix-guide/       Cartes des guides
│  ├─ galerie/           Barre du temps, menu, cartel, navigation entre œuvres
│  ├─ scene/             Scène 3D : chemin, stands, caméra, enseignes
│  ├─ jeu/               Mission, objectifs, score, avatar, salles, messages Bravo
│  ├─ audioguide/        Bouton, lecture automatique, textes de l'audioguide   (V2)
│  ├─ mascotte/          Compagnon d'interface, situations, réglages            (V2)
│  ├─ guide/             Visite guidée
│  ├─ oeuvre/            Fiches d'œuvre et galerie d'images
│  ├─ simple/            Mode simple accessible et lecteur de visite
│  ├─ reves/             Livre d'or
│  └─ admin/             Bureau du conservateur
├─ components/           Composants partagés (ui/, decor/)
├─ store/                Store Zustand découpé en slices
├─ lib/                  Types, salles, mission, voix, Supabase, stockage
├─ data/                 Contenu en JSON (œuvres, guides, audioguide, mascotte…)
└─ styles/tokens.css     Design tokens (couleurs, polices, espacements)
```

**Règle d'architecture** : une feature n'importe jamais le code interne d'une autre feature (règle ESLint `no-restricted-imports`). Le contenu vit dans `src/data/` et non dans les composants. Les couleurs viennent uniquement des tokens. Ces règles sont écrites dans `CLAUDE.md` et vérifiées à chaque commit.

---

## 6. Choix techniques et compromis

Chaque choix est présenté avec **ce que nous utilisons**, **pourquoi**, et **ce que nous avons accepté en échange**.

### 6.1 Next.js 16 (App Router), en export statique

**Ce que nous utilisons de Next.js :**

| Fonctionnalité                              | Usage dans le projet                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| App Router, `layout.tsx`, `template.tsx`    | Structure des pages, transitions entre pages                               |
| Server Components                           | Pages et fiches d'œuvre rendues au build, sans JavaScript inutile          |
| Client Components (`"use client"`)          | Uniquement là où il y a de l'interaction (jeu, livre, billet, voix)        |
| `output: "export"` + `generateStaticParams` | Tout le site, y compris les 15 fiches d'œuvre, est généré en HTML statique |
| `dynamic(..., { ssr: false })`              | La scène 3D et le guichet ne sont chargés que lorsqu'on en a besoin        |
| `next/font/local`                           | Polices auto-hébergées, préchargées, sans requête vers un service externe  |
| Metadata API                                | Titres, descriptions, Open Graph, `noindex` sur `/admin`                   |
| `next typegen`                              | Types des routes générés et vérifiés avant TypeScript                      |

**Pourquoi l'export statique :** un site statique sur CDN est rapide partout (y compris sur un réseau mobile lent), gratuit à héberger, impossible à « faire tomber » et sans serveur à sécuriser.

**Compromis accepté :** pas de rendu serveur à la demande ni de routes API. Toute la logique dynamique se fait donc dans le navigateur ou dans la base (Supabase).

### 6.2 Gestion d'état : Zustand (et pas Redux)

| Critère                    | Zustand                      | Redux Toolkit                           |
| -------------------------- | ---------------------------- | --------------------------------------- |
| Quantité de code           | Très faible                  | Plus élevée (slices, actions, provider) |
| Poids                      | ~1 Ko                        | Nettement plus lourd                    |
| Persistance                | Middleware `persist` intégré | Bibliothèque supplémentaire             |
| Lecture dans une boucle 3D | `getState()` sans re-rendu   | Moins direct                            |

**Notre usage :** un store unique découpé en **slices** (`sliceTemps`, `sliceSouvenirs`, `sliceGuide`, `slicePreferences`, `sliceJeu`), persisté dans le navigateur, avec **migrations versionnées** (version 8). La version 2 n'a ajouté **aucun champ sauvegardé** : les champs nouveaux (panneau ouvert, message Bravo, stand en face de l'avatar) sont des états d'affichage non persistés. La progression des visiteurs de la version 1 est donc conservée telle quelle.

**Point clé pour la 3D :** la boucle de rendu (`useFrame`, 60 images par seconde) lit l'état avec des refs et `getState()`, sans provoquer de re-rendu React à chaque image. Le stand « en face » de l'avatar n'est écrit dans le store que lorsqu'il change, avec un seuil d'entrée et un seuil de sortie pour éviter tout clignotement.

**Compromis accepté :** moins d'outillage de débogage que Redux, ce qui est acceptable à cette échelle.

### 6.3 Style : Tailwind CSS v4 et design tokens

- **Tokens** dans `src/styles/tokens.css` (bloc `@theme`) : couleurs (sable, dune, or, cuir, nuit, couleurs des 6 salles), polices, rayons. Toute la charte vient de là.
- **Utilitaires maison** (`@utility vitre`) pour l'effet de verre dépoli cohérent sur tout le site.
- **Container queries** : les composants s'adaptent à la place dont **ils** disposent, pas seulement à la taille de l'écran.
- **CSS global préfixé** pour les objets complexes en CSS 3D (`livre-*`, `billet-*`, `guichet-*`, `mascotte-*`).

**Pourquoi :** rapidité d'écriture, cohérence garantie par les tokens, aucun CSS inutilisé envoyé au navigateur.

**Compromis découvert et documenté :** la règle Turbopack qui applique Tailwind à tous les `.css` empêche l'usage des CSS Modules. Nous l'avons identifié, contourné (CSS global préfixé) et inscrit dans les règles du projet.

### 6.4 3D, animation et son

| Besoin                                         | Technologie                           | Pourquoi ce choix                                                                                     |
| ---------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Musée en 3D                                    | three.js + React Three Fiber + drei   | La 3D écrite en composants React, avec des outils prêts à l'emploi (défilement, textures, billboards) |
| Livre d'or, billet, guichet, cartes des guides | CSS 3D (`perspective`, `preserve-3d`) | Effet 3D réaliste sans charger three.js : quelques Ko au lieu de centaines                            |
| Animations d'interface                         | `motion` (avec `LazyMotion`)          | Animations fluides, chargées par morceaux                                                             |
| Confettis de bienvenue                         | `canvas-confetti` (import dynamique)  | Léger, désactivé en mouvement réduit                                                                  |
| Enseignes et années dans la scène              | Textures canvas                       | Texte net dans la 3D sans police 3D ni DOM supplémentaire                                             |
| Audioguide, lecture, voix de la mascotte       | Web Speech API, module `lib/voix.ts`  | Natif du navigateur, aucun fichier audio ; une seule voix à la fois, texte découpé en phrases         |
| Ambiance sonore                                | Web Audio API (vent procédural)       | Aucun fichier son ; le vent baisse automatiquement pendant la lecture                                 |

**Le module de voix (V2) :** toutes les lectures passent par `lib/voix.ts` : choix d'une voix française, file d'attente, lecture phrase par phrase (Chrome coupe les lectures longues après une quinzaine de secondes), pause fiable par reprise au début de la phrase, insertion d'un message après la phrase en cours. L'audioguide ne parle jamais sans un premier clic du visiteur, comme l'exigent les navigateurs.

**Règles appliquées :** three.js n'est chargé que sur `/musee`, après le premier affichage. Seules les propriétés `transform` et `opacity` sont animées. Avec `prefers-reduced-motion`, toutes les animations sont coupées ou remplacées par un simple fondu.

**Compromis accepté :** la 3D reste la partie la plus lourde du site. C'est pourquoi le mode simple existe et propose tout le contenu sans 3D, avec son propre lecteur audio.

### 6.5 Composants et qualité du code

- **Radix UI Dialog** pour les fenêtres : piège du focus, retour du focus, fermeture avec Échap et attributs ARIA corrects.
- **TypeScript strict** : le contrat des données (`Oeuvre`, `Reve`, `Salle`) est typé, et les erreurs de contenu sont détectées au build.
- **ESLint** (avec frontières entre features), **Prettier** (avec tri des classes Tailwind), **Husky + lint-staged** avant chaque commit.
- **Une commande de validation** : `npm run validate` enchaîne lint, vérification des types, formatage et build. Elle a été lancée après chaque commit de la version 2.

---

## 7. Backend : le musée vivant

Détails complets dans [`docs/BACKEND.md`](docs/BACKEND.md). La version 2 n'a **pas modifié la base de données**.

### Pourquoi Supabase

| Option étudiée                              | Problème rencontré                                                                             | Décision    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- |
| Flask + SQLite sur un hébergeur gratuit     | Le serveur s'endort (30 à 50 s d'attente au réveil) et le disque est effacé au redémarrage     | Écartée     |
| Next.js avec routes API + SQLite sur Vercel | Pas de disque permanent sur Vercel, et obligation d'abandonner l'export statique               | Écartée     |
| **Site statique + Supabase**                | Aucun serveur à maintenir, base PostgreSQL permanente, authentification et temps réel intégrés | **Retenue** |

### Ce que fait le backend

- **Livre d'or partagé** : les mots de tous les visiteurs (prénom, n° de billet, date, mission accomplie).
- **Temps réel** : un mot signé sur un téléphone apparaît en direct sur les autres écrans.
- **Compteur** : le nombre de voyageurs qui ont signé le livre de 2046.
- **Bureau du conservateur** (`/admin`) : statistiques (signatures par jour, guides préférés, missions accomplies, score moyen) et modération (masquer, afficher, supprimer).

**Accès au Bureau du conservateur :** [`/admin`](https://musee-2046-eight.vercel.app/admin/). La page est protégée par Supabase Auth et les inscriptions sont fermées.

**Accès pour le jury (statistiques et modération) :** e-mail `ahmed3yahya3@gmail.com` · mot de passe `A897527A` (accès temporaire, désactivé après la Nuit de l'Info).

### Sécurité

| Mesure                          | Effet                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ |
| Row Level Security (PostgreSQL) | Un visiteur peut seulement **ajouter** un mot et **lire** les mots visibles    |
| Fonction `est_admin()`          | Seul l'administrateur peut masquer ou supprimer un mot                         |
| Inscriptions désactivées        | Aucun compte ne peut être créé depuis le site, l'admin est créé à la main      |
| Clé publique uniquement         | Aucune clé secrète dans le code ni dans le dépôt (`.env.local` ignoré par Git) |
| Contraintes SQL                 | Longueur des textes, format du billet et valeurs de guide vérifiés par la base |
| Trigger anti-spam               | Limite du nombre de signatures par minute et par billet                        |
| Filtre de bienveillance         | Les mots grossiers sont refusés, et l'erreur est expliquée **avant** l'envoi   |
| Affichage sûr                   | Aucun HTML injecté : React échappe tous les textes des visiteurs               |

### Résilience

Si Supabase ne répond pas en moins de 4 secondes, le livre bascule automatiquement en **mode local** (le mot reste sur l'appareil) et la mascotte l'explique au visiteur : la page ne casse jamais. La bibliothèque Supabase (environ 50 Ko compressés) n'est chargée que sur `/reves` et `/admin`.

---

## 8. Qualité : performance, accessibilité, mobile, SEO

### 8.1 Résultats mesurés

Mesures réalisées avec **PageSpeed Insights** (Lighthouse exécuté sur les serveurs de Google) sur la version en ligne. Les nouveautés de la version 2 (audioguide, mascotte) n'ajoutent aucune dépendance ni aucun fichier audio.

| Page                           | Appareil            | Performance | Accessibilité | Bonnes pratiques | SEO     |
| ------------------------------ | ------------------- | ----------- | ------------- | ---------------- | ------- |
| Accueil `/`                    | Mobile              | **100**     | **100**       | **100**          | **100** |
| Accueil `/`                    | Ordinateur          | **100**     | **100**       | **100**          | **100** |
| Fiche d'œuvre `/oeuvre/crispr` | Mobile              | **99**      | **100**       | **100**          | **100** |
| Mode simple `/simple`          | Mobile (Lighthouse) | **99**      | **100**       | **100**          | **100** |

### 8.2 Performance : ce que nous avons optimisé

| Problème mesuré                                  | Action                                                                     | Résultat                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------- |
| Portraits PNG de 0,9 à 1,5 Mo                    | Script `sharp` : WebP en 128 et 256 px, `srcset` et `sizes`                | Portraits de 6 à 16 Ko (environ 100 fois plus légers) |
| Images d'œuvres trop grandes                     | WebP en 480 et 960 px, `fetchpriority` sur l'image principale              | Téléchargement réduit sur mobile                      |
| Décalage de mise en page sur `/guide` (CLS 0,48) | Place réservée pour chaque image (`width`, `height`, `aspect-ratio`)       | Page stable au chargement                             |
| JavaScript lourd sur `/musee`                    | three.js chargé après le premier affichage, textures dessinées une par une | Premier affichage immédiat                            |
| CSS de polices bloquant                          | `next/font/local`, préchargement des 2 polices principales                 | Moins de blocage au rendu                             |
| JavaScript ancien inutile                        | `browserslist` ciblant les navigateurs modernes                            | Code plus léger                                       |
| Fichiers inutilisés (plus de 9 Mo)               | Supprimés du dépôt                                                         | Déploiement allégé                                    |

### 8.3 Accessibilité

- **Mode simple** (`/simple`) : toutes les œuvres en texte, taille réglable (A− / A+), lecteur « Écouter toute la visite » avec commandes toujours accessibles, sans 3D.
- **Audioguide avec audiodescription** : chaque œuvre est lue avec la description de son image (« Sur l'image : … »), pour les personnes aveugles ou qui lisent difficilement.
- **Clavier** : tout le site se parcourt avec Tab, Entrée, Échap et les flèches, y compris les réglages de la mascotte. Le focus est toujours visible.
- **Lecteurs d'écran** : textes alternatifs précis, `aria-live` utilisé seulement lors d'une action, avec un espacement minimal entre deux annonces et rien au chargement.
- **Mouvement réduit** : avec `prefers-reduced-motion`, plus de rotations, d'envols, de rebonds ni de parallaxe.
- **Contraste** : niveau AA vérifié sur chaque couleur, y compris les 6 couleurs des salles.
- **Cibles tactiles** : au moins 44 px.
- **Couleur jamais seule** : chaque salle a une couleur, une icône et un nom ; les états « choisie », « terminée » et « sauvé » sont aussi écrits.
- **Sans compte** : aucun mot de passe ni formulaire d'inscription pour visiter.

### 8.4 Mobile et responsive

- Testé de **360 px** à **1440 px**, en portrait et en paysage, et en zoom 200 %, avec des captures automatiques à chaque étape de la version 2 (360 × 640, 390 × 844, 768 × 1024, 1024 × 768, 1280 × 800).
- Sur téléphone, la Mission et les fiches s'ouvrent en feuille depuis le bas : le chemin et l'avatar restent toujours visibles.
- Commandes tactiles dédiées au jeu (▲ ▼ ◀ ▶) avec arrêt garanti au relâchement du doigt.
- Densité de pixels limitée à 1,5 et antialiasing coupé dans la scène 3D sur mobile.
- Vérifié sur un vrai téléphone, sur le site en ligne.

### 8.5 SEO et partage

- Titre et description uniques par page, langue déclarée, structure de titres logique.
- Balises **Open Graph** et **Twitter** avec une image de partage de 1200 × 630 px.
- Les 15 fiches d'œuvre sont des pages HTML statiques indexables.
- `/admin` est exclu de l'indexation (`noindex`).

### 8.6 Sobriété numérique

Images en WebP, 3D chargée seulement là où elle sert, voix et sons générés par le navigateur (aucun fichier audio), aucune police téléchargée depuis un service tiers, bibliothèque Supabase chargée sur deux pages seulement, et site statique servi par un CDN.

---

## 9. Outils de mesure utilisés

| Outil                                           | Ce que nous avons vérifié                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [PageSpeed Insights](https://pagespeed.web.dev) | Performance, accessibilité, bonnes pratiques et SEO, sur mobile et ordinateur, en conditions réelles |
| Lighthouse (Chrome DevTools)                    | Audits locaux avant chaque déploiement                                                               |
| Chrome DevTools, mode appareil                  | Rendu de 360 à 1440 px, portrait et paysage                                                          |
| Chrome DevTools, onglet Network                 | Poids des pages, réseau lent (Slow 4G), mode hors ligne                                              |
| Chrome DevTools, onglet Rendering               | Émulation de `prefers-reduced-motion`, polices réellement utilisées                                  |
| Chrome sans interface (scripts de test)         | Captures à plusieurs tailles, mesure des chevauchements, ordre des appels de la synthèse vocale      |
| [opengraph.xyz](https://www.opengraph.xyz)      | Aperçu du lien partagé sur les réseaux sociaux                                                       |
| Navigation au clavier seul                      | Parcours complet sans souris                                                                         |
| Téléphone réel                                  | Parcours complet sur le site en ligne, avec le son                                                   |
| `npm run validate`                              | Lint, types, formatage et build à chaque modification                                                |

---

## 10. Contenu et sources

Les œuvres du **passé** sont **réelles, datées et sourcées** (lien vers la source dans chaque fiche). Les œuvres du **futur** sont **imaginées** et présentées comme des « souvenirs du futur ». Aucun fait non vérifié n'a été écrit : quand deux sources se contredisaient (une date, un chiffre), la donnée a été retirée.

| N°   | Œuvre                             | Année     | Salle               | Image                                                                   | Crédit                                                |
| ---- | --------------------------------- | --------- | ------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| 1    | Le smartphone tactile             | 2007      | IA & Numérique      | Le premier iPhone à Macworld 2007                                       | ArnoldReinhold, Wikimedia Commons, CC BY-SA 4.0       |
| 2    | La Grande Muraille verte          | 2007      | Environnement       | Vue aérienne du Sahel                                                   | Agenzia Dire, Wikimedia Commons, CC BY-SA 4.0         |
| 13   | M-Pesa, l'argent par SMS          | 2007      | Aventures humaines  | Un agent M-Pesa à Nairobi                                               | Fiona Graham, Wikimedia Commons, CC BY-SA 2.0         |
| 3    | L'école gratuite en ligne         | 2008      | Éducation & Société | Illustration                                                            | Illustration originale, Khaïma 2046                   |
| 4    | Les ciseaux génétiques CRISPR     | 2012      | Santé               | Protéine Cas9 (PDB 4un3)                                                | David Goodsell, Wikimedia Commons, CC BY 3.0          |
| 5    | Les ondes gravitationnelles       | 2015      | Espace              | Observatoire LIGO de Livingston                                         | Caltech/MIT/LIGO Laboratory, domaine public           |
| 14   | Solar Impulse 2, le tour du monde | 2016      | Aventures humaines  | L'avion HB-SIB pendant son escale à Hawaï                               | Anthony Quintano, Wikimedia Commons, CC BY 2.0        |
| 15   | La première image d'un trou noir  | 2019      | Aventures humaines  | M87*, Event Horizon Telescope                                           | EHT Collaboration, ESO, CC BY 4.0                     |
| 6    | Les vaccins à ARN messager        | 2020      | Santé               | Flacon et seringue de la première vaccination (Science Museum, Londres) | The wub, Wikimedia Commons, CC BY-SA 4.0              |
| 7    | Le télescope James Webb           | 2021      | Espace              | Vue d'artiste                                                           | NASA, domaine public                                  |
| 8–12 | Les 5 œuvres du futur             | 2031–2045 | 4 salles            | Illustrations                                                           | Générées par IA ou originales, signalées comme telles |

Les numéros sont des **numéros d'inventaire**, comme dans un vrai musée : les œuvres arrivées en version 2 portent les numéros 13 à 15, et la navigation « œuvre précédente / suivante » suit l'ordre des années. Les images ont été redimensionnées et converties en WebP, comme indiqué dans leur crédit sur le site.

**Sources des nouvelles œuvres :** [Wikipédia, M-Pesa](https://fr.wikipedia.org/wiki/M-Pesa) · [Wikipédia, Solar Impulse](https://fr.wikipedia.org/wiki/Solar_Impulse) · [ESO, communiqué eso1907](https://www.eso.org/public/news/eso1907/) · [Wikipédia, Event Horizon Telescope](https://fr.wikipedia.org/wiki/Event_Horizon_Telescope).

---

## 11. Défi CESI — Mascotte

Défi « Faire revenir une mascotte d'antan », proposé par le **CESI Arras**.

**Pour aller plus loin :** [documentation complète du défi (`docs/DEFI-MASCOTTE.md`)](docs/DEFI-MASCOTTE.md) · [rapport du défi (PDF, 3 pages)](docs/defi-mascotte/rapport-defi-mascotte.pdf) · [tester sur le site](https://musee-2046-eight.vercel.app)

### Le concept

Notre mascotte n'est pas un personnage collé dans un coin de l'écran : c'est **le guide que le visiteur a choisi** à l'entrée du musée, qui devient son compagnon d'interface sous la khaïma. Il garde son portrait et son ton, dans la même bulle que pendant la visite :

- **Mariem**, ingénieure venue de 2046 : précise, enthousiaste, tournée vers le futur (« Ce souvenir me revient, merci ! ») ;
- **Cheikh Ahmed**, grand-père conteur : sage et chaleureux (« Bien, mon enfant. Ton grand-père est fier de toi. ») ;
- **Nour**, petite lumière du musée : joueuse, phrases courtes (« Bip bip ! Trop fort ! »). C'est elle qui accompagne le visiteur en visite libre.

Le portrait rebondit quand il parle et « respire » au repos, sans aucune animation si le mouvement est réduit. Aucune IA externe ni appel réseau : tout est une mécanique contextuelle côté interface, et les phrases sont dans `src/data/mascotte.json`. Aucun personnage protégé n'est repris.

### Les situations déclenchantes, et comment les reproduire

Règle d'or : **un seul message à la fois**. Pendant un « Bravo ! » de la mission, la bulle s'efface et le portrait rebondit ; la mascotte parle juste après.

| #   | Situation        | Comment la reproduire rapidement                                                                | Réaction (exemple avec Cheikh Ahmed)                                                |
| --- | ---------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | Arrivée          | Choisir un guide et commencer la mission ; ou ouvrir le livre d'or (`/reves`) ou le mode simple | « Allons-y, mon enfant. Je marche à tes côtés, ma bulle te dira où poser tes pas. » |
| 2   | Réussite         | Dans le musée, avancer jusqu'à 2026 pour franchir la Porte, ou ouvrir un stand gris après 2026  | « Un souvenir de Mariem sauvé du sable. Merci, mon enfant. »                        |
| 3   | Inactivité       | En mission, ne plus rien toucher pendant 45 s (25 s en mode Bavarde)                            | « Tu te reposes, mon enfant ? Si tu veux, je te montre le chemin. »                 |
| 4   | Erreur de saisie | Sur `/reves`, taper « abc » dans le livre d'or, puis Entrée                                     | Sous le champ : « Encore 2 caractères pour signer. », puis l'explication du guide   |
| 5   | Allers-retours   | Faire 3 demi-tours en moins d'une minute sans ouvrir de nouveau stand                           | « Mon enfant, nous tournons comme le vent autour d'une dune. Prochaine étape : … »  |
| 6   | Nouvelle œuvre   | En mode Bavarde, ouvrir un stand pour la première fois                                          | « Encore une histoire de gagnée, mon enfant. »                                      |
| 7   | Aide demandée    | Cliquer sur « Me montrer le chemin » dans la bulle                                              | « Suis-moi, mon enfant. Prochaine œuvre : 2041, devant vous. »                      |

**L'aide réellement utile :**

- **« Me montrer le chemin »** emmène la caméra au prochain objectif : le prochain stand non visité de la salle choisie, sinon la Porte de 2026, sinon le prochain souvenir gris, sinon le livre d'or. Une flèche ← ou → indique la direction, et le texte la dit aussi.
- **Le livre d'or prévient l'erreur avant l'envoi** : « Encore 2 caractères pour signer. » ou « Ce mot ne passera pas le filtre de bienveillance ». Si le livre en ligne ne répond pas, le guide explique que le mot reste sur l'appareil.

### Régler ou couper l'intrusion (et activer le bonus)

| Action                     | Comment                                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Réduire**                | Bouton « Réduire » à côté de la bulle : il ne reste que le portrait. Un clic sur le portrait fait revenir la bulle.   |
| **Faire taire**            | Bouton « Faire taire » : plus aucune bulle ni voix. Un clic sur le portrait la réactive. L'audioguide, lui, continue. |
| **Niveau d'intrusion**     | Clic sur le portrait pour ouvrir les réglages, puis **Discrète**, **Normale** (par défaut) ou **Bavarde**.            |
| **Bonus : mode insistant** | Dans les mêmes réglages, case « Mode insistant (pour rire) ». « Désactiver le mode insistant » l'arrête en un clic.   |
| **Mémorisation**           | Le choix est gardé dans `localStorage` (clé `khaima-mascotte`) : il reste après un rechargement de la page.           |

| Niveau               | Ce que la mascotte dit                                          | Fréquence                                                        |
| -------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Discrète             | Seulement les erreurs et l'aide demandée                        | Jamais d'elle-même                                               |
| Normale (par défaut) | Arrivées, réussites, inactivité, allers-retours, erreurs, aide  | Au plus une phrase spontanée toutes les 20 s ; inactivité à 45 s |
| Bavarde              | Tout, plus un mot à chaque nouvelle œuvre                       | Toutes les 8 s au plus ; inactivité à 25 s                       |
| Mode insistant       | Volontairement envahissant, pour comparer avec le réglage sobre | Toutes les 10 s, même réduite ; ne se réactive jamais tout seul  |

### Accessibilité

- **Au clavier :** Tab atteint le portrait, la bulle et ses boutons ; Entrée les active ; Échap ferme les réglages et rend le focus au portrait. Cibles d'au moins 44 px.
- **Sans le son :** tout est écrit. Une seule région `aria-live="polite"` : rien au chargement, au plus une annonce toutes les 5 s, rien pendant un Bravo. La mascotte ne parle à voix haute que si le visiteur a activé l'audioguide, et sa phrase passe après la phrase en cours.
- **Mouvement réduit :** avec `prefers-reduced-motion`, le portrait ne bouge plus.

### Tester en 2 minutes

1. Choisir **Cheikh Ahmed**, puis commencer la mission avec la salle **Santé** : il accueille le visiteur dans sa bulle, en bas à gauche.
2. Cliquer sur **« Me montrer le chemin »** : la caméra part vers 2012, avec la flèche → et le texte.
3. **Réduire**, puis cliquer sur le portrait ; **Faire taire**, puis le réactiver.
4. Ouvrir les réglages (clic sur le portrait), choisir **Bavarde**, cocher **Mode insistant (pour rire)**, fermer avec **Échap**, puis le désactiver.
5. Ne plus rien toucher pendant 25 s : le guide propose son aide.
6. Au livre d'or, taper « abc » : « Encore 2 caractères pour signer. »
7. Recharger la page : les réglages sont conservés. Sans guide choisi, c'est **Nour** qui accompagne.

---

## 12. Défi BGH — Data Detective

Défi « Data Detective : peut-on faire confiance à ce résultat ? », proposé par **BGH Experts & Conseils**.

**Pour aller plus loin :** [démo vidéo (37 s)](https://youtu.be/enXH1K-24lk) · [rapport du défi (PDF, 3 pages)](docs/defi-data-detective/rapport/rapport-defi-data-detective.pdf) · [documentation complète (`docs/DEFI-DATA-DETECTIVE.md`)](docs/DEFI-DATA-DETECTIVE.md) · [captures](docs/defi-data-detective/)

### Le résultat choisi

Le compteur du livre d'or, sur `/reves` : « **N voyageurs ont signé le livre de 2046** ». Notre idée, **« Le registre du gardien »** : comme les gardiens des manuscrits de Chinguetti vérifiaient chaque copie, le gardien du musée vérifie chaque signature avant de la compter.

> **Règle :** 1 voyageur compté = 1 signature unique (même identifiant = même signature). Même auteur, même texte, moins de 2 minutes d'écart et identifiants différents : doublon probable, à décider par un humain.

| Exigence                | Réponse                                                                                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source et règle         | La règle est affichée. « Le ciel en direct » l'applique aux vraies signatures déjà chargées, en lecture seule (« Vérifié sur les 60 derniers messages reçus »).                                                        |
| Rejouer une anomalie    | Un scénario de données inventées, séparé du vrai livre : **affiché 14 → corrigé 13**. Le doublon sûr (même identifiant reçu deux fois) et le doublon probable (double clic à 3 s) sont montrés, chacun avec sa preuve. |
| Décision et traçabilité | « Accepter la correction » (13 → 12) ou « Laisser à vérifier », avec un motif obligatoire. L'historique « Décisions du gardien » reste après un rechargement (clé `khaima-registre`).                                  |

Le vrai compteur, le vrai livre et Supabase ne sont **jamais modifiés**. Il n'y a ni nouvelle dépendance ni nouvel appel réseau.

### Où trouver le contrôle

Sur `/reves`, page de gauche du livre : le lien **« Vérifier ce chiffre »** suit le compteur. Sur téléphone, il faut d'abord ouvrir cette page avec « Lire le livre ».

### Rejouer le cas

1. Ouvrir `/reves`, puis cliquer sur **« Vérifier ce chiffre »**.
2. Cliquer sur **« Rejouer une anomalie »** : on voit 14 → 13, avec les preuves.
3. Essayer **« Accepter la correction »** sans motif : la décision est refusée et le message dit pourquoi.
4. Écrire un motif, puis accepter : 13 → 12, et la décision apparaît dans « Décisions du gardien ».
5. Recharger la page : la décision est toujours là. **« Réinitialiser la démonstration »** remet le scénario à zéro.

### Captures (1280 × 800)

![Le registre du gardien ouvert](docs/defi-data-detective/1-resultat.png)

_Le registre ouvert sur le vrai livre : la règle, puis 6 copies reçues → 6 signatures uniques, aucun doublon._

![Le scénario rejoué, 14 → 13](docs/defi-data-detective/2-incoherence.png)

_Le scénario de démonstration : 14 copies affichées, 13 signatures uniques, avec la preuve de chaque doublon (identifiants, heures, raison)._

![La décision enregistrée, 13 → 12](docs/defi-data-detective/3-decision.png)

_La décision du gardien, enregistrée avec son motif : correction acceptée, résultat corrigé 13 → 12, et l'étoile en double s'éteint._

---

## 13. Lancer le projet

**Prérequis :** Node.js 20 ou plus récent.

```bash
git clone https://github.com/Ahmedyahya12/musee-2046.git
cd musee-2046
npm install
npm run dev          # http://localhost:3000
```

**Variables d'environnement** (facultatives : sans elles, le livre d'or fonctionne en mode local). Créer un fichier `.env.local` :

```
NEXT_PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clé publique>
```

**Scripts :**

| Commande           | Rôle                                              |
| ------------------ | ------------------------------------------------- |
| `npm run dev`      | Serveur de développement                          |
| `npm run build`    | Build de production (export statique dans `out/`) |
| `npm run validate` | Lint, types, formatage et build                   |
| `npm run images`   | Génère les versions WebP optimisées des images    |
| `npm run format`   | Formate le code avec Prettier                     |

---

## 14. Limites connues et pistes

**Limites assumées :**

- Le score, le rang et la mention « mission accomplie » sont calculés dans le navigateur : ils ne sont pas vérifiés par le serveur. C'est acceptable pour un musée, et la modération permet de masquer tout abus.
- La scène 3D reste exigeante pour les appareils très anciens : le mode simple est là pour eux.
- La voix dépend des voix installées sur l'appareil : elle peut varier d'un navigateur à l'autre.
- Quand plusieurs stands partagent la même année, l'audioguide lit celui qui est le plus en face de l'avatar ; un clic permet de choisir.
- Le site est en français uniquement.

**Pistes :**

- Versions en arabe (hassaniya), pulaar, soninké et wolof.
- Exposition éphémère : les meilleures idées du livre d'or, choisies par le conservateur, deviennent un stand du musée.
- Contrôle de cohérence du compteur du livre d'or (doublons, décision tracée du conservateur).
- Une œuvre du futur pour la salle Espace, et des illustrations pour les nouvelles œuvres.

---

## 15. Équipe, méthode et licence

<img src="docs/assets/nebrase.png" alt="Logo de l'équipe Nebrase : une lanterne dorée qui éclaire la nuit, reliée à des circuits" width="96" align="left" />

**Équipe Nebrase** — _nebras_, la lanterne qui éclaire la nuit : celle de la Nuit de l'Info, et celle qui guide les visiteurs vers 2046.

Conception, développement, contenu.

<br clear="left" />

**Méthode :** travail itératif par étapes, une branche Git par fonctionnalité (`fix/ux-mobile`, `feat/salle-aventures`, `feat/audioguide`, `feat/audioguide-simple`, `feat/mascotte`, `fix/stands-allumes`), plan relu avant chaque étape, validation automatique et tests manuels avant chaque fusion (`--no-ff`), version 1 protégée par le tag `v1.0.0`. Le développement a été assisté par des outils d'IA (Claude Code), utilisés sous notre direction : chaque plan a été relu, chaque fait vérifié dans sa source, chaque fonctionnalité testée par l'équipe.

**Bande-annonce :** [vidéo sur YouTube](https://www.youtube.com/watch?v=6SL1KhqpsaY), chaîne [Khaïma 2046](https://www.youtube.com/channel/UCgPSP6rp_65wpqFHZlGAWMQ). Voix off générée avec Piper TTS (voix `fr-siwis-medium`, CC BY 4.0).

**Licence :** le code est publié sous licence [MIT](LICENSE). Les images restent sous la licence de leurs auteurs (voir la section 10).

<div align="center">

**Khaïma 2046** — équipe Nebrase · La Nuit de l'Info 2026 · Nouakchott

</div>
