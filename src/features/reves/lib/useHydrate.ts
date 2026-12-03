import { useSyncExternalStore } from "react";
import type { Reve } from "@/lib/types";
import { useMusee, type EtatMusee } from "@/store";

const VIDE: never[] = [];

/**
 * Lit une liste sauvegardée (localStorage) sans erreur d'hydratation :
 * le HTML pré-rendu affiche la liste vide, puis la valeur sauvegardée s'affiche côté client.
 * (Même principe que galerie/lib/useSouvenirsSauves : une feature n'importe pas une autre feature.)
 */
function useListeSauvegardee<T>(lire: (etat: EtatMusee) => T[]): T[] {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => lire(useMusee.getState()),
    () => VIDE,
  );
}

export const useSouvenirsSauves = () => useListeSauvegardee((s) => s.souvenirsSauves);
export const useReves = () => useListeSauvegardee<Reve>((s) => s.reves);

/** Livre d'or : prénom signé, lu sans erreur d'hydratation ("" dans le HTML pré-rendu) */
export function useSignature(): string {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().signature,
    () => "",
  );
}
