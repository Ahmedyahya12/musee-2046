"use client";

import { useSyncExternalStore } from "react";
import { GUIDES } from "@/lib/guides";
import type { IdGuide } from "@/lib/types";
import { useMusee } from "@/store";

/** Les guides qui peuvent être la mascotte (la « visite libre » n'a pas de personnage) */
export type IdMascotte = Exclude<IdGuide, "libre">;

/** Visite libre, ou aucun guide choisi : Nour, la petite lumière du musée, accompagne quand même */
export const MASCOTTE_PAR_DEFAUT: IdMascotte = "nour";

export const mascottePour = (guide: IdGuide | null): IdMascotte =>
  guide && guide !== "libre" ? guide : MASCOTTE_PAR_DEFAUT;

export const nomMascotte = (id: IdMascotte) => GUIDES.find((g) => g.id === id)?.nom ?? id;

const rien = () => () => {};

/**
 * Mascotte du visiteur (guide choisi, sinon Nour). null pendant le pré-rendu et l'hydratation : la
 * sauvegarde n'est pas encore lue, on n'affiche pas Nour une fraction de seconde avant le vrai guide.
 */
export function useMascotte(): IdMascotte | null {
  const hydrate = useSyncExternalStore(
    rien,
    () => true,
    () => false,
  );
  const guide = useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().guide,
    () => null,
  );
  return hydrate ? mascottePour(guide) : null;
}
