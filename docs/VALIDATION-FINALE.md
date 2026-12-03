# Validation finale — Khaïma 2046

À cocher avant la livraison à La Nuit de l'Info. Tester sur `npm run build && npm start` (site statique réel),
puis sur l'URL en ligne. Navigateurs : Chrome, Firefox, Safari (macOS ou iOS), Chrome Android.

## 0. Qualité automatique

- [ ] `npm run validate` passe (lint + types + format + build)
- [ ] Le build génère 10 pages `out/oeuvre/<id>/index.html`
- [ ] Console du navigateur : aucune erreur sur `/`, `/musee/`, `/reves/`, `/simple/`, une page `/oeuvre/…/`, une page inexistante (hors avertissement `THREE.Clock`)
- [ ] Onglet Réseau : aucun chunk `three` sur `/`, `/simple/`, `/reves/`, `/oeuvre/…/` ; aucune requête `/lottie/…` tant que `src/data/animations.json` est à `false`

## 1. Lighthouse (mode navigation privée, mobile puis desktop)

| Page              | Performance ≥ 85 | Accessibilité ≥ 95 | Bonnes pratiques | SEO |
| ----------------- | ---------------- | ------------------ | ---------------- | --- |
| `/`               |                  |                    |                  |     |
| `/musee/`         | (indicatif)      |                    |                  |     |
| `/reves/`         |                  |                    |                  |     |
| `/simple/`        |                  |                    |                  |     |
| `/oeuvre/crispr/` |                  |                    |                  |     |

Points à surveiller s'il y a une baisse :

