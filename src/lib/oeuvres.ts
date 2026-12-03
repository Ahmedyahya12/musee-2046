import donnees from "@/data/oeuvres.json";
import guide from "@/data/guide.json";
import type { EtapeGuide, Oeuvre } from "./types";

/** Toutes les œuvres, triées par année. */
export const OEUVRES: Oeuvre[] = [...(donnees as Oeuvre[])].sort((a, b) => a.annee - b.annee);
export const PASSE = OEUVRES.filter((o) => !o.futur);
export const FUTUR = OEUVRES.filter((o) => o.futur);
export const ETAPES_GUIDE = guide as EtapeGuide[];

export const trouverOeuvre = (id: string | null) => OEUVRES.find((o) => o.id === id) ?? null;

// Les salles vivent dans lib/salles.ts (petit module, sans les données des œuvres)
export { SALLES } from "./salles";

/**
 * Précédente / suivante sur la page d'une œuvre : ordre chronologique (année, puis numéro).
 * V2 (phase 2) : les numéros sont des numéros d'inventaire (13, 14, 15 pour les œuvres ajoutées),
 * ils ne suivent plus forcément l'année.
 */
export const OEUVRES_PAR_NUMERO: Oeuvre[] = [...OEUVRES].sort(
  (a, b) => a.annee - b.annee || a.numero - b.numero,
);

const A_COMPLETER = "[À COMPLÉTER]";

/**
 * Sprint 9 : crédit d'image affichable, ou null. « [À COMPLÉTER] » n'est jamais montré au visiteur
 * (avertissement en développement seulement, pour penser à le compléter dans oeuvres.json).
 */
export function creditImage(credit: string | undefined, id: string): string | null {
  const texte = credit?.trim();
  if (!texte) return null;
  if (texte === A_COMPLETER) {
    if (process.env.NODE_ENV !== "production") console.warn(`[oeuvres] crédit d'image à compléter : ${id}`);
    return null;
  }
  return texte;
}

export const numero = (n: number) => `N° ${String(n).padStart(2, "0")}`;

/** Texte lu à voix haute pour une œuvre. */
export const texteAudio = (o: Oeuvre) =>
  `${o.annee}. ${o.titre}. ${o.futur ? "Souvenir du futur, imaginé. " : ""}${o.histoire}`;
