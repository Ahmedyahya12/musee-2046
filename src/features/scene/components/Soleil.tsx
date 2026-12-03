import { Billboard } from "@react-three/drei";
import type { Color } from "three";

/** Position du soleil, partagée avec la lumière directionnelle. */
export const POSITION_SOLEIL: [number, number, number] = [-140, 120, -900];

/** Disque toujours tourné vers la caméra, avec un halo. Non affecté par le brouillard. */
export function Soleil({ coeur, halo }: { coeur: Color; halo: Color }) {
  return (
    <Billboard position={POSITION_SOLEIL}>
      <mesh>
        <circleGeometry args={[70, 48]} />
        <meshBasicMaterial color={halo} transparent opacity={0.35} fog={false} depthWrite={false} />
      </mesh>
      <mesh position-z={0.1}>
        <circleGeometry args={[42, 48]} />
        <meshBasicMaterial color={coeur} fog={false} />
      </mesh>
    </Billboard>
  );
}