- accueil : vitre floutée posée sur un décor animé (rayons, grains), coûteux sur mobile bas de gamme ;
- poids des JPG (`public/oeuvres/`, viser < 200 Ko chacun) ;
- Lottie activé : bibliothèque (~100 Ko et plus) et moteur WASM téléchargés après l'affichage ;
- `/musee/` : la 3D est lourde par nature (score indicatif, le mode simple est l'alternative légère).

## 2. axe DevTools (0 erreur attendue)

- [ ] `/` · [ ] `/musee/` (cartel ouvert, fenêtre d'histoire ouverte, visite en cours, didacticiel) · [ ] `/reves/` (avec une erreur de champ) · [ ] `/simple/` (mobile et desktop) · [ ] `/oeuvre/<id>/`

## 3. Parcours clavier complet (sans souris)

- [ ] Tab : le lien d'évitement apparaît, puis le focus est toujours visible
- [ ] Accueil : Commencer, Visite guidée, Mode simple, Activer le son
- [ ] Musée : didacticiel (Suivant, Passer, Échap) ; « ? Aide » le rouvre et rend le focus
- [ ] ← → passent d'une œuvre à l'autre, même en appuyant vite ; en fin de liste, le focus reste sur un bouton
- [ ] Curseur « Année » : ← → changent l'année ; « Reculer / Avancer de 5 ans »
- [ ] Entrée ouvre le cartel (et sauve un souvenir du futur) ; « Lire l'histoire » ; précédente / suivante ; « Ouvrir la page de cette œuvre » ; Échap ferme et rend le focus
- [ ] Visite avec Mariem : Suivant / Précédent / Terminer la visite / Échap ; lien « Mode simple »
- [ ] À partir de 2045 : « Allumer votre étoile » mène au mur des rêves
- [ ] Mur des rêves : champ vide → erreur ; rêve envoyé → annoncé ; « Recommencer la visite »
- [ ] Mode simple : A− / A+, Tout lire, filtres, Précédente / Suivante (mobile), Voir toute la liste

## 4. Lecteur d'écran (NVDA ou VoiceOver)

- [ ] Chaque page annonce son titre (`<title>`) et un seul h1
- [ ] Les animations et la Mariem illustrée ne sont pas lues ; les textes à côté le sont
- [ ] Annonces : œuvre visée (« Première / Dernière œuvre » aux bouts), « Souvenir sauvé ! », nombre d'œuvres après un filtre ; rien pendant le défilement
- [ ] Mode simple mobile : « Voir toute la liste » rend toutes les œuvres lisibles

## 5. Mobile réel (360 px et un téléphone récent)

- [ ] Accueil : le décor bouge en inclinant le téléphone (Android) ; rien ne déborde
- [ ] Musée : glisser vers le haut fait avancer ; glisser horizontalement fait regarder autour puis revient au centre ; un toucher sur un stand l'ouvre toujours
- [ ] Barre du bas : rien ne sort de l'écran ; cibles ≥ 44 px
- [ ] Vitrines : images non déformées ; souvenirs non sauvés gris, puis en couleur
- [ ] Mode simple : une œuvre par écran, filtres, liste complète
- [ ] Zoom navigateur 125 % et 200 % à 1280 px : tout reste lisible et accessible

## 6. Mouvement réduit (réglage système activé)

- [ ] Accueil fixe (pas de parallax, de rayons ni de grains) ; vitre sans fondu
- [ ] Musée : caméra sans lissage, formes immobiles, flèche de Mariem fixe, mains du didacticiel fixes
- [ ] Mariem ne cligne pas ; Lottie figées sur la première image

## 7. Son

- [ ] Coupé au premier chargement (y compris pour un visiteur venu avant la version 2 de la sauvegarde)
- [ ] « Activer le son » : vent doux ; « Couper le son » : arrêt en fondu ; le choix est gardé
- [ ] Après rechargement avec son actif : le vent démarre au premier clic ou à la première touche
- [ ] Carillon au « Souvenir sauvé ! » seulement si le son est actif
- [ ] Aucun vent sur `/simple/` ni sur une page d'œuvre

## 8. Non-régression des sprints 1 à 5

**Sprint 1** — [ ] un seul bouton principal par écran · [ ] mode simple : tailles, lecture audio, sources · [ ] lien d'évitement

**Sprint 2** — [ ] défilement 2006 → 2046 (molette, doigt) et année en haut · [ ] aide « Faites défiler… » en 2006 · [ ] clic sur un stand → cartel · [ ] fenêtre d'histoire, précédente / suivante · [ ] HUD présent dans le HTML initial · [ ] « Le désert se prépare… » puis disparaît · [ ] sans WebGL : message et lien vers le mode simple

**Sprint 3** — [ ] ciel de l'aube au couchant · [ ] message de la Porte une fois par passage, jamais au chargement · [ ] brouillard qui s'épaissit, souvenir le plus proche visible · [ ] lanterne qui suit le pointeur · [ ] clic / Entrée sauve un souvenir → toast → cartel · [ ] compteur juste (●●○○ de gauche à droite) et gardé après rechargement · [ ] visite avec Mariem (`?guide=1`, Échap, clic sur un stand pour quitter) · [ ] « Écouter » partout (icône + texte) · [ ] focus rendu après Échap sur le cartel

**Sprint 4** — [ ] mur des rêves complet (compteur, « merci ! » seulement si ≥ 1 souvenir, exemples marqués) · [ ] titres uniques · [ ] la Porte s'agrandit en portrait

**Sprint 5** — [ ] icônes visibles · [ ] fenêtre d'histoire opaque · [ ] barre sans débordement (1024 / 1280 / 1440 px, zoom 125 %) · [ ] stands assez grands, plaques lisibles · [ ] visite relancée depuis 2045 → retour en 2006 · [ ] didacticiel mémorisé · [ ] vitrines avec images, forme 3D si une image manque

**Finalisation** — [ ] chemin courbe : stands, Porte, porte de sortie et flèche de Mariem bien posés sur le chemin · [ ] la caméra se tourne légèrement vers les stands · [ ] porte de sortie cliquable en 2046 · [ ] pages `/oeuvre/<id>/` reliées au Dialog et au mode simple · [ ] Mariem illustrée à la place des pastilles « M »

**Sprint 6** — [ ] éclat de bienvenue une fois par session (aucun si mouvement réduit) ; petit éclat au souvenir sauvé, à 4/4, à l'étoile allumée · [ ] entrée de l'accueil en cascade, titre lu « Khaïma 2046 » une seule fois au lecteur d'écran · [ ] vent au premier clic (volume bas, fondu ~2 s), « Son d'ambiance » (aria-pressed) sur l'accueil, le musée, les rêves et le choix du guide · [ ] `/guide/` : 4 cartes, flèches du clavier, « Écouter sa voix », carrousel mobile, « Entrer dans la Khaïma » · [ ] le guide choisi mène la visite, le didacticiel et les messages ; visite libre neutre · [ ] « Changer de guide » · [ ] boutons qui se soulèvent (pas si mouvement réduit) · [ ] année qui roule, compteur qui pulse · [ ] fondu entre les pages (pas sur `/simple`) · [ ] khaïma 3D à l'entrée, aucun clic bloqué · [ ] **aucun chunk motion ni canvas-confetti sur `/simple/`**

## 9. Contenu

- [ ] Nom « Khaïma 2046 » partout ; aucune faute dans les textes
- [ ] Passé réel : chaque œuvre a une source qui s'ouvre
- [ ] Futur : marqué « imaginé » / « Souvenir du futur » partout (cartel, fenêtre, mode simple, page de l'œuvre)
- [ ] Crédits des images et des animations complétés (README et `src/data/oeuvres.json`)

## Retours

| Date | Testeur | Appareil | Problème | Statut |
| ---- | ------- | -------- | -------- | ------ |
|      |         |          |          |        |
