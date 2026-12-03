# User stories — Musée 2046

Format : **En tant que** [qui], **je veux** [quoi], **afin de** [pourquoi].
Priorité : 🔴 indispensable · 🟡 importante · 🟢 bonus — Points : 1 (petit) à 5 (gros) — 🌱 idéale pour un nouveau membre.
Responsable : **A** = Ingénieur scène 3D · **B** = Ingénieur interface.

Chaque story respecte aussi la Definition of Done de `CLAUDE.md`.
À la fin de chaque sprint : démo, retours (🔴 bug / 🟡 amélioration / 💡 idée), puis sprint suivant.

---

## Sprint 1 — « Le musée existe » (sans 3D) ✅ livré

| ID     | Story                                                                                                                        | Prio | Pts | Resp. |
| ------ | ---------------------------------------------------------------------------------------------------------------------------- | ---- | --- | ----- |
| US-1.1 | En tant que développeur, je veux un projet prêt avec des règles claires, afin de travailler sans conflit.                    | 🔴   | 3   | A     |
| US-1.2 | En tant que développeur, je veux les types et le store définis, afin de construire ma feature sans attendre l'autre.         | 🔴   | 2   | A     |
| US-1.3 | En tant que visiteur, je veux des informations exactes, afin de faire confiance au musée.                                    | 🔴   | 3   | B 🌱  |
| US-1.4 | En tant que développeur, je veux des boutons et vitres prêts, afin que le design reste cohérent.                             | 🔴   | 2   | B     |
| US-1.5 | En tant que nouveau visiteur, je veux comprendre le site en 5 secondes, afin de savoir par où commencer.                     | 🔴   | 2   | B     |
| US-1.6 | En tant que visiteur malvoyant ou avec un téléphone modeste, je veux lire tout le musée en texte, afin de ne pas être exclu. | 🔴   | 3   | B     |
| US-1.7 | En tant que membre de l'équipe, je veux un déploiement automatique, afin de tester chaque changement.                        | 🔴   | 1   | A 🌱  |

Critères détaillés : `docs/VALIDATION-SPRINT-1.md`.

---

## Sprint 2 — « Marcher dans le temps »

### US-2.1 · Le désert 🔴 3 pts · A

En tant que visiteur, je veux entrer dans un beau désert, afin de me sentir ailleurs.

- [ ] Ciel, soleil, 3 couches de dunes, chemin de lumière (couleurs des tokens)
- [ ] Formes simples uniquement, aucun modèle lourd
- [ ] Scène chargée via `next/dynamic` (`ssr: false`) sur `/musee` seulement

### US-2.2 · Défiler = avancer dans le temps 🔴 5 pts · A

En tant que visiteur, je veux avancer dans le temps en défilant, afin de vivre les 40 ans.

- [ ] Le défilement déplace la caméra le long du chemin, en douceur (drei `ScrollControls`)
- [ ] `setAnnee` met à jour l'année de 2006 à 2046
- [ ] Fonctionne au doigt sur mobile

### US-2.3 · Les œuvres sur leurs socles 🔴 3 pts · A

En tant que visiteur, je veux voir les œuvres de chaque côté du chemin, afin de les découvrir.

- [ ] Œuvres lues depuis `oeuvres.json`, placées selon leur année
- [ ] Socle à la couleur de la salle ; une forme par `forme` (`features/scene/formes/`)
- [ ] Ajouter une œuvre au JSON la fait apparaître sans toucher au code
- [ ] Clic / toucher sur une œuvre → `ouvrir(id)`

### US-2.4 · Les repères 🔴 3 pts · B

En tant que visiteur, je veux toujours savoir où je suis, afin de ne pas me perdre.

- [ ] Logo en haut à gauche → accueil
- [ ] Année en grand en haut à droite (Space Mono), lue depuis le store
- [ ] Barre du temps en bas, Porte 2026 marquée, boutons « Visite avec Mariem » (secondaire) et « Mode simple » (secondaire)

### US-2.5 · Le cartel 🔴 3 pts · B

En tant que visiteur curieux, je veux lire l'histoire d'une œuvre, afin d'apprendre.

