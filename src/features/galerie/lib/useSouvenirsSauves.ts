import { useSyncExternalStore } from "react";
import { useMusee } from "@/store";

const AUCUN: string[] = [];

/**
 * Souvenirs sauvés, sans erreur d'hydratation : le HTML pré-rendu affiche 0
 * (le serveur ne connaît pas le localStorage), puis la valeur sauvegardée s'affiche côté client.
 */
export function useSouvenirsSauves(): string[] {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().souvenirsSauves,
    () => AUCUN,
  );
}

/**
 * U4 : le didacticiel a-t-il déjà été vu ? Dans le HTML pré-rendu on répond « oui » :
 * le didacticiel n'apparaît qu'une fois la sauvegarde lue côté client (pas d'erreur d'hydratation).
 */
export function useDidacticielVu(): boolean {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().didacticielVu,
    () => true,
  );
}
