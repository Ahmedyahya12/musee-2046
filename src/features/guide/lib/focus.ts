import { useMusee } from "@/store";

export const ID_VITRE_MARIEM = "vitre-mariem";

/** Élément qui avait le focus au démarrage de la visite. */
let ouvreur: HTMLElement | null = null;

/**
 * Focus de la visite : sur la vitre de Mariem au démarrage, rendu à l'élément d'origine à la sortie
 * (sauf si la sortie ouvre un cartel : le focus reste alors sur le cartel).
 * Retourne la fonction de désabonnement (à utiliser dans un useEffect).
 */
export function suivreFocusVisite() {
  return useMusee.subscribe((etat, avant) => {
    if (avant.etapeGuide === null && etat.etapeGuide !== null) {
      const actif = document.activeElement;
      ouvreur = actif instanceof HTMLElement && actif !== document.body ? actif : null;
      requestAnimationFrame(() => document.getElementById(ID_VITRE_MARIEM)?.focus());
    } else if (avant.etapeGuide !== null && etat.etapeGuide === null) {
      const retour = ouvreur;
      ouvreur = null;
      requestAnimationFrame(() => {
        if (useMusee.getState().oeuvreOuverte) return;
        if (retour?.isConnected && retour.offsetParent !== null) retour.focus();
      });
    }
  });
}
