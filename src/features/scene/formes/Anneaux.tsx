import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Un astre et deux anneaux croisés (ondes, orbites). */
export function Anneaux({ couleur }: ProprietesForme) {
  return (
    <group position-y={0.75}>
      <mesh>
        <icosahedronGeometry args={[0.22, 1]} />
        <Matiere couleur={couleur} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0, 0.3]}>
        <torusGeometry args={[0.55, 0.035, 6, 32]} />
        <Matiere couleur={couleur} />
      </mesh>
      <mesh rotation={[Math.PI / 1.7, 0, -0.5]}>
        <torusGeometry args={[0.42, 0.035, 6, 32]} />
        <Matiere couleur={couleur} />
      </mesh>
    </group>
  );
}
