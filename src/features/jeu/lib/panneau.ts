import { useMusee } from "@/store";

/** Identifiants partagés par la pastille « Mission » (haut, mobile) et le panneau / la feuille Mission */
export const ID_LISTE_MISSION = "mission-objectifs";
export const ID_ENTETE_MISSION = "mission-entete";
export const ID_PASTILLE_MISSION = "mission-pastille";
/**
 * Bouton « Menu » de la barre du bas (features/galerie/lib/focus.ts : ID_BOUTON_MENU). Repris ici par
 * son id (une feature n'importe pas les fichiers internes d'une autre) : les deux doivent rester égaux.
 */
export const ID_BOUTON_MENU = "bouton-menu";

/** Sous 640 px (breakpoint `sm`), la Mission dépliée est une feuille en bas, à la place de la frise */
export const estMobile = () => window.matchMedia("(max-width: 639.98px)").matches;

/** Déplie la Mission et place le focus dans la feuille (mobile) : son en-tête, qui sert aussi à la replier */
export function deplierMissionAvecFocus() {
  useMusee.getState().deplierMission(true);
  requestAnimationFrame(() => document.getElementById(ID_ENTETE_MISSION)?.focus());
}

/** Replie la Mission ; sur mobile, le focus revient à la pastille du haut (l'en-tête disparaît) */
export function replierMission() {
  useMusee.getState().deplierMission(false);
  if (estMobile()) requestAnimationFrame(() => document.getElementById(ID_PASTILLE_MISSION)?.focus());
}
