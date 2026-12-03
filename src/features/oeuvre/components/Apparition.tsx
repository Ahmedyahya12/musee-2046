"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

/**
 * Sprint 9 : section qui apparaît au défilement (fondu + montée de 16 px), une seule fois.
 * Mouvement réduit : MotionConfig reducedMotion="user" (template de la page) ne garde que le fondu.
 */
export function Apparition({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <m.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={className}
    >
      {children}
    </m.section>
  );
}
