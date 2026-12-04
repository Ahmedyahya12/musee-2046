"use client";

import { useSyncExternalStore } from "react";

/**
 * Défi Data Detective : décisions du gardien sur le SCÉNARIO DE DÉMONSTRATION (jamais sur le vrai livre).
 * Clé dédiée (pas le store « musee-2046 ») : la sauvegarde de la visite ne change pas, aucune migration.
 */
export const CLE_REGISTRE = "khaima-registre";

/** Au moins 3 caractères (espaces ignorés) */
export const MOTIF_MIN = 3;

export type Choix = "acceptee" | "a-verifier";

export type Decision = {
  /** Date et heure de la décision (ISO) */
  date: string;
  /** Doublon concerné (identifiants) */
  doublon: string;
  choix: Choix;
  motif: string;
  /** Résultat corrigé avant → après */
  avant: number;
  apres: number;
};

export type EtatRegistre = { rejoue: boolean; decisions: Decision[] };

const VIDE: EtatRegistre = { rejoue: false, decisions: [] };

const estDecision = (d: unknown): d is Decision => {
  const v = d as Decision;
  return (
    typeof v === "object" &&
    v !== null &&
    typeof v.date === "string" &&
    typeof v.doublon === "string" &&
    (v.choix === "acceptee" || v.choix === "a-verifier") &&
    typeof v.motif === "string" &&
    typeof v.avant === "number" &&
    typeof v.apres === "number"
  );
};

/** localStorage indisponible ou valeur abîmée : registre vide */
function lire(): EtatRegistre {
  try {
    const brut = window.localStorage.getItem(CLE_REGISTRE);
    if (!brut) return VIDE;
    const v = JSON.parse(brut) as Partial<EtatRegistre>;
    return {
      rejoue: v.rejoue === true,
      decisions: Array.isArray(v.decisions) ? v.decisions.filter(estDecision) : [],
    };
  } catch {
    return VIDE;
  }
}

let etat: EtatRegistre | null = null;
const abonnes = new Set<() => void>();

const courant = (): EtatRegistre => {
  if (etat === null) etat = typeof window === "undefined" ? VIDE : lire();
  return etat;
};

function ecrire(nouveau: EtatRegistre) {
  etat = nouveau;
  try {
    if (nouveau.rejoue || nouveau.decisions.length > 0) {
      window.localStorage.setItem(CLE_REGISTRE, JSON.stringify(nouveau));
    } else {
      window.localStorage.removeItem(CLE_REGISTRE);
    }
  } catch {
    // Pas de stockage : l'historique vaut pour cette page seulement
  }
  abonnes.forEach((f) => f());
}

export const rejouerScenario = () => ecrire({ ...courant(), rejoue: true });

export const enregistrerDecision = (d: Decision) =>
  ecrire({ rejoue: true, decisions: [...courant().decisions, d] });

/** « Réinitialiser la démonstration » : efface le scénario et l'historique (rien d'autre) */
export const reinitialiserScenario = () => ecrire(VIDE);

const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};

/** Dans un composant ; le HTML pré-rendu part d'un registre vide (pas d'erreur d'hydratation) */
export function useRegistre(): EtatRegistre {
  return useSyncExternalStore(abonner, courant, () => VIDE);
}

/** Dernière décision prise sur ce doublon (la plus récente compte) */
export const derniereDecision = (decisions: Decision[], doublon: string) =>
  [...decisions].reverse().find((d) => d.doublon === doublon) ?? null;
