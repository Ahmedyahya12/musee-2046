import { useSyncExternalStore } from "react";
import { useMusee, type EtatMusee } from "@/store";

/**
 * Sprint 10 (lot 1) : lit une valeur du store SEULEMENT une fois la sauvegarde relue (persist).
 * Renvoie undefined dans le HTML pré-rendu et pendant l'hydratation : les gardes douces affichent
 * alors un écran neutre (fond sable), sans jamais décider trop tôt.
 * `lire` doit renvoyer une valeur simple (texte, nombre, booléen, null) : comparée avec Object.is.
 */
export function useValeurSauvegardee<T>(lire: (etat: EtatMusee) => T): T | undefined {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => (useMusee.persist?.hasHydrated() ? lire(useMusee.getState()) : undefined),
    () => undefined,
  );
}

/** Drapeau de session (sessionStorage), sans erreur si le stockage est bloqué */
export function lireDrapeauSession(cle: string): boolean {
  try {
    return window.sessionStorage.getItem(cle) === "oui";
  } catch {
    return false;
  }
}

export function poserDrapeauSession(cle: string) {
  try {
    window.sessionStorage.setItem(cle, "oui");
  } catch {
    // Stockage bloqué : la garde se contente de l'état en mémoire
  }
}
