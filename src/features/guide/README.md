# features/guide — la visite avec Mariem

**Responsable :** Ingénieur B · **Sprint :** 3 · US-3.5 ✅ (+ US-3.6 Écouter)

Textes dans `src/data/guide.json` (6 étapes). État dans `store/sliceGuide.ts`.
Chaque étape vise une œuvre (`oeuvreId`) ou, à défaut, une année (`annee`) : la scène y déplace la caméra.

## Structure

```
index.ts                    API publique : <Visite />
Visite.tsx                  étape → caméra (viser / viserAnnee), Échap = quitter (phase de capture)
components/LecteurUrl.tsx   useSearchParams dans <Suspense> : ?guide=1 démarre, sortie → URL nettoyée
components/VitreMariem.tsx  avatar, « Étape x sur n », texte (aria-live), Écouter, Précédent, Suivant, Quitter
lib/focus.ts                focus sur la vitre au démarrage, rendu à l'élément d'origine à la sortie
```

## Règles

- La page assemble `<Galerie guide={<Visite />} />` : aucun import entre features, tout passe par le store.
- Pendant la visite : petit cartel masqué ; sur mobile la barre du temps aussi (lien « Mode simple » dans la feuille).
- Un clic ou Entrée sur une œuvre quitte la visite puis agit normalement.
