"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Sprint 6 : point d'entrée UNIQUE de motion (Framer Motion).
 * - LazyMotion + domAnimation : seul le nécessaire est chargé ; utiliser `m.div` (pas `motion.div`).
 * - reducedMotion="user" : animations de mouvement coupées si le visiteur demande moins d'animations.
 * Utilisé uniquement par : entrée de l'accueil, titre lettre par lettre, année qui roule,
 * cartes du choix du guide, transitions de page. JAMAIS sur /simple.
 * À importer directement (« @/components/ui/Mouvement »), pas via l'index de components/ui.
 */
export function AvecMouvement({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
