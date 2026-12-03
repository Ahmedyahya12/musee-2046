import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, PointLight } from "three";
import { ANNEE_PORTE } from "@/lib/constantes";
import { ambiance } from "../lib/ambiance";
import type { CouleursScene } from "../lib/couleurs";
import { courbe, positionCamera } from "../lib/layout";

/** L'année affichée passe à 2026 à mi-chemin entre 2025 et 2026 : l'arche est placée là. */
const Z_PORTE = positionCamera(ANNEE_PORTE - 0.5);
const RAYON = 3;
const INTENSITE_BASE = Math.PI * 2;
const INTENSITE_ECLAT = Math.PI * 30;
/** Marge au-dessus de la caméra : on passe toujours SOUS l'arche */
const MARGE_HAUTEUR = 1;

/** US-3.1 : arche orange lumineuse à 2026, qui éclate au franchissement. */
export function Porte({ c }: { c: CouleursScene }) {
  const lumiere = useRef<PointLight>(null);
  const arche = useRef<Group>(null);

  useFrame(({ camera }) => {
    if (lumiere.current) lumiere.current.intensity = INTENSITE_BASE + ambiance.eclat * INTENSITE_ECLAT;
    // Backlog : en portrait la caméra est plus haute (jusqu'à 5) ; l'arche grandit pour qu'on passe à travers.
    // En paysage (caméra à 1,7), l'échelle reste 1.
    arche.current?.scale.setScalar(Math.max(1, (camera.position.y + MARGE_HAUTEUR) / RAYON));
  });

  return (
    <group position={[courbe(Z_PORTE), 0, Z_PORTE]}>
      <group ref={arche}>
        <mesh>
          <torusGeometry args={[RAYON, 0.16, 12, 48, Math.PI]} />
          <meshBasicMaterial color={c.porte} />
        </mesh>
        <mesh>
          <torusGeometry args={[RAYON, 0.45, 12, 48, Math.PI]} />
          <meshBasicMaterial color={c.lumiere} transparent opacity={0.25} depthWrite={false} />
        </mesh>
      </group>
      <pointLight
        ref={lumiere}
        position-y={2}
        color={c.porte}
        intensity={INTENSITE_BASE}
        distance={30}
        decay={1.5}
      />
    </group>
  );
}
