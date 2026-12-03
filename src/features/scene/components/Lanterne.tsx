import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Plane, Raycaster, Vector3, type Mesh, type MeshBasicMaterial, type PointLight } from "three";
import { ambiance } from "../lib/ambiance";
import type { CouleursScene } from "../lib/couleurs";

const SOL = new Plane(new Vector3(0, 1, 0), 0);
const RAYON = new Raycaster();
const POINT = new Vector3();
const PORTEE_MAX = 60;
const INTENSITE = 25;
const OPACITE_DISQUE = 0.35;

/**
 * US-3.3 : lumière chaude qui suit la souris ou le doigt sur le sol, au-delà de la Porte.
 * Sans pointeur (clavier), elle reste au centre de l'écran, sur le chemin.
 */
export function Lanterne({ c }: { c: CouleursScene }) {
  const lumiere = useRef<PointLight>(null);
  const disque = useRef<Mesh>(null);

  useFrame(({ pointer, camera }) => {
    const l = lumiere.current;
    const d = disque.current;
    if (!l || !d) return;

    const f = ambiance.futur;
    l.visible = f > 0.01;
    d.visible = l.visible;
    if (!l.visible) return;

    RAYON.setFromCamera(pointer, camera);
    if (RAYON.ray.intersectPlane(SOL, POINT) && Math.abs(POINT.z - camera.position.z) < PORTEE_MAX) {
      l.position.set(POINT.x, 1.4, POINT.z);
      d.position.set(POINT.x, 0.06, POINT.z);
    }
    l.intensity = INTENSITE * f;
    (d.material as MeshBasicMaterial).opacity = OPACITE_DISQUE * f;
  });

  return (
    <>
      <pointLight ref={lumiere} color={c.lumiere} intensity={0} distance={14} decay={1.5} visible={false} />
      <mesh ref={disque} rotation-x={-Math.PI / 2} visible={false}>
        <circleGeometry args={[1.2, 32]} />
        <meshBasicMaterial color={c.lumiere} transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
