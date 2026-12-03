import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, Color, type ShaderMaterial } from "three";
import { ambiance } from "../lib/ambiance";
import { couleursCiel, type PaletteCiel } from "../lib/ciel";

const RAYON_CIEL = 1500;

const vertexShader = /* glsl */ `
  varying float vHauteur;
  void main() {
    vHauteur = normalize(position).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 haut;
  uniform vec3 bas;
  varying float vHauteur;
  void main() {
    gl_FragColor = vec4(mix(bas, haut, smoothstep(0.0, 0.5, max(vHauteur, 0.0))), 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Grande sphère vue de l'intérieur, en dégradé vertical (horizon → zénith).
 * US-3.7 : les deux couleurs suivent l'année ; seules les valeurs des uniforms changent
 * (aucune texture ni matériau recréé).
 */
export function Ciel({ palette, brume }: { palette: PaletteCiel; brume: Color }) {
  const materiau = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ haut: { value: new Color() }, bas: { value: new Color() } }), []);

  useFrame(() => {
    const m = materiau.current;
    if (!m) return;
    couleursCiel(palette, brume, ambiance.annee, ambiance.futur, m.uniforms.haut.value, m.uniforms.bas.value);
  });

  return (
    <mesh scale={RAYON_CIEL} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        ref={materiau}
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
