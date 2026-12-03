import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

/** Un tronc et un feuillage à facettes. */
export function Arbre({ couleur }: ProprietesForme) {
  return (
    <group>
      <mesh position-y={0.3}>
        <cylinderGeometry args={[0.07, 0.1, 0.6, 6]} />
        <Matiere couleur={couleur} />
      </mesh>
      <mesh position-y={0.95}>
        <icosahedronGeometry args={[0.5, 0]} />
        <Matiere couleur={couleur} />
      </mesh>
    </group>
  );
}