- [ ] Œuvre ouverte → petit cartel (N°, année, salle, titre, phrase courte, « Lire l'histoire »)
- [ ] « Lire l'histoire » → `Dialog` : histoire, Qui ?, L'idée, Ce qui a changé, source, précédent / suivant
- [ ] Échap ferme et le focus revient à l'élément d'origine

### US-2.6 · Le clavier 🔴 2 pts · B

En tant que visiteur sans souris, je veux naviguer aux flèches, afin de visiter tout le musée.

- [ ] ← → passent à l'œuvre précédente / suivante (la caméra suit)
- [ ] Entrée ouvre le cartel ; boutons « précédent / suivant » visibles aussi

### US-2.7 · Chargement et secours 🔴 2 pts · A

En tant que visiteur avec un appareil faible, je veux toujours voir quelque chose, afin de ne pas croire que le site est cassé.

- [ ] Écran de chargement avec pourcentage (drei `useProgress`)
- [ ] Sans WebGL : message + redirection vers `/simple/`

**Total : 21 pts**

---

## Sprint 3 — « Les souvenirs s'effacent »

### US-3.1 · La Porte 2026 🔴 3 pts · A

En tant que visiteur, je veux sentir le passage du présent au futur, afin de vivre un moment marquant.

- [ ] Arche orange lumineuse à 2026
- [ ] Au passage : changement de lumière + message « Vous franchissez la Porte » (annoncé aux lecteurs d'écran via `aria-live`)
- [ ] Animation réduite si `prefers-reduced-motion`

### US-3.2 · Le brouillard 🔴 3 pts · A

En tant que visiteur, je veux voir le futur s'effacer, afin de comprendre que je dois le sauver.

- [ ] Après 2026 : brouillard, œuvres grises et transparentes
- [ ] Le brouillard s'épaissit lentement avec le temps

### US-3.3 · La lanterne 🔴 5 pts · A

En tant que visiteur, je veux sauver les souvenirs avec une lanterne, afin de participer à l'histoire.

- [ ] Lumière qui suit la souris ou le doigt
- [ ] **Clic ou Entrée** sur un souvenir le sauve aussi (accessibilité)
- [ ] Le souvenir retrouve ses couleurs + toast « Souvenir sauvé ! » (`aria-live`)

### US-3.4 · Le compteur 🔴 1 pt · B 🌱

En tant que visiteur, je veux voir ma progression, afin d'avoir envie de finir.

- [ ] « Souvenirs sauvés 2/4 » : points + nombre (pas la couleur seule)
- [ ] Conservé après rechargement (déjà persisté par le store)

### US-3.5 · La visite avec Mariem 🟡 5 pts · B

En tant que visiteur qui ne sait pas par où commencer, je veux être guidé, afin de ne rien manquer.

- [ ] `/musee/?guide=1` démarre la visite ; 6 étapes depuis `guide.json`
- [ ] La caméra va vers `oeuvreId` de l'étape
- [ ] Précédent / Suivant / Quitter, + bouton Écouter

### US-3.6 · Audio dans les cartels 🟡 2 pts · B 🌱

En tant que visiteur qui préfère écouter, je veux un bouton Écouter dans chaque cartel, afin de ne pas lire.

- [ ] Réutilise `lib/audio/useLecture` et `texteAudio`

### US-3.7 · Le ciel change 🟢 2 pts · A

En tant que visiteur, je veux que le ciel change avec les années, afin de sentir le temps passer.

- [ ] Aube (2006) → midi (2026) → couchant (2046)

**Total : 21 pts**

---

## Sprint 4 — « Finition et livraison »

### US-4.1 · Le mur des rêves 🟡 3 pts · B

En tant que visiteur arrivé au bout, je veux écrire mon rêve, afin de repartir motivé.

- [ ] Page `/reves/` : ciel de nuit, champ + label « Qu'inventerez-vous avant 2046 ? », bouton « Allumer mon étoile »
- [ ] Message clair si le champ est vide
- [ ] Le rêve devient une étoile, enregistré localement ; bouton « Recommencer »

### US-4.2 · Audit accessibilité 🔴 3 pts · B

En tant que visiteur en situation de handicap, je veux un site qui me respecte, afin de le visiter comme tout le monde.

- [ ] axe DevTools : 0 erreur sur les 4 pages
- [ ] Lighthouse Accessibilité ≥ 95 sur les 4 pages
- [ ] Visite complète au clavier testée

### US-4.3 · Performance 🔴 3 pts · A

En tant que visiteur avec un téléphone et un réseau faibles, je veux un site rapide, afin de ne pas attendre.

- [ ] Lighthouse Performance ≥ 85 ; premier affichage < 3 s en 4G
- [ ] Moins de vitres sur mobile ; animations coupées si `prefers-reduced-motion`

### US-4.4 · Tests 🔴 2 pts · A 🌱

En tant que membre de l'équipe, je veux vérifier que tout marche, afin de ne pas être surpris devant le jury.

- [ ] Chrome, Firefox, Safari + un vrai téléphone Android
- [ ] 3 personnes extérieures testent sans explication

### US-4.5 · Livraison 🔴 2 pts · B 🌱

En tant que membre du jury, je veux comprendre le projet vite, afin de bien l'évaluer.

- [ ] README : idée, lien, captures, stack, équipe, sources
- [ ] Vidéo de 30 à 60 s ; lien testé depuis un autre appareil et un autre réseau

**Total : 13 pts**
