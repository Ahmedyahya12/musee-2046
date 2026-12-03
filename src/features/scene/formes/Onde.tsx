import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

const RAYONS = [0.22, 0.42, 0.62];

/** Une source et trois arcs qui s'éloignent. */
export function Onde({ couleur }: ProprietesForme) {
  return (
    <group position-y={0.45}>
      <mesh>
        <icosahedronGeometry args={[0.09, 0]} />
        <Matiere couleur={couleur} />
      </mesh>
      {RAYONS.map((rayon) => (
        <mesh key={rayon} rotation-z={Math.PI / 4}>
          <torusGeometry args={[rayon, 0.04, 6, 20, Math.PI / 2]} />
          <Matiere couleur={couleur} />
        </mesh>
      ))}
    </group>
  );
}
