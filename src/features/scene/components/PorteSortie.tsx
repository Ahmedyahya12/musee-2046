import { Html, useCursor } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ANNEE_FIN, ROUTES } from "@/lib/constantes";
import { useMusee } from "@/store";
import { anneeVersZ } from "../lib/chemin";
import type { CouleursScene } from "../lib/couleurs";
import { courbe } from "../lib/layout";

/** Juste après la dernière œuvre (2045), au bout du chemin. */
const Z_SORTIE = anneeVersZ(ANNEE_FIN) - 4;
const RAYON = 3;

/**
 * W4 (finalisation) : porte de sortie dorée en 2046, au bout du chemin. Un clic mène au mur des rêves.
 * Équivalent clavier / lecteur d'écran : le lien « Allumer votre étoile » de la barre, visible dès 2045
 * (galerie/components/Compteur.tsx). La bulle n'apparaît qu'en approchant (dès 2040).
 */
export function PorteSortie({ c }: { c: CouleursScene }) {
  const router = useRouter();
  const [survol, setSurvol] = useState(false);
  useCursor(survol);
  const proche = useMusee((s) => s.annee >= ANNEE_FIN - 6);
  const gl = useThree((s) => s.gl);
  const conteneur = useMemo(() => ({ current: gl.domElement.parentElement as HTMLElement }), [gl]);

  const sortir = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return; // un glisser pour regarder autour n'est pas un clic
    router.push(ROUTES.reves);
  };

  return (
    <group position={[courbe(Z_SORTIE), 0, Z_SORTIE]}>
      <group
        onClick={sortir}
        onPointerOver={(e) => {
          e.stopPropagation();
          setSurvol(true);
        }}
        onPointerOut={() => setSurvol(false)}
      >
        <mesh>
          <torusGeometry args={[RAYON, 0.18, 12, 48, Math.PI]} />
          <meshBasicMaterial color={c.or} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[RAYON, 0.5, 12, 48, Math.PI]} />
          <meshBasicMaterial
            color={c.lumiere}
            transparent
            opacity={survol ? 0.45 : 0.25}
            depthWrite={false}
          />
        </mesh>
        {/* Voile de lumière : surface cliquable sous l'arche */}
        <mesh position-y={RAYON / 2}>
          <planeGeometry args={[RAYON * 2, RAYON]} />
          <meshBasicMaterial color={c.lumiere} transparent opacity={0.12} depthWrite={false} />
        </mesh>
      </group>
      {/* Sprint 10 : <Html> toujours monté (le monter / démonter pendant un rendu provoque une erreur
          de drei) ; la bulle est seulement masquée tant qu'on est loin */}
      <Html center position={[0, RAYON + 1, 0]} zIndexRange={[10, 0]} pointerEvents="none" portal={conteneur}>
        <p
          aria-hidden="true"
          style={{ visibility: proche ? "visible" : "hidden" }}
          className="bg-nuit text-sable-clair rounded-vitre m-0 px-3 py-1.5 text-sm font-bold whitespace-nowrap shadow-lg select-none"
        >
          Allumer votre étoile
        </p>
      </Html>
    </group>
  );
}
