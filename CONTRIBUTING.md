# Contribuer à Khaïma 2046

Bienvenue ! Vous pouvez faire votre première PR le jour même.

## Démarrer (10 minutes)

1. Lire `README.md` puis `CLAUDE.md` (règles du projet).
2. `npm install` puis `npm run dev` → http://localhost:3000
3. Choisir une story 🌱 dans `docs/user-stories.md` (ou dans GitHub Projects).

## Workflow

```bash
git checkout master && git pull
git checkout -b feat/US-2.4-hud
# … travail …
npm run validate
git commit -m "feat(galerie): ajoute la barre du temps (US-2.4)"
git push -u origin feat/US-2.4-hud
```

Puis ouvrir une Pull Request : le modèle de PR s'affiche, cochez-le. L'autre ingénieur relit.

## Qui fait quoi

| Dossier                                                                                                                | Responsable                          |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `src/features/scene/`, `src/features/souvenirs/`, `store/sliceTemps.ts`, `store/sliceSouvenirs.ts`                     | Ingénieur A                          |
| `src/features/galerie/`, `guide/`, `reves/`, `simple/`, `accueil/`, `store/sliceGuide.ts`, `store/slicePreferences.ts` | Ingénieur B                          |
| `src/lib/types.ts`, `src/store/index.ts`, `src/styles/tokens.css`, `src/components/ui/`                                | Partagé : PR dédiée, accord des deux |

## Ajouter une feature

```
src/features/<nom>/
├── index.ts       API publique (seul point d'import pour les autres)
├── <Nom>.tsx
├── components/
├── slice.ts       (si elle a un état, puis l'ajouter dans store/index.ts)
└── README.md      5 lignes : rôle, responsable, stories
```

## Avec Claude Code (cloud ou VS Code)

Une session = une story = une branche = une PR. Exemple de demande :

> Implémente US-2.4 (docs/user-stories.md) en respectant CLAUDE.md.
> Travaille uniquement dans src/features/galerie/.
> Vérifie les critères d'acceptation et lance npm run validate avant de terminer.

Relisez toujours le diff avant de fusionner.
