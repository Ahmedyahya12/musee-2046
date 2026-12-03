import { useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import { mettreAJourAmbiance, reinitialiserAmbiance } from "../lib/ambiance";
import { anneeDepuisCameraZ } from "../lib/layout";

/** Met à jour l'ambiance partagée à chaque image (US-3.1, 3.2, 3.3, 3.7). */
export function HorlogeFutur({ reduit }: { reduit: boolean }) {
  useEffect(() => {
    reinitialiserAmbiance();
  }, []);

  useFrame(({ camera }, delta) => {
    mettreAJourAmbiance(anneeDepuisCameraZ(camera.position.z), delta, reduit);
  });

  return null;
}
