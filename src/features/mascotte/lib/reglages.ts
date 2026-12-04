"use client";

import { useSyncExternalStore } from "react";

/** Niveau de parole de la mascotte */
export type Niveau = "discrete" | "normale" | "bavarde";
export const NIVEAUX: Niveau[] = ["discrete", "normale", "bavarde"];

export type ReglagesMascotte = {
  niveau: Niveau;
  /** Réduite : il ne reste que le portrait */
  reduite: boolean;
  /** Muette : plus aucune bulle ni voix (un clic sur le portrait la réactive) */
  muette: boolean;
  /** Bonus du défi : mode insistant, volontairement envahissant ; ne se réactive jamais tout seul */
  insistant: boolean;
};

export const REGLAGES_DEFAUT: ReglagesMascotte = {
  niveau: "normale",
  reduite: false,
  muette: false,
  insistant: false,
};

/**
 * Clé DÉDIÉE (et non le store persisté « musee-2046 ») : la sauvegarde de la visite ne change pas,
 * aucune migration n'est nécessaire.
 */
export const CLE_REGLAGES = "khaima-mascotte";

/** Lit les réglages ; localStorage indisponible (navigation privée, quota) ou valeur abîmée : défauts. */
function lire(): ReglagesMascotte {
  try {
    const brut = window.localStorage.getItem(CLE_REGLAGES);
    if (!brut) return REGLAGES_DEFAUT;
    const v = JSON.parse(brut) as Partial<ReglagesMascotte>;
    return {
      niveau: NIVEAUX.includes(v.niveau as Niveau) ? (v.niveau as Niveau) : REGLAGES_DEFAUT.niveau,
      reduite: v.reduite === true,
      muette: v.muette === true,
      insistant: v.insistant === true,
    };
  } catch {
    return REGLAGES_DEFAUT;
  }
}

let reglages: ReglagesMascotte | null = null;
const abonnes = new Set<() => void>();

export function reglagesMascotte(): ReglagesMascotte {
  if (reglages === null) reglages = typeof window === "undefined" ? REGLAGES_DEFAUT : lire();
  return reglages;
}

export function changerReglages(partiel: Partial<ReglagesMascotte>) {
  reglages = { ...reglagesMascotte(), ...partiel };
  try {
    window.localStorage.setItem(CLE_REGLAGES, JSON.stringify(reglages));
  } catch {
    // Pas de stockage : le réglage vaut pour cette page seulement
  }
  abonnes.forEach((f) => f());
}

export function abonnerReglages(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

/** Réglages dans un composant ; le HTML pré-rendu utilise les défauts (pas d'erreur d'hydratation) */
export function useReglagesMascotte(): ReglagesMascotte {
  return useSyncExternalStore(abonnerReglages, reglagesMascotte, () => REGLAGES_DEFAUT);
}
