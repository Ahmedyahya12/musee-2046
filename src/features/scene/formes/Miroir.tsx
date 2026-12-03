import type { ProprietesForme } from "./types";
import { Matiere } from "./Matiere";

const RAYON_SEGMENT = 0.2;
/** Un segment central et six autour, comme un miroir de télescope. */
const SEGMENTS: [number, number][] = [
  [0, 0],
  ...Array.from({ length: 6 }, (_, i): [number, number] => {
    const angle = (i * Math.PI) / 3 + Math.PI / 6;
    return [Math.cos(angle) * 0.36, Math.sin(angle) * 0.36];
  }),
];

/** Miroir en nid d'abeille. */
export function Miroir({ couleur }: ProprietesForme) {
  return (
    <group position-y={0.8} rotation-x={-0.2}>
      {SEGMENTS.map(([x, y]) => (
        <mesh key={`${x}:${y}`} position={[x, y, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[RAYON_SEGMENT, RAYON_SEGMENT, 0.06, 6]} />
          <Matiere couleur={couleur} />
        </mesh>
      ))}
    </group>
  );
}
