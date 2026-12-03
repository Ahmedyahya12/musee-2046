# features/reves — le livre d'or de 2046

**Responsable :** Ingénieur B · **Sprint :** 4 (US-4.1) puis 8 (livre d'or)

Fin de visite (`/reves/`), ambiance « Aube de 2046 » : `DesertVivant` (soleil levant, dunes en parallaxe,
sable), khaïma discrète, tapis, et un **livre d'or en CSS 3D**, posé à plat (aucune 3D sur les pages ouvertes : clics fiables)
(perspective, rotateY, preserve-3d). Aucun three.js ici (règle : 3D WebGL seulement sur `/musee`).

```
index.ts                       API publique : <MurDesReves />
MurDesReves.tsx                décor, khaïma, logo, son, année 2046, titre + mot du guide, livre, statut, envol, fin de visite
livre.css                      CSS GLOBAL de la feature, classes livre-* (PAS de CSS module, voir CLAUDE.md) : tout le livre : couverture, pages, tranche, pli, papier, lignes du cahier, plume,
                               tampon, feuilles, lumières ; container queries ; mouvement réduit
components/LumieresDorees.tsx  une lumière dorée par mot, qui flotte au-dessus des dunes (aria-hidden)
components/LivreOr.tsx         livre fermé → ouvert, double page / page seule, ← →, signature (tampon, feuille, envol)
components/PageEcriture.tsx    <textarea> transparent sur un miroir (encre, plume), « Signé : », « Signer le livre »
components/PageLecture.tsx     messages manuscrits « prénom · ville » (contenu pur, sert aussi de recto)
components/Feuille.tsx         feuille qui tourne en 3D (motion), recto / verso
components/Plume.tsx           plume SVG décorative, placée par PageEcriture sans re-rendu
lib/ecriture.ts                arabe (sens, encre par mot), pagination
lib/polices.ts                 Caveat + Aref Ruqaa (next/font/google), chargées sur /reves seulement
lib/useHydrate.ts              souvenirs, rêves et signature sauvegardés, sans erreur d'hydratation
```

## Règles du livre

- **Une seule valeur d'interligne** (`--interligne`, clamp + `cqi`) : lignes du cahier, `line-height` du champ et
  du miroir. Le texte tombe sur les lignes à toutes les tailles.
- **Champ transparent + miroir** : le `<textarea>` (vrai champ, label, compteur) a un texte transparent ;
  le miroir `aria-hidden` dessine le même texte à l'encre, avec la même boîte. Pendant une composition
  (clavier Android, arabe) le champ montre son propre texte ; en contraste élevé aussi.
- **Arabe** : `dir="auto"` partout ; l'encre fraîche porte sur le dernier MOT (jamais une lettre seule,
  sinon les lettres perdent leur liaison) ; la plume se retourne et se place à gauche de la fin du texte.
- **< 600 px de large** : une seule page (d'abord la page à écrire, « Lire le livre »).
- **Mouvement réduit** : pas d'ouverture, de feuille, d'envol, de rebond ni de plume animée : des fondus.

Textes : `src/data/livre-or.json`. Exemples (10, dont 3 en arabe, mention « exemple ») :
`src/data/reves-exemples.json`, signatures « prénom · ville » dans `livre-or.json` (même ordre).
Mots du visiteur : `reves: { texte, signature }[]` (slicePreferences, persist v4 ; les anciens textes seuls
sont migrés avec le prénom sauvegardé). Dernier prénom saisi : `signature` (pré-remplit « Signé : »).

Pagination : 4 mots par page en double page, 2 en page seule ; le livre s'ouvre sur la page 1. Après
signature, la page de gauche tourne jusqu'au mot du visiteur, surligné et tamponné.
