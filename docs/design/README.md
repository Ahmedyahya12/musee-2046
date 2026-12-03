# Design — « verre & sable »

**Maquettes (canvas Claude Design, desktop + mobile, cliquables) :**
https://claude.ai/artifact/LXVshNbxz2U1cSVbcRuMS3

Idée : _le verre naît du sable_. Le musée est un désert ; chaque panneau d'interface est une vitre posée sur la scène.

## Couleurs et tokens

- Code : `src/styles/tokens.css` (source unique)
- Figma : `docs/design/tokens.json` (format Design Tokens, importable avec Tokens Studio)

## Pages et parcours

| Page          | Route      | Écrans de la maquette                                                                    | Sprint |
| ------------- | ---------- | ---------------------------------------------------------------------------------------- | ------ |
| Accueil       | `/`        | 1 · Accueil                                                                              | 1 ✅   |
| Musée         | `/musee/`  | 2 · Galerie du passé, 3 · Cartel ouvert, 4 · Au-delà de la Porte, 5 · Visite avec Mariem | 2–3    |
| Mur des rêves | `/reves/`  | 6 · Mur des rêves                                                                        | 4      |
| Mode simple   | `/simple/` | 7 · Mode simple                                                                          | 1 ✅   |

```
Accueil ──Commencer──▶ Musée (défilement 2006 → 2046)
   │                     ├─ clic œuvre ─▶ Cartel ─▶ Cartel ouvert (Dialog)
   │                     ├─ 2026 ─▶ La Porte ─▶ Futur (brouillard + lanterne)
   │                     └─ tous les souvenirs ─▶ Mur des rêves ─Recommencer─▶ Accueil
   ├──Visite guidée──▶ Musée ?guide=1 (Mariem, 6 étapes)
   └──Mode simple──▶ /simple (accessible partout depuis la barre du bas)
```

## Règles visuelles

- Un seul bouton principal (encre) par écran ; 4 vitres max à l'écran.
- Repères fixes : logo haut-gauche, année haut-droite, barre du temps en bas.
- Passé net et coloré ; futur gris et brumeux jusqu'à ce qu'il soit sauvé.
