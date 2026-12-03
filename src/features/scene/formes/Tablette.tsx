import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Un écran de poche légèrement incliné. */
export function Tablette({ couleur }: ProprietesForme) {
  return (
    <mesh position-y={0.75} rotation-x={-0.15}>
      <boxGeometry args={[0.8, 1.3, 0.08]} />
      <Matiere couleur={couleur} />
    </mesh>
  );
}
