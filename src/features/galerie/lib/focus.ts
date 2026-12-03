import { useMusee } from "@/store";

export const ID_BOUTON_SUIVANTE = "bouton-oeuvre-suivante";
export const ID_BOUTON_PRECEDENTE = "bouton-oeuvre-precedente";
/** A9 (Sprint 7) : le bouton « Menu » remplace « Aide » dans la barre (l'aide est dans le menu) */
export const ID_BOUTON_MENU = "bouton-menu";

/** Élément qui avait le focus au moment où le cartel s'est ouvert. */
let ouvreur: HTMLElement | null = null;

/**
 * C-1 : retient l'élément actif à l'instant précis où un cartel s'ouvre
 * (l'abonnement est appelé pendant l'action, avant tout déplacement du focus).
 * Retourne la fonction de désabonnement (à utiliser dans un useEffect).
 */
export function suivreOuvreur() {
  return useMusee.subscribe((etat, avant) => {
    if (avant.oeuvreOuverte || !etat.oeuvreOuverte) return;
    const actif = document.activeElement;
    ouvreur = actif instanceof HTMLElement && actif !== document.body ? actif : null;
  });
}

function focalisable(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected || el.offsetParent === null) return false;
  return !(el instanceof HTMLButtonElement && el.disabled);
}

/** Ferme le petit cartel et rend le focus à son ouvreur, sinon au bouton « suivante » de la frise. */
export function fermerCartelEtRendreFocus() {
  useMusee.getState().ouvrir(null);
  requestAnimationFrame(() => {
    const candidats = [
      ouvreur,
      document.getElementById(ID_BOUTON_SUIVANTE),
      document.getElementById(ID_BOUTON_PRECEDENTE),
    ];
    candidats.find(focalisable)?.focus();
    ouvreur = null;
  });
}

/**
 * En-tête du panneau Mission (features/jeu/lib/panneau : ID_ENTETE_MISSION), repris par son id (une
 * feature n'importe pas les fichiers internes d'une autre) : les deux doivent rester égaux.
 */
const ID_ENTETE_MISSION = "mission-entete";

/** V2 (phase 3) : Échap replie la Mission (≥ 640 px) ; le focus va à son en-tête, toujours visible */
export function replierMissionEtRendreFocus() {
  useMusee.getState().deplierMission(false);
  requestAnimationFrame(() => document.getElementById(ID_ENTETE_MISSION)?.focus());
}
