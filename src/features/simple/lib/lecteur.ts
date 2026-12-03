"use client";

import { useCallback, useEffect, useState } from "react";
import { texteAudioguide } from "@/features/audioguide";
import type { Oeuvre } from "@/lib/types";
import {
  arreter,
  etatVoix,
  lire,
  pause,
  precedent,
  preparerVoix,
  reprendre,
  suivant,
  useVoix,
} from "@/lib/voix";
import textes from "@/data/lecteur.json";

export const TEXTES_LECTEUR = textes;

/** Clé de la lecture de toute la visite dans lib/voix.ts */
export const CLE_VISITE = "visite";

export type LecteurVisite = {
  /** En lecture ou en pause */
  actif: boolean;
  enPause: boolean;
  /** Œuvre en cours (null à l'arrêt) */
  idEnCours: string | null;
  /** Rang de l'œuvre en cours (0 = première) et nombre d'œuvres de la visite */
  rang: number;
  total: number;
  lancer: () => void;
  basculerPause: () => void;
  precedente: () => void;
  suivante: () => void;
  arreterVisite: () => void;
};

/**
 * V2 (phase 3B) : « Écouter toute la visite » du mode simple. Lit les œuvres AFFICHÉES (toutes, ou celles
 * du filtre de salle), dans l'ordre des années, avec le texte de l'audioguide du musée : une œuvre par
 * morceau de lib/voix.ts, donc « Précédent » / « Suivant » passent d'une œuvre à l'autre.
 * Onglet caché : pause. Démontage (on quitte /simple) : arrêt.
 */
export function useLecteurVisite(oeuvres: Oeuvre[]): LecteurVisite {
  const voix = useVoix();
  // Œuvres de la visite lancée (la liste affichée au moment du clic)
  const [ids, setIds] = useState<string[]>([]);
  const actif = voix.cle === CLE_VISITE && voix.statut !== "arret";
  const rang = actif ? Math.max(voix.morceau, 0) : -1;

  useEffect(() => {
    preparerVoix();
    const surVisibilite = () => {
      // Seulement la visite : un bouton « Écouter » de carte garde son comportement d'avant
      if (document.visibilityState === "hidden" && etatVoix().cle === CLE_VISITE) pause();
    };
    document.addEventListener("visibilitychange", surVisibilite);
    return () => {
      document.removeEventListener("visibilitychange", surVisibilite);
      arreter(CLE_VISITE);
    };
  }, []);

  const lancer = useCallback(() => {
    setIds(oeuvres.map((o) => o.id));
    lire(CLE_VISITE, oeuvres.map(texteAudioguide));
  }, [oeuvres]);

  return {
    actif,
    enPause: actif && voix.statut === "pause",
    idEnCours: actif ? (ids[rang] ?? null) : null,
    rang,
    total: ids.length,
    lancer,
    basculerPause: () => (voix.statut === "pause" ? reprendre() : pause()),
    precedente: precedent,
    suivante: suivant,
    arreterVisite: () => arreter(CLE_VISITE),
  };
}
