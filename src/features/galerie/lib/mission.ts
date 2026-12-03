import { FUTUR } from "@/lib/oeuvres";
import type { EtatMusee } from "@/store";

/**
 * Sprint 10 (lot 1) : le visiteur est-il « en mission » ? (garde douce en quittant /musee)
 * Lot 1 : une visite guidée en cours, ou au moins un souvenir sauvé sans les avoir tous.
 * Le lot 2 (mini-jeu) remplacera cette règle par l'état réel de la mission.
 */
export function estEnMission(etat: EtatMusee): boolean {
  if (etat.etapeGuide !== null) return true;
  const sauves = FUTUR.filter((o) => etat.souvenirsSauves.includes(o.id)).length;
  return sauves > 0 && sauves < FUTUR.length;
}
