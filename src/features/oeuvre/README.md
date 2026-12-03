# features/oeuvre — une page par œuvre (W6, finalisation)

Route : `src/app/oeuvre/[id]/page.tsx` → `/oeuvre/<id>/`, une page HTML statique par œuvre de
`src/data/oeuvres.json` (`generateStaticParams`, `dynamicParams = false`, compatible `output: "export"`).

- `FicheOeuvre.tsx` : titre (h1), réel ou imaginé, image et crédit, Écouter, histoire, Qui / L'idée /
  Ce qui a changé, source, œuvre précédente / suivante.
- Aucune 3D, aucune animation : page légère, lisible par tous.
- Liens entrants : fenêtre « Lire l'histoire » (galerie) et mode simple. Toujours via `ROUTES.oeuvre(id)`.
