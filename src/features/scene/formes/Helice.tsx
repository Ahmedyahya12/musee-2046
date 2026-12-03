import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

const PERLES = 8;
const RAYON = 0.3;

/** Double hélice : deux brins de perles enroulés. */
export function Helice({ couleur }: ProprietesForme) {
  const perles = Array.from({ length: PERLES * 2 }, (_, i) => {
    const t = (i % PERLES) / (PERLES - 1);
    const angle = t * Math.PI * 2 + (i < PERLES ? 0 : Math.PI);
    return [Math.cos(angle) * RAYON, 0.1 + t * 1.2, Math.sin(angle) * RAYON] as const;
  });

  return (
    <group>
      {perles.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <icosahedronGeometry args={[0.08, 0]} />
          <Matiere couleur={couleur} />
        </mesh>
      ))}
    </group>
  );
}
