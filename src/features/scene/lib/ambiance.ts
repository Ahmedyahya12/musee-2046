import { MathUtils } from "three";
import { ANNEE_DEBUT, ANNEE_PORTE } from "@/lib/constantes";

const VITESSE_TRANSITION = 2;
const DUREE_ECLAT = 1.5;

/** Durée (s) passée au-delà de la Porte pour que le brouillard atteigne son épaisseur maximale. */
export const DUREE_EPAISSISSEMENT = 60;

/**
 * État d'ambiance partagé par les composants 3D (ciel, lumières, brouillard, Porte, lanterne).
 * Mis à jour à chaque image par HorlogeFutur et lu dans les useFrame : aucun re-rendu React.
 */
export const ambiance = {
  /** Année décimale de la caméra */
  annee: ANNEE_DEBUT,
  /** Même arrondi que l'année du store : la lumière et le message changent ensemble */
  auDela: false,
  /** 0 = passé, 1 = futur (transition douce, instantanée si mouvement réduit) */
  futur: 0,
  /** 1 au franchissement de la Porte, redescend à 0 (0 si mouvement réduit) */
  eclat: 0,
  /** Temps passé au-delà de la Porte, plafonné à DUREE_EPAISSISSEMENT */
  secondesAuDela: 0,
};

/** Appelé à chaque image avec l'année décimale de la caméra. */
export function mettreAJourAmbiance(annee: number, delta: number, reduit: boolean) {
  const auDela = Math.round(annee) >= ANNEE_PORTE;
  if (auDela !== ambiance.auDela) {
    ambiance.auDela = auDela;
    ambiance.eclat = reduit ? 0 : 1;
  }

  const objectif = auDela ? 1 : 0;
  ambiance.annee = annee;
  ambiance.futur = reduit ? objectif : MathUtils.damp(ambiance.futur, objectif, VITESSE_TRANSITION, delta);
  ambiance.eclat = Math.max(0, ambiance.eclat - delta / DUREE_ECLAT);
  ambiance.secondesAuDela = auDela
    ? Math.min(DUREE_EPAISSISSEMENT, ambiance.secondesAuDela + delta)
    : Math.max(0, ambiance.secondesAuDela - delta * 4);
}

export function reinitialiserAmbiance() {
  ambiance.annee = ANNEE_DEBUT;
  ambiance.auDela = false;
  ambiance.futur = 0;
  ambiance.eclat = 0;
  ambiance.secondesAuDela = 0;
}
