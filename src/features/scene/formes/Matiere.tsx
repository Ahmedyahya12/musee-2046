import type { Color } from "three";

/** Matière commune des formes : mate, en facettes, comme les dunes. */
export function Matiere({ couleur }: { couleur: Color }) {
  return <meshLambertMaterial color={couleur} flatShading />;
}
