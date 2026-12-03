import { useEffect } from "react";
import { useMusee } from "@/store";
import { fermerCartelEtRendreFocus, replierMissionEtRendreFocus } from "./focus";
import { naviguer, oeuvreProche, ouvrirAvecSauvegarde } from "./navigation";

export const ID_BOUTON_HISTOIRE = "bouton-lire-histoire";

const CHAMPS = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
const INTERACTIFS = "a, button, [role='button'], summary";

/**
 * US-2.6 : ← → œuvre précédente / suivante, Entrée ouvre le cartel, Échap le ferme (ou ouvre le menu).
 * Désactivé quand `actif` est faux (Dialog ouvert) ou quand le focus est dans un champ.
 */
export function useClavier(actif: boolean, onMenu?: () => void) {
  useEffect(() => {
    if (!actif) return;

    const surTouche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const cibleDom = e.target instanceof Element ? e.target : null;
      if (cibleDom?.closest(CHAMPS)) return;

      const etat = useMusee.getState();

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        if (naviguer(e.key === "ArrowRight" ? 1 : -1)) e.preventDefault();
        return;
      }

      if (e.key === "Enter") {
        // Sur un bouton ou un lien, Entrée garde son rôle normal
        if (cibleDom?.closest(INTERACTIFS)) return;
        const id = etat.cible?.id ?? oeuvreProche(etat.annee)?.id;
        if (!id) return;
        e.preventDefault();
        // Quitte la visite si besoin, sauve un souvenir du futur (US-3.3), puis ouvre le cartel
        ouvrirAvecSauvegarde(id);
        // Le cartel vient de s'afficher : on y place le focus pour enchaîner au clavier
        requestAnimationFrame(() => document.getElementById(ID_BOUTON_HISTOIRE)?.focus());
        return;
      }

      // Échap en cascade : le didacticiel et la visite l'interceptent avant (phase de capture),
      // puis le cartel se ferme ; s'il n'y a rien à fermer, A9 (Sprint 7) : le menu de pause s'ouvre.
      // V2 (phase 3) : fiche d'abord, puis la Mission dépliée (≥ 640 px ; sur mobile, la feuille
      // Mission intercepte Échap avant), puis le Menu.
      if (e.key === "Escape") {
        e.preventDefault();
        if (etat.oeuvreOuverte) fermerCartelEtRendreFocus();
        else if (etat.missionDepliee) replierMissionEtRendreFocus();
        else onMenu?.();
      }
    };

    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [actif, onMenu]);
}
