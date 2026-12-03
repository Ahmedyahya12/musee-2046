import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Une gélule inclinée. */
export function Capsule({ couleur }: ProprietesForme) {
  return (
    <mesh position-y={0.65} rotation-z={0.35}>
      <capsuleGeometry args={[0.25, 0.6, 4, 12]} />
      <Matiere couleur={couleur} />
    </mesh>
  );
}
