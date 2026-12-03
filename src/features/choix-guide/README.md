# features/choix-guide — « Choisissez votre guide » (Sprint 6, C1 à C5)

Route : `src/app/guide/page.tsx` → `/guide/` (`ROUTES.choixGuide`). On y arrive par « Commencer la visite »,
« Visite guidée » (accueil) et « Changer de guide » (barre du musée).

- 4 choix (`src/data/guides.json`) : Mariem, Cheikh Ahmed, Nour, Visite libre.
- Vrais boutons radio dans un `fieldset` : clic ou flèches du clavier. « Écouter sa voix » est à côté
  du choix (voix propre à chaque guide : `voix.rate`, `voix.pitch`).
- Mobile : carrousel horizontal aimanté avec flèches ; desktop : grille.
- « Entrer dans la Khaïma » (seul bouton principal) mémorise le choix (`slicePreferences.guide`)
  puis ouvre `/musee/?guide=1` (visite avec ce guide) ou `/musee/` (visite libre).
- Textes des guides : `src/lib/guides.ts` (`guidePourVisite`, `guidePourMessages`, `texteEtape`).
- motion : uniquement l'apparition en cascade des cartes (via `components/ui/Mouvement`).
