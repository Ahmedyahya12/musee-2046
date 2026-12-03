<div align="center">

# Khaïma 2046 — le musée du futur

**Un musée des réussites humaines de 2006 à 2046, pensé comme une khaïma du désert : on y entre avec un billet, on y marche dans le temps, on y sauve des souvenirs qui s'effacent, et on y laisse un mot pour l'avenir.**

### Bande-annonce : le projet en 56 secondes

[![Regarder la bande-annonce de Khaïma 2046 sur YouTube](https://img.youtube.com/vi/D5BWiWJ1ntU/maxresdefault.jpg)](https://www.youtube.com/watch?v=D5BWiWJ1ntU)

**[Regarder la bande-annonce sur YouTube](https://www.youtube.com/watch?v=D5BWiWJ1ntU)** : l'histoire, le parcours du visiteur et comment jouer, en voix off et sous-titrée en français.

[Site en ligne](https://musee-2046-brown.vercel.app) · [Bande-annonce (YouTube)](https://www.youtube.com/watch?v=D5BWiWJ1ntU) · [Mode simple (accessible)](https://musee-2046-brown.vercel.app/simple/) · [Rapport du projet (PDF)](docs/rapport/rapport-khaima-2046.pdf) · [Documentation backend](docs/BACKEND.md)

`Next.js 16` · `TypeScript` · `Tailwind CSS v4` · `Zustand` · `React Three Fiber` · `Supabase` · `Vercel`

</div>

---

## Sommaire

1. [Le projet en une minute](#1-le-projet-en-une-minute)
2. [Réponse au sujet](#2-réponse-au-sujet)
3. [Parcours du visiteur](#3-parcours-du-visiteur)
4. [Architecture technique](#4-architecture-technique)
5. [Choix techniques et compromis](#5-choix-techniques-et-compromis)
6. [Backend : le musée vivant](#6-backend--le-musée-vivant)
7. [Qualité : performance, accessibilité, mobile, SEO](#7-qualité--performance-accessibilité-mobile-seo)
8. [Outils de mesure utilisés](#8-outils-de-mesure-utilisés)
9. [Contenu et sources](#9-contenu-et-sources)
10. [Lancer le projet](#10-lancer-le-projet)
11. [Limites connues et pistes](#11-limites-connues-et-pistes)
12. [Équipe et licence](#12-équipe-et-licence)

---

## 1. Le projet en une minute

En 2046, Mariem, ingénieure de Nouakchott, est revenue avec des souvenirs du futur. Ils s'effacent. Le visiteur entre dans la **Khaïma 2046**, prend son billet, choisit un guide et parcourt un chemin de sable qui va de **2006** (le passé, réel et sourcé) à **2046** (le futur, imaginé). En chemin, il découvre douze œuvres réparties en cinq salles, franchit la Porte de 2026, sauve les cinq souvenirs du futur, puis signe le livre d'or : son idée pour 2046 rejoint celles des autres visiteurs, en direct.

| Ce que le visiteur fait                         | Ce que le projet démontre                                |
| ----------------------------------------------- | -------------------------------------------------------- |
| Prend un billet et choisit un guide             | Une expérience personnalisée sans compte ni mot de passe |
| Marche dans un musée en 3D                      | Une scène WebGL légère, chargée à la demande             |
| Accomplit une mission (objectifs, score, temps) | De la gamification sans pression ni pénalité             |
| Bascule en mode simple                          | Une version 100 % accessible, sans 3D ni animation       |
| Signe le livre d'or                             | Un backend sécurisé, en temps réel, avec modération      |

---

## 2. Réponse au sujet

Le sujet 2026 demande un **musée des réussites de l'humanité entre 2006 et 2046**, avec des visites guidées et des salles thématiques, des souvenirs du futur qui s'effacent, un musée **ouvert à toutes et tous** et l'envie de **construire l'avenir**.

| Exigence du sujet                     | Réponse dans Khaïma 2046                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Réussites de 2006 à 2046              | 12 œuvres : 7 du passé (réelles, datées, sourcées) et 5 du futur (imaginées, signalées comme telles)  |
| Visites guidées                       | 3 guides au choix (Mariem, Cheikh Ahmed, Nour), visite guidée et bulle de conseils pendant la mission |
| Salles thématiques                    | 5 salles : IA & Numérique, Santé, Environnement, Espace, Éducation & Société                          |
| « Vos souvenirs du futur s'effacent » | Les stands du futur sont gris et effacés : le visiteur doit les sauver un par un                      |
| « Le temps presse »                   | Un temps de mission affiché, sans pénalité (masquable)                                                |
| Ouvert à toutes et tous               | Mode simple, navigation clavier, lecteur d'écran, lecture vocale, mouvement réduit                    |
| Donner envie de construire l'avenir   | Le livre d'or : « Qu'inventerez-vous avant 2046 ? », partagé en direct entre visiteurs                |
| « Faites-nous rêver »                 | Identité saharienne (khaïma, aube, dunes), billet en 3D, mission, ciel d'étoiles                      |

---

## 3. Parcours du visiteur

```
Accueil ──► Guichet (prénom) ──► Billet 3D ──► Choix du guide ──► Mission
                                                                    │
         ┌──────────────────────────────────────────────────────────┘
         ▼
   Musée 3D (2006 → 2046)
   · avatar contrôlable, flèches au sol, enseignes d'année
   · 5 salles, Porte de 2026, 5 souvenirs à sauver
         │
         ▼
   Livre d'or (/reves) ──► « Mission accomplie » (score, temps, rang)

   À tout moment : Mode simple (/simple) · Fiche d'œuvre (/oeuvre/[id])
   Réservé : Bureau du conservateur (/admin)
```

| Route          | Rôle                                                                     |
| -------------- | ------------------------------------------------------------------------ |
| `/`            | Accueil, guichet et billet d'entrée                                      |
| `/guide`       | Choix du guide (cartes en 3D)                                            |
| `/musee`       | Musée 3D et mission                                                      |
| `/oeuvre/[id]` | Fiche détaillée d'une œuvre (12 pages générées)                          |
| `/simple`      | Mode simple : toutes les œuvres en texte, gros caractères, lecture audio |
| `/reves`       | Livre d'or partagé                                                       |
| `/admin`       | Bureau du conservateur (connexion, statistiques, modération), non indexé |

---

## 4. Architecture technique

### Vue d'ensemble

```
┌──────────────────────────── Navigateur ────────────────────────────┐
│                                                                    │
│  Next.js 16 (export statique)                                      │
│  ├─ Pages (App Router)      → HTML pré-rendu, servi par Vercel     │
│  ├─ Features (React)        → accueil, galerie, scene, jeu, reves… │
│  ├─ Store Zustand persisté  → progression, billet, préférences     │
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
│  ├─ galerie/           Barre du temps, menu, cartel
│  ├─ scene/             Scène 3D : chemin, stands, caméra, enseignes
│  ├─ jeu/               Mission, objectifs, score, avatar, guide, salles
│  ├─ guide/             Visite guidée
│  ├─ oeuvre/            Fiches d'œuvre et galerie d'images
│  ├─ simple/            Mode simple accessible
│  ├─ reves/             Livre d'or
│  └─ admin/             Bureau du conservateur
├─ components/           Composants partagés (ui/, decor/)
├─ store/                Store Zustand découpé en slices
├─ lib/                  Types, constantes, salles, mission, Supabase, stockage
├─ data/                 Contenu en JSON (œuvres, guides, textes)
└─ styles/tokens.css     Design tokens (couleurs, polices, espacements)
```

**Règle d'architecture** : une feature n'importe jamais le code interne d'une autre feature (règle ESLint `no-restricted-imports`). Le contenu vit dans `src/data/` et non dans les composants. Les couleurs viennent uniquement des tokens. Ces règles sont écrites dans `CLAUDE.md` et vérifiées à chaque commit.

---

## 5. Choix techniques et compromis

Chaque choix est présenté avec **ce que nous utilisons**, **pourquoi**, et **ce que nous avons accepté en échange**.

### 5.1 Next.js 16 (App Router), en export statique

**Ce que nous utilisons de Next.js :**

| Fonctionnalité                              | Usage dans le projet                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| App Router, `layout.tsx`, `template.tsx`    | Structure des pages, transitions entre pages                               |
| Server Components                           | Pages et fiches d'œuvre rendues au build, sans JavaScript inutile          |
| Client Components (`"use client"`)          | Uniquement là où il y a de l'interaction (jeu, livre, billet)              |
| `output: "export"` + `generateStaticParams` | Tout le site, y compris les 12 fiches d'œuvre, est généré en HTML statique |
| `dynamic(..., { ssr: false })`              | La scène 3D et le guichet ne sont chargés que lorsqu'on en a besoin        |
| `next/font/local`                           | Polices auto-hébergées, préchargées, sans requête vers un service externe  |
| Metadata API                                | Titres, descriptions, Open Graph, `noindex` sur `/admin`                   |
| `next typegen`                              | Types des routes générés et vérifiés avant TypeScript                      |

**Pourquoi l'export statique :** un site statique sur CDN est rapide partout (y compris sur un réseau mobile lent), gratuit à héberger, impossible à « faire tomber » et sans serveur à sécuriser.

**Compromis accepté :** pas de rendu serveur à la demande ni de routes API. Toute la logique dynamique se fait donc dans le navigateur ou dans la base (Supabase).

### 5.2 Gestion d'état : Zustand (et pas Redux)

| Critère                    | Zustand                      | Redux Toolkit                           |
| -------------------------- | ---------------------------- | --------------------------------------- |
| Quantité de code           | Très faible                  | Plus élevée (slices, actions, provider) |
| Poids                      | ~1 Ko                        | Nettement plus lourd                    |
| Persistance                | Middleware `persist` intégré | Bibliothèque supplémentaire             |
| Lecture dans une boucle 3D | `getState()` sans re-rendu   | Moins direct                            |

**Notre usage :** un store unique découpé en **slices** (`sliceTemps`, `sliceSouvenirs`, `sliceGuide`, `slicePreferences`, `sliceJeu`), persisté dans le navigateur, avec **migrations versionnées** (version 8). Ainsi, la progression d'un visiteur n'est jamais perdue quand le format des données évolue.

**Point clé pour la 3D :** la boucle de rendu (`useFrame`, 60 images par seconde) lit l'état avec des refs et `getState()`, sans provoquer de re-rendu React à chaque image.

**Compromis accepté :** moins d'outillage de débogage que Redux, ce qui est acceptable à cette échelle.

### 5.3 Style : Tailwind CSS v4 et design tokens

- **Tokens** dans `src/styles/tokens.css` (bloc `@theme`) : couleurs (sable, dune, or, cuir, nuit, couleurs des salles), polices, rayons. Toute la charte vient de là.
- **Utilitaires maison** (`@utility vitre`) pour l'effet de verre dépoli cohérent sur tout le site.
- **Container queries** : les composants s'adaptent à la place dont **ils** disposent, pas seulement à la taille de l'écran (par exemple les libellés de la frise).
- **CSS global préfixé** pour les objets complexes en CSS 3D (`livre-*`, `billet-*`, `guichet-*`).

**Pourquoi :** rapidité d'écriture, cohérence garantie par les tokens, aucun CSS inutilisé envoyé au navigateur.

**Compromis découvert et documenté :** la règle Turbopack qui applique Tailwind à tous les `.css` empêche l'usage des CSS Modules. Nous l'avons identifié, contourné (CSS global préfixé) et inscrit dans les règles du projet.

### 5.4 3D et animation

| Besoin                                         | Technologie                           | Pourquoi ce choix                                                                                     |
| ---------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Musée en 3D                                    | three.js + React Three Fiber + drei   | La 3D écrite en composants React, avec des outils prêts à l'emploi (défilement, textures, billboards) |
| Livre d'or, billet, guichet, cartes des guides | CSS 3D (`perspective`, `preserve-3d`) | Effet 3D réaliste sans charger three.js : quelques Ko au lieu de centaines                            |
| Animations d'interface                         | `motion` (avec `LazyMotion`)          | Animations fluides, chargées par morceaux                                                             |
| Confettis de bienvenue                         | `canvas-confetti` (import dynamique)  | Léger, désactivé en mouvement réduit                                                                  |
| Enseignes et années dans la scène              | Textures canvas                       | Texte net dans la 3D sans police 3D ni DOM supplémentaire                                             |
| Voix des guides, lecture                       | Web Speech API                        | Natif du navigateur, aucun fichier audio                                                              |
| Ambiance sonore                                | Web Audio API (vent procédural)       | Aucun fichier son à télécharger                                                                       |

**Règles appliquées :** three.js n'est chargé que sur `/musee`, après le premier affichage. Seules les propriétés `transform` et `opacity` sont animées (accélération GPU). Avec `prefers-reduced-motion`, toutes les animations sont coupées ou remplacées par un simple fondu.

**Compromis accepté :** la 3D reste la partie la plus lourde du site. C'est pourquoi le mode simple existe et propose tout le contenu sans 3D.

### 5.5 Composants et qualité du code

- **Radix UI Dialog** pour les fenêtres : piège du focus, retour du focus, fermeture avec Échap et attributs ARIA corrects.
- **TypeScript strict** : le contrat des données (`Oeuvre`, `Reve`, `Salle`) est typé, et les erreurs de contenu sont détectées au build.
- **ESLint** (avec frontières entre features), **Prettier** (avec tri des classes Tailwind), **Husky + lint-staged** avant chaque commit.
- **Une commande de validation** : `npm run validate` enchaîne lint, vérification des types, formatage et build.

---

## 6. Backend : le musée vivant

Détails complets dans [`docs/BACKEND.md`](docs/BACKEND.md).

### Pourquoi Supabase

| Option étudiée                              | Problème rencontré                                                                             | Décision    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- |
| Flask + SQLite sur un hébergeur gratuit     | Le serveur s'endort (30 à 50 s d'attente au réveil) et le disque est effacé au redémarrage     | Écartée     |
| Next.js avec routes API + SQLite sur Vercel | Pas de disque permanent sur Vercel, et obligation d'abandonner l'export statique               | Écartée     |
| **Site statique + Supabase**                | Aucun serveur à maintenir, base PostgreSQL permanente, authentification et temps réel intégrés | **Retenue** |

### Ce que fait le backend

- **Livre d'or partagé** : les mots de tous les visiteurs (prénom, n° de billet, date, mission accomplie).
- **Temps réel** : un mot signé sur un téléphone apparaît en direct sur les autres écrans.
- **Compteur** : « N voyageurs ont signé le livre de 2046 ».
- **Bureau du conservateur** (`/admin`) : statistiques (signatures par jour, guides préférés, missions accomplies, score moyen) et modération (masquer, afficher, supprimer).

### Sécurité

| Mesure                          | Effet                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ |
| Row Level Security (PostgreSQL) | Un visiteur peut seulement **ajouter** un mot et **lire** les mots visibles    |
| Fonction `est_admin()`          | Seul l'administrateur peut masquer ou supprimer un mot                         |
| Inscriptions désactivées        | Aucun compte ne peut être créé depuis le site, l'admin est créé à la main      |
| Clé publique uniquement         | Aucune clé secrète dans le code ni dans le dépôt (`.env.local` ignoré par Git) |
| Contraintes SQL                 | Longueur des textes, format du billet et valeurs de guide vérifiés par la base |
| Trigger anti-spam               | Limite du nombre de signatures par minute et par billet                        |
| Filtre de bienveillance         | Les mots grossiers sont refusés avant l'envoi                                  |
| Affichage sûr                   | Aucun HTML injecté : React échappe tous les textes des visiteurs               |

### Résilience

Si Supabase ne répond pas en moins de 4 secondes, le livre bascule automatiquement en **mode local** (le mot reste sur l'appareil) : la page ne casse jamais. La bibliothèque Supabase (environ 50 Ko compressés) n'est chargée que sur `/reves` et `/admin`.

### Data Detective : le registre du gardien

**Le résultat vérifié** : le compteur sous le ciel du livre d'or, « N étoiles · N idées pour 2046 ». N est
le nombre **réel** d'idées uniques reçues par la page (0 au départ, puis ce que les visiteurs ajoutent) ;
les mots d'exemple du livre et la démonstration ne sont jamais comptés.

**La règle** : 1 étoile = 1 message unique (même identifiant = même message).

| Anomalie                                                           | Comment elle arrive                                                                                                                                         | Ce que fait le gardien                                                                                                                                                                     |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Même identifiant reçu deux fois                                    | Le mot arrive au chargement de la page **et** par le temps réel (c'est le cas du mot que l'on vient de signer : réponse de l'envoi puis écho du temps réel) | **Doublon sûr** : compté une seule fois, automatiquement ; la preuve (sources et heures) est affichée                                                                                      |
| Même auteur + même texte à moins de 2 min, identifiants différents | Double appui sur « Signer » (deux onglets, réseau lent)                                                                                                     | **Doublon probable** : compté deux fois tant qu'un visiteur n'a pas décidé. « Accepter la correction » retire l'étoile ; « Laisser à vérifier » la garde avec un anneau. Motif obligatoire |

Deux personnes différentes qui ont la même idée ne sont **pas** des doublons (auteur différent).

#### Data Detective : comment tester (90 secondes)

1. Ouvrir **`/reves/#registre`** (lien direct : le registre s'ouvre), ou aller au livre d'or puis cliquer
   « **Pourquoi N étoiles ?** » sous le compteur. La règle et « Le ciel en direct » apparaissent : copies
   reçues → messages uniques, et la liste des messages comptés avec identifiant, source et heure.
2. Cliquer « **Rejouer une anomalie** ». Un **scénario de démonstration** (données inventées, signalées
   comme telles, sans effet sur le vrai compteur) arrive : 12 idées, l'idée d'Aïcha reçue deux fois
   (chargement puis temps réel, même identifiant) et Moussa qui appuie deux fois sur « Signer ».
   Résultat : **14 copies reçues → 13 messages uniques**, Aïcha corrigée automatiquement, Moussa
   « à décider ».
3. Cliquer « Accepter la correction » sans motif : refusé (« Écrivez un motif d'au moins 3 caractères… »).
4. Écrire un motif puis « **Accepter la correction** » : **13 → 12**, l'étoile s'efface du ciel de la
   démonstration, la décision s'affiche dans « **Décisions du gardien** » (avant → après, choix, motif).
5. Recharger la page : la décision est toujours dans l'historique. Rejouer à nouveau et choisir
   « Laisser à vérifier » : 12 → 13, l'étoile est entourée d'un anneau ; les deux décisions restent.

#### Où sont les données

- Messages : table `public.signatures` (existante). Journal des copies reçues : en mémoire dans la page.
- Décisions : sauvegardées sur l'appareil (store) **et** dans `public.gardien_decisions` (Supabase,
  `supabase/gardien.sql`, lecture et ajout publics par RLS, jamais de modification). Hors ligne, elles
  partent au prochain chargement. Les décisions partagées s'appliquent pour tous les visiteurs.
- Scénario de démonstration : `src/data/gardien-scenario.json` (fixe : le rejeu marche même si Supabase
  est indisponible).
- Code : `src/lib/gardien.ts` (règles, fonctions pures), `src/lib/useRegistre.ts`,
  `src/lib/gardienStockage.ts`, `src/store/sliceGardien.ts`, `src/features/gardien/` (panneau).

---

## 7. Qualité : performance, accessibilité, mobile, SEO

### 7.1 Résultats mesurés

Mesures réalisées avec **PageSpeed Insights** (Lighthouse exécuté sur les serveurs de Google) sur la version en ligne.

| Page                           | Appareil            | Performance | Accessibilité | Bonnes pratiques | SEO     |
| ------------------------------ | ------------------- | ----------- | ------------- | ---------------- | ------- |
| Accueil `/`                    | Mobile              | **100**     | **100**       | **100**          | **100** |
| Accueil `/`                    | Ordinateur          | **100**     | **100**       | **100**          | **100** |
| Fiche d'œuvre `/oeuvre/crispr` | Mobile              | **99**      | **100**       | **100**          | **100** |
| Mode simple `/simple`          | Mobile (Lighthouse) | **99**      | **100**       | **100**          | **100** |

Lors du premier audit, toutes les pages obtenaient déjà 100 en Accessibilité, Bonnes pratiques et SEO. Seule la performance a demandé un travail ciblé, décrit ci-dessous.

### 7.2 Performance : ce que nous avons optimisé

| Problème mesuré                                  | Action                                                                     | Résultat                                              |
| ------------------------------------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------- |
| Portraits PNG de 0,9 à 1,5 Mo                    | Script `sharp` : WebP en 128 et 256 px, `srcset` et `sizes`                | Portraits de 6 à 16 Ko (environ 100 fois plus légers) |
| Images d'œuvres trop grandes                     | WebP en 480 et 960 px, `fetchpriority` sur l'image principale              | Téléchargement réduit sur mobile                      |
| Décalage de mise en page sur `/guide` (CLS 0,48) | Place réservée pour chaque image (`width`, `height`, `aspect-ratio`)       | Page stable au chargement                             |
| JavaScript lourd sur `/musee`                    | three.js chargé après le premier affichage, textures dessinées une par une | Premier affichage immédiat                            |
| CSS de polices bloquant                          | `next/font/local`, préchargement des 2 polices principales                 | Moins de blocage au rendu                             |
| JavaScript ancien inutile                        | `browserslist` ciblant les navigateurs modernes                            | Code plus léger                                       |
| Fichiers inutilisés (plus de 9 Mo)               | Supprimés du dépôt                                                         | Déploiement allégé                                    |

### 7.3 Accessibilité

- **Mode simple** (`/simple`) : toutes les œuvres en texte, taille de texte réglable (A− / A+), lecture à voix haute, sans 3D.
- **Clavier** : tout le site se parcourt avec Tab, Entrée, Échap et les flèches. Le focus est toujours visible.
- **Lecteurs d'écran** : textes alternatifs précis sur chaque image, tableaux équivalents aux graphiques, `aria-live` utilisé seulement lors d'une action (pas d'annonces en continu).
- **Mouvement réduit** : avec `prefers-reduced-motion`, plus de rotations, d'envols ni de parallaxe.
- **Contraste** : niveau AA vérifié sur chaque couleur, y compris les 5 couleurs des salles.
- **Cibles tactiles** : au moins 44 px.
- **Couleur jamais seule** : chaque salle a une couleur, une icône et un nom.
- **Sans compte** : aucun mot de passe ni formulaire d'inscription pour visiter.

### 7.4 Mobile et responsive

- Testé de **360 px** (petit téléphone) à **1440 px** (grand écran), en portrait et en paysage, et en zoom 200 %.
- Commandes tactiles dédiées au jeu (▲ ▼ ◀ ▶) avec arrêt garanti au relâchement du doigt.
- Densité de pixels limitée à 1,5 et antialiasing coupé dans la scène 3D sur mobile.
- Vérifié sur un vrai téléphone, sur le site en ligne.

### 7.5 SEO et partage

- Titre et description uniques par page, langue déclarée, structure de titres logique.
- Balises **Open Graph** et **Twitter** avec une image de partage de 1200 × 630 px.
- Les 12 fiches d'œuvre sont des pages HTML statiques indexables.
- `/admin` est exclu de l'indexation (`noindex`).

### 7.6 Sobriété numérique

Images en WebP, 3D chargée seulement là où elle sert, aucune police ni aucun son téléchargés depuis un service tiers, bibliothèque Supabase chargée sur deux pages seulement, et site statique servi par un CDN.

---

## 8. Outils de mesure utilisés

| Outil                                           | Ce que nous avons vérifié                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [PageSpeed Insights](https://pagespeed.web.dev) | Performance, accessibilité, bonnes pratiques et SEO, sur mobile et ordinateur, en conditions réelles |
| Lighthouse (Chrome DevTools)                    | Audits locaux avant chaque déploiement                                                               |
| Chrome DevTools, mode appareil                  | Rendu de 360 à 1440 px, portrait et paysage                                                          |
| Chrome DevTools, onglet Network                 | Poids des pages, réseau lent (Slow 4G), mode hors ligne                                              |
| Chrome DevTools, onglet Rendering               | Émulation de `prefers-reduced-motion`, polices réellement utilisées                                  |
| [opengraph.xyz](https://www.opengraph.xyz)      | Aperçu du lien partagé sur les réseaux sociaux                                                       |
| Navigation au clavier seul                      | Parcours complet sans souris                                                                         |
| Téléphone réel                                  | Parcours complet sur le site en ligne                                                                |
| `npm run validate`                              | Lint, types, formatage et build à chaque modification                                                |

---

## 9. Contenu et sources

Les œuvres du **passé** sont **réelles, datées et sourcées** (lien Wikipédia dans chaque fiche). Les œuvres du **futur** sont **imaginées** et présentées comme des « souvenirs du futur ».

| Œuvre                         | Année     | Image                                                                   | Crédit                                                |
| ----------------------------- | --------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| Le smartphone tactile         | 2007      | Le premier iPhone à Macworld 2007                                       | ArnoldReinhold, Wikimedia Commons, CC BY-SA 4.0       |
| La Grande Muraille verte      | 2007      | Vue aérienne du Sahel                                                   | Agenzia Dire, Wikimedia Commons, CC BY-SA 4.0         |
| L'école gratuite en ligne     | 2008      | Illustration                                                            | Illustration originale, Khaïma 2046                   |
| Les ciseaux génétiques CRISPR | 2012      | Protéine Cas9 (PDB 4un3)                                                | David Goodsell, Wikimedia Commons, CC BY 3.0          |
| Les ondes gravitationnelles   | 2015      | Observatoire LIGO de Livingston                                         | Caltech/MIT/LIGO Laboratory, domaine public           |
| Les vaccins à ARN messager    | 2020      | Flacon et seringue de la première vaccination (Science Museum, Londres) | The wub, Wikimedia Commons, CC BY-SA 4.0              |
| Le télescope James Webb       | 2021      | Vue d'artiste                                                           | NASA, domaine public                                  |
| Les 5 œuvres du futur         | 2031–2045 | Illustrations                                                           | Générées par IA ou originales, signalées comme telles |

Les images sous licence CC BY-SA ont été redimensionnées et converties, comme indiqué dans leur crédit.

---

## 10. Lancer le projet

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

## 11. Limites connues et pistes

**Limites assumées :**

- Le score, le rang et la mention « mission accomplie » sont calculés dans le navigateur : ils ne sont pas vérifiés par le serveur. C'est acceptable pour un musée, et la modération permet de masquer tout abus.
- La scène 3D reste exigeante pour les appareils très anciens : le mode simple est là pour eux.
- Le site est en français uniquement.

**Pistes :**

- Versions en arabe (hassaniya), pulaar, soninké et wolof.
- Audiodescription complète des œuvres.
- Expositions éphémères proposées et votées par les visiteurs.

---

## 12. Équipe et licence

<img src="docs/assets/nebrase.png" alt="Logo de l'équipe Nebrase : une lanterne dorée qui éclaire la nuit, reliée à des circuits" width="96" align="left" />

**Équipe Nebrase** — _nebras_, la lanterne qui éclaire la nuit : celle de la Nuit de l'Info, et celle qui guide les visiteurs vers 2046.

Conception, développement, contenu.

<br clear="left" />

**Méthode :** travail itératif par sprints, une branche Git par fonctionnalité, validation automatique avant chaque fusion. Le développement a été assisté par des outils d'IA (Claude Code), utilisés sous notre direction : chaque plan a été relu, chaque fonctionnalité testée par l'équipe.

**Bande-annonce :** [vidéo sur YouTube](https://www.youtube.com/watch?v=D5BWiWJ1ntU), chaîne [Khaïma 2046](https://www.youtube.com/channel/UCgPSP6rp_65wpqFHZlGAWMQ). Voix off générée avec Piper TTS (voix `fr-siwis-medium`, CC BY 4.0).

**Licence :** le code est publié sous licence [MIT](LICENSE). Les images restent sous la licence de leurs auteurs (voir la section 9).

<div align="center">

**Khaïma 2046** — équipe Nebrase · La Nuit de l'Info 2026 · Nouakchott

</div>
