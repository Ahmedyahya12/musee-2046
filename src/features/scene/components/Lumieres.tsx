import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { DirectionalLight, HemisphereLight } from "three";
import { ambiance } from "../lib/ambiance";
import type { CouleursScene } from "../lib/couleurs";
import { POSITION_SOLEIL } from "./Soleil";

/**
 * Éclairage physique de three.js : une lumière d'intensité 1 ne rend que 1/π de la couleur.
 * On multiplie par π pour que les dunes retrouvent les teintes des tokens (dune → or),
 * le soleil ajoutant un léger relief aux facettes.
 */
const INTENSITE_CIEL = Math.PI * 0.95;
const INTENSITE_SOLEIL = Math.PI * 0.4;

/**
 * Lumières de la scène (identiques au Sprint 2 dans le passé).
 * US-3.1 : au-delà de la Porte, la lumière devient plus froide et plus faible.
 */
export function Lumieres({ c }: { c: CouleursScene }) {
  const ciel = useRef<HemisphereLight>(null);
  const soleil = useRef<DirectionalLight>(null);

  useFrame(() => {
    const f = ambiance.futur;
    if (ciel.current) {
      ciel.current.color.lerpColors(c.sableClair, c.brume, f * 0.5);
      ciel.current.intensity = INTENSITE_CIEL * (1 - 0.2 * f);
    }
    if (soleil.current) soleil.current.intensity = INTENSITE_SOLEIL * (1 - 0.5 * f);
  });

  return (
    <>
      <hemisphereLight ref={ciel} args={[c.sableClair, c.dune, INTENSITE_CIEL]} />
      <directionalLight
        ref={soleil}
        position={POSITION_SOLEIL}
        color={c.sableClair}
        intensity={INTENSITE_SOLEIL}
      />
    </>
  );
}
