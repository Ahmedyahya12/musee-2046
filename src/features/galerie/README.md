# features/galerie — l'interface au-dessus de la scène

**Responsable :** Ingénieur B · **Sprints :** 2 et 3

Hud (logo + année), barre du temps, cartel, cartel ouvert (`components/ui/Dialog`), navigation clavier.

- US-2.4 repères ✅ · US-2.5 cartel ✅ · US-2.6 clavier ✅ · US-3.4 compteur ✅ · US-3.6 audio ✅
- Sprint 3 : `MessagePorte` (US-3.1), `ToastSouvenir` (US-3.3), `Compteur` + `lib/useSouvenirsSauves` (US-3.4),
  `lib/focus.ts` (C-1 : focus rendu à l'ouvreur du cartel), emplacement `guide` (US-3.5)

## Structure

```
index.ts                  API publique : <Galerie scene={…} />
Galerie.tsx               <main>, titre et consignes masqués, HUD, cartel, Dialog
components/Logo           haut-gauche → accueil
components/Annee          haut-droite : année du store + « Encore N ans avant la Porte » / « Au-delà de la Porte »
components/BarreTemps     frise (Porte 2026), ← →, Visite avec Mariem, Mode simple
components/Cartel         petit cartel (bouton principal « Lire l'histoire »)
components/CartelOuvert   Dialog : histoire, Qui ?, L'idée, Ce qui a changé, source ou « Souvenir du futur »
components/Annonce        aria-live : uniquement sur action explicite (jamais au défilement)
components/Indice         aide de départ (2006)
lib/navigation.ts         voisine(), adjacente(), naviguer(), allerA()
lib/useClavier.ts         ← → Entrée Échap (inactif si Dialog ouvert ou focus dans un champ)
```

## Règles

- Ne jamais importer `features/scene` : la page assemble, tout passe par le store.
- 4 vitres maximum visibles en même temps (logo, année, cartel, barre).
- Un seul bouton `principal` par écran (le cartel est masqué pendant le Dialog).
- Tout est utilisable au clavier (← → Entrée Échap).
