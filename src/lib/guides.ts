import { useSyncExternalStore } from "react";
import donnees from "@/data/guides.json";
import { useMusee } from "@/store";
import type { EtapeGuide, Guide, IdGuide } from "./types";

/** Sprint 6 (C3) : les 4 choix de l'écran « Choisissez votre guide ». Source : src/data/guides.json */
export const GUIDES = donnees as Guide[];

const parId = (id: IdGuide) => GUIDES.find((g) => g.id === id) ?? GUIDES[0];

/** Le guide « Visite libre » : messages neutres, pas de vitre de guide. */
export const LIBRE = parId("libre");

/**
 * Guide choisi, lu sans erreur d'hydratation : le HTML pré-rendu utilise `null`
 * (le serveur ne connaît pas la sauvegarde), puis le choix sauvegardé s'applique.
 */
export function useGuideChoisi(): IdGuide | null {
  return useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().guide,
    () => null,
  );
}

/** Guide des messages : le guide choisi, ou les messages neutres (pas de choix, ou visite libre). */
export function guidePourMessages(id: IdGuide | null): Guide {
  return id ? parId(id) : LIBRE;
}

/** Guide de la visite guidée : le guide choisi ; Mariem si aucun guide (ou visite libre). */
export function guidePourVisite(id: IdGuide | null): Guide {
  return id && id !== "libre" ? parId(id) : parId("mariem");
}

/** Texte d'une étape dans le ton du guide (texte de guide.json à défaut). */
export function texteEtape(guide: Guide, etape: EtapeGuide): string {
  return guide.etapes[etape.id] ?? etape.texte;
}
