import { useEffect, useMemo } from "react";
import type { Color } from "three";
import { creerBandeau, RATIO_BANDEAU } from "../lib/enseigne";

const RAYON = 1.15;
const EPAISSEUR = 0.08;
const LARGEUR_BANDEAU = 1.9;

/**
 * J2 : arche colorée « Pavillon Santé » devant un stand du pavillon choisi (demi-anneau + bandeau).
 * Posée dans le repère du stand, côté chemin. Géométrie simple, aucune animation.
 */
export function ArchePavillon({ texte, couleur, encre }: { texte: string; couleur: Color; encre: Color }) {
  const bandeau = useMemo(() => creerBandeau(texte, couleur, encre), [texte, couleur, encre]);
  useEffect(() => () => bandeau.liberer(), [bandeau]);

  return (
    <group position-z={1.25} userData={{ fixe: true }}>
      <mesh userData={{ fixe: true }}>
        <torusGeometry args={[RAYON, EPAISSEUR, 8, 32, Math.PI]} />
        <meshBasicMaterial color={couleur} toneMapped={false} />
      </mesh>
      <mesh position-y={RAYON + 0.1} userData={{ fixe: true }}>
        <planeGeometry args={[LARGEUR_BANDEAU, LARGEUR_BANDEAU / RATIO_BANDEAU]} />
        <meshBasicMaterial map={bandeau.texture} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}
