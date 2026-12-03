import { ANNEE_PORTE } from "@/lib/constantes";
import { FUTUR, OEUVRES } from "@/lib/oeuvres";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import { useMusee, type EtatMusee } from "@/store";

export const ORDRE_SALLES = Object.keys(SALLES) as Salle[];

/** Stands d'une salle, dans l'ordre du chemin (années) */
export const standsDe = (salle: Salle) => OEUVRES.filter((o) => o.salle === salle);

/** Une salle est complète quand tous ses stands ont été visités (cartel ouvert) */
export const salleComplete = (etat: EtatMusee, salle: Salle) =>
  standsDe(salle).every((o) => etat.standsVisites.includes(o.id));

/** Premier stand non visité d'une salle (ordre du chemin), ou undefined si la salle est complète */
export const premierStandNonVisite = (etat: EtatMusee, salle: Salle) =>
  standsDe(salle).find((o) => !etat.standsVisites.includes(o.id));

/**
 * Noms courts des salles sur les pastilles et le bouton de départ (écran de départ, Mission, Menu).
 * Le nom complet (SALLES[salle].nom) reste dans aria-label et title.
 */
export const NOMS_COURTS: Record<Salle, string> = {
  numerique: "Numérique",
  sante: "Santé",
  environnement: "Environnement",
  espace: "Espace",
  education: "Éducation",
  aventures: "Aventures",
};

/** Œuvres d'une salle déjà vues (cartel ouvert) pendant la mission */
export const vuesDans = (etat: EtatMusee, salle: Salle) =>
  standsDe(salle).filter((o) => etat.standsVisites.includes(o.id)).length;

const nombreSauves = (etat: EtatMusee) => FUTUR.filter((o) => etat.souvenirsSauves.includes(o.id)).length;

/** `bravo` : objectif atteint, en quelques mots (message « Bravo ! … », V2 phase 1) */
export type Objectif = { id: string; libelle: string; bravo: string; fait: boolean; detail?: string };

/**
 * J1 : les objectifs de la mission, DÉDUITS de l'état (jamais stockés en double).
 * Chaque sélecteur renvoie une valeur simple : aucun re-rendu inutile.
 */
export function useObjectifs(): Objectif[] {
  // Rien n'est coché avant « Commencer la mission » : tout ne compte qu'à partir de là
  const commencee = useMusee((s) => s.missionCommencee);
  const pavillonComplet = useMusee((s) => ORDRE_SALLES.some((salle) => salleComplete(s, salle)));
  const porte = useMusee((s) => s.anneeMaxMission >= ANNEE_PORTE);
  const sauves = useMusee((s) => (s.missionCommencee ? nombreSauves(s) : 0));
  const livre = useMusee((s) => s.livreSigne);
  return [
    {
      id: "pavillon",
      libelle: "Visiter toutes les œuvres d'une salle",
      bravo: "Salle entièrement visitée",
      fait: commencee && pavillonComplet,
    },
    {
      id: "porte",
      libelle: `Franchir la Porte de ${ANNEE_PORTE}`,
      bravo: `Porte de ${ANNEE_PORTE} franchie`,
      fait: commencee && porte,
    },
    {
      id: "souvenirs",
      libelle: `Sauver les souvenirs du futur (après ${ANNEE_PORTE})`,
      bravo: "Souvenirs du futur sauvés",
      fait: commencee && sauves === FUTUR.length,
      detail: `${sauves}/${FUTUR.length}`,
    },
    { id: "livre", libelle: "Signer le livre d'or", bravo: "Livre d'or signé", fait: commencee && livre },
  ];
}
