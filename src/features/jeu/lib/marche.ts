import { OEUVRES } from "@/lib/oeuvres";
import { useMusee } from "@/store";

/**
 * J2 : stand précédent / suivant (boutons ◀ ▶ à côté de l'avatar ; ← → au clavier restent gérés par
 * la galerie). Part du stand visé ou ouvert, sinon de l'année de la caméra. La caméra y va seule.
 */
export function allerAuStand(sens: -1 | 1) {
  const etat = useMusee.getState();
  const reference = etat.cible?.id ?? etat.oeuvreOuverte;
  const i = reference ? OEUVRES.findIndex((o) => o.id === reference) : -1;
  let cible;
  if (i >= 0) cible = OEUVRES[i + sens];
  else if (sens > 0) cible = OEUVRES.find((o) => o.annee > etat.annee);
  else cible = [...OEUVRES].reverse().find((o) => o.annee < etat.annee);
  if (cible) etat.viser(cible.id);
}

/** Ne pas réagir au clavier pendant la saisie ou quand une fenêtre est ouverte */
export function toucheIgnoree(e: KeyboardEvent): boolean {
  const cible = e.target as HTMLElement | null;
  if (e.altKey || e.ctrlKey || e.metaKey) return true;
  if (cible?.closest("input, textarea, select, [contenteditable='true']")) return true;
  return document.querySelector("[role='dialog']") !== null;
}
