/**
 * V2 (phase 3, corrections) : à partir de 1024 px (breakpoint `lg`), la fiche d'un stand s'ouvre à
 * DROITE et la Mission reste visible à gauche : les deux peuvent être ouvertes ensemble.
 * En dessous, elles restent exclusives (la fiche prend la place de la Mission).
 */
export const ficheEtMissionEnsemble = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
