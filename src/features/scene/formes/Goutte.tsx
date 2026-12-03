import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Une goutte d'eau : une sphère surmontée d'une pointe. */
export function Goutte({ couleur }: ProprietesForme) {
  return (
    <group>
      <mesh position-y={0.45}>
        <icosahedronGeometry args={[0.35, 1]} />
        <Matiere couleur={couleur} />
      </mesh>
      <mesh position-y={0.93}>
        <coneGeometry args={[0.3, 0.55, 12]} />
        <Matiere couleur={couleur} />
      </mesh>
    </group>
  );
}
