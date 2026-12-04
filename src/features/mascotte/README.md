# Feature `mascotte` — défi « Faire revenir une mascotte d'antan »

La mascotte, c'est le **guide choisi** par le visiteur (Mariem, Cheikh Ahmed, Nour) ; en visite libre,
**Nour** accompagne quand même. Un seul personnage : le portrait (`PortraitGuide`) et la bulle du guide.

- `components/Mascotte.tsx` : portrait-bouton, bulle, « Réduire », « Faire taire ».
  - `disposition="coin"` : dans le musée (colonne gauche de la piste, via `jeu/GuideCoin`).
  - `disposition="ligne"` : dans la page (/simple, /reves), jamais par-dessus le contenu.
- `components/ReglagesMascotte.tsx` : réglages dans le `Dialog` Radix (Échap rend le focus au portrait).
- `lib/reglages.ts` : niveau (Discrète / Normale / Bavarde), réduite, muette, mode insistant.
  Clé localStorage **dédiée** `khaima-mascotte` (try/catch, défauts) : la sauvegarde du musée ne change pas.
- Textes : `src/data/mascotte.json`.

Documentation pour le jury : `docs/DEFI-MASCOTTE.md`.
