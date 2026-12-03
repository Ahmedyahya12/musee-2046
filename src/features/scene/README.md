# features/scene — la scène 3D

**Responsable :** Ingénieur A · **Sprints :** 2 et 3

React Three Fiber + drei. Désert, chemin de lumière, socles, Porte 2026, brouillard, lanterne, caméra pilotée par le défilement.

- US-2.1 désert ✅ · US-2.2 défilement = temps ✅ · US-2.3 œuvres sur socles ✅ · US-2.7 chargement + secours sans WebGL ✅
- US-3.1 Porte ✅ · US-3.2 brouillard ✅ · US-3.3 lanterne ✅ · US-3.7 ciel ✅

### Sprint 3

```
lib/ambiance.ts             état partagé lu dans les useFrame (année décimale, au-delà, futur 0→1, éclat, temps au-delà)
lib/ciel.ts                 palette aube / midi / couchant (tokens --color-ciel-*) + voile de brume
components/HorlogeFutur     met à jour l'ambiance à chaque image
components/Ciel             uniforms mis à jour via ref (aucune texture recréée)
components/Lumieres         lumières du Sprint 2, refroidies au-delà de la Porte
components/Porte            arche orange à 2026, éclat au franchissement
components/Brouillard       couleur de l'horizon / brume ; s'épaissit, mais le souvenir non sauvé le plus proche reste visible
components/Lanterne         lumière chaude sous le pointeur, au-delà de la Porte
```

## Structure

```
index.ts               API publique : <Scene />
Scene.tsx              client : décor SVG, test WebGL, next/dynamic(Desert3D, { ssr: false }),
                       message de chargement (role="status") ou écran « sans 3D »
Desert3D.tsx           <Canvas> : lumières, brouillard, décor, <ScrollControls> (caméra + œuvres)
components/            Ciel, Soleil, Dunes, CheminLumiere,
                       CameraAdaptative (FOV + hauteur selon l'écran),
                       CameraTemps (défilement → z, regard, setAnnee ; cible du store → défilement),
                       Oeuvres / Oeuvre (socle + forme, clic → viser + ouvrir),
                       Chargement, SansWebGL
formes/                une forme par fichier + registre index.ts (Defaut si inconnue)
lib/chemin.ts          longueur du chemin, anneeVersZ()
lib/layout.ts          offset ↔ année, positionCamera(), placerOeuvres()
lib/couleurs.ts        couleurs des tokens → THREE.Color (+ couleurSalle)
lib/mouvement.ts       usePrefereMoinsDeMouvement()
lib/webgl.ts           useWebGL()
```

## Communication avec l'interface (store `useMusee`)

- Écrit : `setAnnee` (chaque image, seulement si l'année change), `viser` + `ouvrir` (clic sur une œuvre).
- Lit : `cible` (abonnement) → défilement jusqu'à l'œuvre visée.

## Règles

- Chargé avec `next/dynamic` + `ssr: false` (jamais dans le premier rendu de la page).
- Couleurs : uniquement via `lib/couleurs.ts` (ajouter la classe du token dans `CLASSES_TOKENS`), jamais de `#xxxxxx`.
- Dans `useFrame`, lire le store avec `useMusee.getState()`.
- Formes simples uniquement (pas de .glb lourd). Une forme = un fichier dans `formes/`, enregistrée dans `formes/index.ts`.
- `dpr={[1, 2]}` ; `prefers-reduced-motion` → `damping` 0 (pas de glissement de caméra).
- N'exporter que via `index.ts`.
