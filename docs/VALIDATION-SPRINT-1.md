# Validation du Sprint 1 — « Le musée existe »

Cochez chaque case. Le sprint est validé quand **toutes** les cases 🔴 sont cochées.
Notez vos retours en bas (🔴 bug / 🟡 amélioration / 💡 idée) : ils ouvrent le Sprint 2.

## 0. Prérequis

- [ ] Node.js **20.9 ou plus** (`node -v`) — conseillé : 22 (voir `.nvmrc`)
- [ ] npm 10+ (`npm -v`)
- [ ] VS Code + extensions recommandées (VS Code les propose à l'ouverture : Claude Code, ESLint, Prettier, Tailwind CSS)

## 1. Installation et lancement

```bash
cd musee-2046
npm install
npm run dev
```

- [ ] 🔴 `npm install` se termine sans erreur
- [ ] 🔴 `npm run dev` affiche `Local: http://localhost:3000`
- [ ] 🔴 http://localhost:3000 affiche l'accueil sans erreur dans la console (F12)

## 2. Qualité automatique

```bash
npm run validate
```

- [ ] 🔴 lint : 0 erreur
- [ ] 🔴 typecheck : 0 erreur
- [ ] 🔴 format:check : « All matched files use Prettier code style! »
- [ ] 🔴 build : les routes `/`, `/musee`, `/reves`, `/simple` apparaissent dans le résumé et le dossier `out/` est créé

## 3. US-1.5 · Accueil (`/`)

- [ ] 🔴 Titre « Musée 2046 », phrase de Mariem, 3 choix visibles
- [ ] 🔴 Un seul bouton foncé : « Commencer la visite »
- [ ] 🔴 « Commencer » → `/musee/` (écran « ouvre au sprint 2 »), « Mode simple » → `/simple/`
- [ ] 🔴 Mobile (F12 → mode appareil, 360 px) : rien ne déborde, la vitre est en bas
- [ ] 🔴 Clavier : Tab affiche d'abord « Aller au contenu », puis chaque lien avec un contour orange

## 4. US-1.6 · Mode simple (`/simple/`)

- [ ] 🔴 10 œuvres : 6 dans « Le passé », 4 dans « Le futur » marquées « imaginé »
- [ ] 🔴 A+ / A− changent la taille du texte ; recharger la page garde la taille choisie
- [ ] 🔴 « Écouter » lit une œuvre en français ; recliquer arrête (Chrome / Edge)
- [ ] 🔴 « Tout lire à voix haute » lit tout le musée
- [ ] 🔴 Chaque œuvre du passé a un lien « Source » qui s'ouvre dans un nouvel onglet
- [ ] 🔴 Tout est utilisable au clavier (Tab, Entrée, Espace)
- [ ] 🔴 Lighthouse (F12 → Lighthouse → Accessibilité) ≥ 95

## 5. US-1.3 · Contenu (`src/data/oeuvres.json`)

- [ ] 🔴 Relire les 10 textes : aucune faute
- [ ] 🔴 Vérifier les 6 sources (années, noms, prix Nobel)
- [ ] 🟡 Test d'extension : ajouter une 11ᵉ œuvre au JSON → elle apparaît dans `/simple/` sans toucher au code (puis l'enlever)

## 6. US-1.1, 1.2, 1.4 · Organisation

- [ ] 🔴 La structure correspond à `CLAUDE.md` (features/, components/ui, lib, store en 4 slices, styles/tokens.css)
- [ ] 🔴 Un import interdit (`@/features/simple/components/LigneOeuvre` depuis une page) déclenche une erreur ESLint
- [ ] 🔴 `git commit` lance automatiquement lint-staged (Husky) — après `git init` ou dans votre dépôt GitHub

## 7. US-1.7 · Déploiement

- [ ] 🔴 Dépôt GitHub créé, code poussé sur `main`
- [ ] 🔴 Projet importé sur Vercel (framework : Next.js) → lien public qui fonctionne
- [ ] 🟡 Une PR de test crée bien une URL de prévisualisation

## 8. Retours pour le Sprint 2

| Type         | Où             | Retour |
| ------------ | -------------- | ------ |
| 🔴 / 🟡 / 💡 | page / fichier | …      |
