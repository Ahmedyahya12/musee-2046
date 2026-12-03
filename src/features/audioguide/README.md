# features/audioguide — l'audioguide du musée

**V2, phase 3.** Comme le casque prêté à l'entrée d'un musée : un clic pour l'activer, puis la visite
se raconte toute seule. Toute la synthèse vocale passe par `src/lib/voix.ts` (module partagé avec les
boutons « Écouter » et le mode simple).

## Structure

```
index.ts                        API publique : <BoutonAudioguide />, couperAudioguide(), texteAudioguide()
components/BoutonAudioguide     « Activer / Couper l'audioguide » (aria-pressed) + « Pause / Reprendre »
lib/audioguide.ts               état (actif, en pause) hors du store : jamais sauvegardé ; œuvre active,
                                lecture après 600 ms de stabilité, visite de Mariem, onglet caché
lib/texte.ts                    texte lu : titre, année, salle, (imaginée), accroche, « Sur l'image : » + alt
lib/textes.ts                   textes de src/data/audioguide.json
```

## Règles

- Rien n'est lu sans un clic : la phrase d'activation est dite DANS le gestionnaire du clic.
- L'état n'est pas sauvegardé : après un rechargement, il faut recliquer (exigence des navigateurs).
- Sans `speechSynthesis`, le bouton n'apparaît pas.
- Œuvre active : cartel ouvert, sinon stand visé une fois la caméra arrivée, sinon le stand en face
  de l'avatar (`standEnFace`, calculé par la scène ; entre deux stands : aucun). Une œuvre n'est pas
  relue tant qu'on ne l'a pas quittée.
- La voix suit le visiteur : quitter un stand PENDANT sa lecture l'arrête et dit « Vous quittez
  [titre court] » (titre jusqu'à la première virgule) ; lecture déjà finie : rien. Entre deux stands :
  silence. Arrivée devant un stand : lecture après 600 ms de stabilité.
- Un bouton « Écouter » remplace la lecture en cours (l'audioguide reste actif).
- Coupé : bouton « Couper », changement de page, écran de victoire (`couperAudioguide`, appelé par
  `features/jeu/VictoireMission`). En pause : onglet caché ; « Reprendre » relance la lecture.
- La visite de Mariem suspend l'audioguide (sa vitre a son propre « Écouter ») ; il reprend après.
- Messages de la mission (« Bravo ! … », « Souvenir sauvé (2/5) … ») : dits après la phrase en
  cours, sans la couper (`insererApres`).
- Le vent baisse pendant la lecture (`lib/voix.ts` → `attenuerVent`).
