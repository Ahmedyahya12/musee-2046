import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Une croix de soin. */
export function Croix({ couleur }: ProprietesForme) {
  return (
    <group position-y={0.7}>
      <mesh>
        <boxGeometry args={[0.3, 1, 0.2]} />
        <Matiere couleur={couleur} />
      </mesh>
      <mesh>
        <boxGeometry args={[1, 0.3, 0.2]} />
        <Matiere couleur={couleur} />
      </mesh>
    </group>
  );
}
