import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Forme de secours quand `forme` est inconnue du registre. */
export function Defaut({ couleur }: ProprietesForme) {
  return (
    <mesh position-y={0.6}>
      <octahedronGeometry args={[0.45, 0]} />
      <Matiere couleur={couleur} />
    </mesh>
  );
}
