import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { ETAPES_GUIDE } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import type { CouleursScene } from "../lib/couleurs";
import { ECHELLE_STAND } from "../lib/layout";
import { usePrefereMoinsDeMouvement } from "../lib/mouvement";
import { PLACEMENTS } from "./Oeuvres";

/** Hauteur d'un stand (socle + plateau + forme, ~2,6) à l'échelle, plus une marge. */
const HAUTEUR = 2.6 * ECHELLE_STAND + 0.7;
const AMPLITUDE = 0.25;

/**
 * U5 (Sprint 5) : pendant la visite de Mariem, flèche animée au-dessus du stand de l'étape
 * et bulle « Cliquez ici pour lire ». Décoratif (la scène est aria-hidden) : la vitre de Mariem
 * donne la même consigne en texte, avec l'équivalent clavier.
 */
export function FlecheGuide({ c }: { c: CouleursScene }) {
  const etape = useMusee((s) => (s.etapeGuide === null ? null : (ETAPES_GUIDE[s.etapeGuide] ?? null)));
  const reduit = usePrefereMoinsDeMouvement();
  const fleche = useRef<Group>(null);
  // La bulle est posée à côté du canvas, pas dans le conteneur de défilement de ScrollControls
  // (sinon elle se décalerait avec le défilement)
  const gl = useThree((s) => s.gl);
  const conteneur = useMemo(() => ({ current: gl.domElement.parentElement as HTMLElement }), [gl]);
  const placement = etape?.oeuvreId ? PLACEMENTS.find((p) => p.oeuvre.id === etape.oeuvreId) : undefined;
  const aSauver = useMusee(
    (s) => !!placement?.oeuvre.futur && !s.souvenirsSauves.includes(placement.oeuvre.id),
  );

  useFrame(({ clock }) => {
    if (!fleche.current) return;
    fleche.current.position.y = reduit ? 0 : Math.sin(clock.elapsedTime * 3) * AMPLITUDE;
  });

  // Sprint 10 : toujours monté (le <Html> de drei ne doit pas être démonté pendant un rendu) ;
  // sans étape de visite, la flèche et sa bulle sont seulement masquées
  const position: [number, number, number] = placement
    ? [placement.position[0], HAUTEUR, placement.position[2]]
    : [0, -100, 0];

  return (
    <group position={position} visible={placement !== undefined}>
      <group ref={fleche}>
        {/* Pointe vers le bas */}
        <mesh rotation-x={Math.PI} position-y={0.3}>
          <coneGeometry args={[0.32, 0.6, 24]} />
          <meshBasicMaterial color={c.porte} toneMapped={false} />
        </mesh>
        <mesh position-y={0.85}>
          <cylinderGeometry args={[0.1, 0.1, 0.6, 12]} />
          <meshBasicMaterial color={c.porte} toneMapped={false} />
        </mesh>
      </group>
      <Html center position={[0, 1.7, 0]} zIndexRange={[10, 0]} pointerEvents="none" portal={conteneur}>
        <p
          aria-hidden="true"
          style={{ visibility: placement ? "visible" : "hidden" }}
          className="bg-sable-clair text-encre border-porte rounded-vitre m-0 border-2 px-3 py-1.5 text-sm font-bold whitespace-nowrap shadow-lg select-none"
        >
          {aSauver ? "Sauver ce souvenir" : "Cliquez ici pour lire"}
        </p>
      </Html>
    </group>
  );
}
