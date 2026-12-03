# Validation du Sprint 4 — « Finition et livraison »

Checklist finale avant la livraison au jury. Cochez chaque case.
Le projet est livrable quand **toutes** les cases 🔴 sont cochées.

## 1. Qualité automatique

```bash
npm install
npm run validate   # lint + types + format + build
```

- [ ] 🔴 lint, typecheck, format:check : 0 erreur
- [ ] 🔴 build : les routes `/`, `/musee`, `/reves`, `/simple` apparaissent et `out/` est créé
- [ ] 🔴 `npm run build && npm start` : le site statique fonctionne en local

## 2. US-4.1 · Mur des rêves (`/reves/`)

- [ ] 🔴 Ciel de nuit, étoiles, vitre au centre (desktop) / feuille du bas (mobile)
- [ ] 🔴 « x/4 souvenirs sauvés » juste ; « · merci ! » seulement si au moins 1 souvenir est sauvé
- [ ] 🔴 Accessible depuis « Allumer votre étoile » (compteur à 4/4) et directement par l'URL (même à 0/4)
- [ ] 🔴 Champ vide + « Allumer mon étoile » → message d'erreur sous le champ, focus dans le champ, le lecteur d'écran lit l'erreur
- [ ] 🔴 Le message d'erreur disparaît dès qu'on tape
- [ ] 🔴 Compteur « n/120 caractères » ; impossible de dépasser 120
- [ ] 🔴 Le rêve apparaît comme étoile avec son texte ; « Votre étoile brille » annoncé
- [ ] 🔴 3 exemples marqués « exemple », puis les rêves du visiteur ; conservés après rechargement
- [ ] 🔴 « Recommencer la visite » → accueil, compteur du musée revenu à 0/4 (les rêves restent)
- [ ] 🔴 Onglet Network : aucun chunk `three` sur `/reves/`

## 3. US-4.2 · Accessibilité

- [ ] 🔴 axe DevTools : 0 erreur sur `/`, `/musee/`, `/reves/`, `/simple/`
- [ ] 🔴 Lighthouse Accessibilité ≥ 95 sur les 4 pages (mobile et desktop)
- [ ] 🔴 Un seul `h1` par page, titres dans l'ordre (extension HeadingsMap ou axe)
- [ ] 🔴 `<title>` différent sur chaque page, y compris la page 404 (« salle introuvable »)
- [ ] 🔴 Contrastes vérifiés : texte sur vitre ≥ 4,5:1 ; pastilles « M » en nuit sur porte (5,83:1) ;
      encre sur porte (4,77:1) conforme ; sable-clair sur porte (2,73:1) n'est plus utilisé pour du texte
- [ ] 🔴 Visite complète au clavier : accueil → musée → ← → / Entrée / Échap → Porte → sauver 4 souvenirs → mur des rêves → recommencer
- [ ] 🔴 Focus toujours visible (contour orange) et jamais perdu après une fermeture (cartel, fenêtre, visite)
- [ ] 🔴 Cibles tactiles ≥ 44 px (boutons, liens isolés, lien « Mode simple » de l'accueil)
- [ ] 🔴 Lecteur d'écran (NVDA + Firefox ou VoiceOver + Safari) : annonces de l'œuvre visée, de la Porte, du souvenir sauvé, de l'étoile
- [ ] 🔴 `prefers-reduced-motion` activé : aucune animation, caméra sans glissement, pas d'éclat de la Porte, étoiles fixes
- [ ] 🔴 Zoom navigateur 200 % : rien d'illisible ni de coupé sur les 4 pages

## 4. US-4.3 · Performance

- [ ] 🔴 Lighthouse Performance ≥ 85 sur `/` (mobile)
- [ ] 🔴 JS initial de `/` < 200 Ko gzip (onglet Network, filtre JS, colonne « Transferred »)
- [ ] 🔴 Aucun chunk `three` sur `/`, `/simple/`, `/reves/`
- [ ] 🟡 Premier affichage < 3 s en 4G (Network → « Fast 4G », vider le cache)
- [ ] 🟡 `/musee/` fluide sur un téléphone moyen (défilement, Porte, lanterne)
- [ ] 🟡 Profiler React : aucun re-rendu continu pendant le défilement (seulement aux changements d'année)

## 5. US-4.4 · Navigateurs et appareils

| Navigateur / appareil           | `/` | `/musee/` | `/reves/` | `/simple/` | Lecture audio |
| ------------------------------- | --- | --------- | --------- | ---------- | ------------- |
| Chrome (desktop)                | [ ] | [ ]       | [ ]       | [ ]        | [ ]           |
| Firefox (desktop)               | [ ] | [ ]       | [ ]       | [ ]        | [ ]           |
| Safari (macOS ou iOS)           | [ ] | [ ]       | [ ]       | [ ]        | [ ]           |
| Edge (desktop)                  | [ ] | [ ]       | [ ]       | [ ]        | [ ]           |
| Vrai téléphone Android (Chrome) | [ ] | [ ]       | [ ]       | [ ]        | [ ]           |
| Navigateur sans WebGL (secours) | [ ] | [ ]       | [ ]       | [ ]        | —             |

- [ ] 🔴 Mobile réel : défilement au doigt, lanterne au doigt, feuille de Mariem, feuille du mur des rêves
- [ ] 🔴 En portrait, la caméra passe à travers l'arche de la Porte
- [ ] 🔴 3 personnes extérieures testent sans explication (notez ci-dessous ce qui les bloque)

## 6. US-4.5 · Livraison

- [ ] 🔴 README complété : lien du site, 4 captures dans `docs/captures/`, équipe
- [ ] 🔴 Lien du site testé depuis un autre appareil et un autre réseau
- [ ] 🔴 Vidéo de 30 à 60 s (parcours : accueil → Porte → sauver un souvenir → étoile)
- [ ] 🔴 `master` à jour, aucune PR ouverte oubliée, déploiement Vercel vert

## 7. Retours

| Type         | Où             | Retour |
| ------------ | -------------- | ------ |
| 🔴 / 🟡 / 💡 | page / fichier | …      |
