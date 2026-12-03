import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { ANNEE_DEBUT, ANNEE_FIN } from "@/lib/constantes";
import { useMusee } from "@/store";

/** Vitesse de marche : années parcourues par seconde (tout le chemin en ~10 s) */
const ANNEES_PAR_SECONDE = 4;

/**
 * J2 (mode jeu) : ▲ ▼ maintenus (ou ↑/W, ↓/S) font défiler le chemin en continu.
 * Écrit dans le conteneur de défilement, comme une molette : CameraTemps suit, comme pour un vrai
 * défilement, et toute destination programmée (flèche, frise) est abandonnée au premier pas.
 * Lecture du store dans useFrame (getState) : aucun re-rendu.
 */
export function MarcheScene() {
  const scroll = useScroll();
  const enMarche = useRef(false);

  useFrame((_, delta) => {
    const sens = useMusee.getState().marche;
    if (sens === 0) {
      enMarche.current = false;
      return;
    }
    // Premier pas : on abandonne la destination en cours (sinon elle tirerait la caméra en arrière)
    if (!enMarche.current) {
      enMarche.current = true;
      useMusee.getState().viser(null);
    }
    const el = scroll.el;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    const pixelsParAnnee = max / (ANNEE_FIN - ANNEE_DEBUT);
    const pas = sens * pixelsParAnnee * ANNEES_PAR_SECONDE * Math.min(delta, 0.1);
    el.scrollTo({ top: Math.min(max, Math.max(0, el.scrollTop + pas)), behavior: "instant" });
  });

  return null;
}
