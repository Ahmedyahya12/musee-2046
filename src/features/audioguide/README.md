# features/audioguide — l'audioguide du musée

**V2, phase 3.** Comme le casque prêté à l'entrée d'un musée : un clic pour l'activer, puis la visite
se raconte toute seule. Toute la synthèse vocale passe par `src/lib/voix.ts` (module partagé avec les
boutons « Écouter » et le mode simple).

## Structure

```
index.ts                        API publique : <BoutonAudioguide />, couperAudioguide()
components/BoutonAudioguide     « Activer / Couper l'audioguide » (aria-pressed) + « Pause / Reprendre »
lib/audioguide.ts               état (actif, en pause) hors du store : jamais sauvegardé
lib/textes.ts                   textes de src/data/audioguide.json
```

## Règles

- Rien n'est lu sans un clic : la phrase d'activation est dite DANS le gestionnaire du clic.
- L'état n'est pas sauvegardé : après un rechargement, il faut recliquer (exigence des navigateurs).
- Sans `speechSynthesis`, le bouton n'apparaît pas.
- Quitter la page coupe l'audioguide.
