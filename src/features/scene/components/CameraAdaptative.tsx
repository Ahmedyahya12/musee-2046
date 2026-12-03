import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { MathUtils, PerspectiveCamera } from "three";

/** FOV vertical de référence (paysage). */
export const FOV_PAYSAGE = 55;
/** Champ horizontal minimal garanti : le soleil reste visible en portrait. */
const FOV_HORIZONTAL_MIN = 50;
const HAUTEUR_PAYSAGE = 1.7;
const HAUTEUR_PORTRAIT = 5;

/**
 * Adapte la caméra au format de l'écran : FOV et hauteur uniquement.
 * En portrait : FOV vertical élargi et caméra plus haute, pour que le chemin
 * ne mange pas l'écran. La position z et le regard sont gérés par CameraTemps.
 */
export function CameraAdaptative() {
  const get = useThree((s) => s.get);
  const aspect = useThree((s) => s.size.width / s.size.height);

  useLayoutEffect(() => {
    const { camera } = get();
    if (!(camera instanceof PerspectiveCamera)) return;

    const demiHorizontal = MathUtils.degToRad(FOV_HORIZONTAL_MIN / 2);
    const fovPourHorizontal = 2 * MathUtils.radToDeg(Math.atan(Math.tan(demiHorizontal) / aspect));
    // 0 en paysage (aspect ≥ 1), 1 en portrait étroit (aspect ≤ 0,5)
    const portrait = MathUtils.clamp((1 - aspect) / 0.5, 0, 1);

    camera.fov = Math.max(FOV_PAYSAGE, fovPourHorizontal);
    camera.position.y = MathUtils.lerp(HAUTEUR_PAYSAGE, HAUTEUR_PORTRAIT, portrait);
    camera.updateProjectionMatrix();
  }, [get, aspect]);

  return null;
}
