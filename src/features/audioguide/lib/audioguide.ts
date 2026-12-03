"use client";

import { useSyncExternalStore } from "react";
import { arreter, etatVoix, lire, pause, reprendre } from "@/lib/voix";
import { TEXTES } from "./textes";

/** Clé des lectures de l'audioguide dans lib/voix.ts */
export const CLE_AUDIOGUIDE = "audioguide";

export type EtatAudioguide = {
  actif: boolean;
  /** En pause : rien n'est lu tant que le visiteur n'a pas cliqué « Reprendre » */
  enPause: boolean;
};

const COUPE: EtatAudioguide = { actif: false, enPause: false };

/**
 * V2 (phase 3) : état de l'audioguide, dans ce module et PAS dans le store : il n'est jamais
 * sauvegardé (après un rechargement, le navigateur exige un nouveau clic avant de parler).
 */
let etat: EtatAudioguide = COUPE;
const abonnes = new Set<() => void>();

function changer(suivant: EtatAudioguide) {
  etat = suivant;
  abonnes.forEach((f) => f());
}

const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};

export function useAudioguide(): EtatAudioguide {
  return useSyncExternalStore(
    abonner,
    () => etat,
    () => COUPE,
  );
}

/** À appeler DANS le gestionnaire du clic : la première phrase est dite tout de suite. */
export function activerAudioguide() {
  changer({ actif: true, enPause: false });
  lire(CLE_AUDIOGUIDE, TEXTES.activation);
}

/** Bouton « Couper », changement de page, écran de victoire */
export function couperAudioguide() {
  if (!etat.actif) return;
  changer(COUPE);
  arreter(CLE_AUDIOGUIDE);
}

/** Pause : la phrase en cours est gardée ; les boutons « Écouter » ne sont pas touchés */
export function mettreEnPause() {
  if (!etat.actif || etat.enPause) return;
  changer({ actif: true, enPause: true });
  if (etatVoix().cle === CLE_AUDIOGUIDE) pause();
}

export function reprendreAudioguide() {
  if (!etat.actif || !etat.enPause) return;
  changer({ actif: true, enPause: false });
  const voix = etatVoix();
  if (voix.cle === CLE_AUDIOGUIDE && voix.statut === "pause") reprendre();
}
