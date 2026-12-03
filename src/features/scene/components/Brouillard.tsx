import { useFrame } from "@react-three/fiber";
import { Color, Fog, MathUtils } from "three";
import { OEUVRES } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import { ambiance, DUREE_EPAISSISSEMENT } from "../lib/ambiance";
import { couleursCiel, type PaletteCiel } from "../lib/ciel";
import { placerOeuvres } from "../lib/layout";

/** Brouillard du passé (identique au Sprint 2) */
const NEAR_PASSE = 40;
const FAR_PASSE = 450;
/** Brouillard au-delà de la Porte : il se resserre de FAR_FUTUR_DEBUT à FAR_FUTUR_MIN */
const NEAR_FUTUR = 4;
const FAR_FUTUR_DEBUT = 220;
const FAR_FUTUR_MIN = 70;
/** Le souvenir non sauvé le plus proche reste toujours repérable (silhouette visible) */
const MARGE_VISIBILITE = 1.6;
const MARGE_FIXE = 12;

const FUTURES = placerOeuvres(OEUVRES).filter((p) => p.oeuvre.futur);
const HAUT = new Color();
const BAS = new Color();

/**
 * US-3.2 : dans le passé, le brouillard prend la couleur de l'horizon (pas de coupure avec le ciel).
 * Au-delà de la Porte : couleur brume, et il s'épaissit avec le temps passé dans le futur (plafonné).
 */
export function Brouillard({ palette, brume }: { palette: PaletteCiel; brume: Color }) {
  useFrame(({ scene, camera }) => {
    const fog = scene.fog;
    if (!(fog instanceof Fog)) return;

    const f = ambiance.futur;
    couleursCiel(palette, brume, ambiance.annee, f, HAUT, BAS);
    fog.color.copy(BAS);

    const epaisseur = ambiance.secondesAuDela / DUREE_EPAISSISSEMENT;
    let far = MathUtils.lerp(FAR_PASSE, MathUtils.lerp(FAR_FUTUR_DEBUT, FAR_FUTUR_MIN, epaisseur), f);

    const sauves = useMusee.getState().souvenirsSauves;
    let plusProche = Infinity;
    for (const p of FUTURES) {
      if (sauves.includes(p.oeuvre.id)) continue;
      plusProche = Math.min(plusProche, Math.abs(p.position[2] - camera.position.z));
    }
    if (plusProche < Infinity) far = Math.max(far, plusProche * MARGE_VISIBILITE + MARGE_FIXE);

    fog.near = MathUtils.lerp(NEAR_PASSE, NEAR_FUTUR, f);
    fog.far = far;
  });

  return null;
}
