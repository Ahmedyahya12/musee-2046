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

/** Œuvres d'une salle déjà vues (cartel ouvert) pendant la mission */
export const vuesDans = (etat: EtatMusee, salle: Salle) =>
  standsDe(salle).filter((o) => etat.standsVisites.includes(o.id)).length;

/**
 * Salle la plus avancée (part d'œuvres vues ; à égalité, la plus courte à finir), sous forme
 * « salle:vues:total » (valeur simple pour le store). Sans œuvre vue : la salle la plus courte.
 */
export const meilleureSalle = (etat: EtatMusee): string => {
  const lignes = ORDRE_SALLES.map((salle) => ({
    salle,
    vues: vuesDans(etat, salle),
    total: standsDe(salle).length,
  }));
  const classees = lignes.filter((x) => x.total > 0);
  classees.sort((a, b) => b.vues / b.total - a.vues / a.total || a.total - b.total);
  const m = classees[0];
  return m ? `${m.salle}:${m.vues}:${m.total}` : "";
};

const nombreSauves = (etat: EtatMusee) => FUTUR.filter((o) => etat.souvenirsSauves.includes(o.id)).length;

export type Objectif = { id: string; libelle: string; fait: boolean; detail?: string };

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
    { id: "pavillon", libelle: "Visiter toutes les œuvres d'une salle", fait: commencee && pavillonComplet },
    { id: "porte", libelle: `Franchir la Porte de ${ANNEE_PORTE}`, fait: commencee && porte },
    {
      id: "souvenirs",
      libelle: `Sauver les souvenirs du futur (après ${ANNEE_PORTE})`,
      fait: commencee && sauves === FUTUR.length,
      detail: `${sauves}/${FUTUR.length}`,
    },
    { id: "livre", libelle: "Signer le livre d'or", fait: commencee && livre },
  ];
}
