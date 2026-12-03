import { ANNEE_PORTE } from "@/lib/constantes";
import { FUTUR, OEUVRES } from "@/lib/oeuvres";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import type { EtatMusee } from "@/store";

/**
 * Règles de la mission, partagées par le jeu (objectifs) et le livre d'or (signature en ligne).
 * Fonctions pures sur l'état du store : aucune donnée en double.
 */
export const ORDRE_SALLES = Object.keys(SALLES) as Salle[];

/** Stands d'une salle, dans l'ordre du chemin (années) */
export const standsDe = (salle: Salle) => OEUVRES.filter((o) => o.salle === salle);

/** Une salle est complète quand tous ses stands ont été visités (cartel ouvert) */
export const salleComplete = (etat: EtatMusee, salle: Salle) =>
  standsDe(salle).every((o) => etat.standsVisites.includes(o.id));

/** Souvenirs du futur sauvés (pendant la mission) */
export const nombreSauves = (etat: EtatMusee) =>
  FUTUR.filter((o) => etat.souvenirsSauves.includes(o.id)).length;

/**
 * Les 3 objectifs AUTRES que le livre d'or sont-ils faits ? Signer le livre à ce moment-là
 * accomplit donc la mission (badge « Mission accomplie ✓ » du mot signé).
 */
export function autresObjectifsFaits(etat: EtatMusee): boolean {
  if (!etat.missionCommencee) return false;
  const salle = ORDRE_SALLES.some((s) => salleComplete(etat, s));
  const porte = etat.anneeMaxMission >= ANNEE_PORTE;
  const souvenirs = nombreSauves(etat) === FUTUR.length;
  return salle && porte && souvenirs;
}
