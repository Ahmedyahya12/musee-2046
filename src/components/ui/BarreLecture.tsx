"use client";

import { useEffect, useRef } from "react";

/**
 * Sprint 9 : barre de progression de lecture, fine et dorée, en haut de la page (/simple, /oeuvre).
 * Sans bibliothèque (utilisable sur /simple) : un écouteur de défilement écrit scaleX dans le DOM,
 * au plus une fois par image, sans re-rendu React. Décorative (aria-hidden), cachée en mouvement réduit.
 */
export function BarreLecture() {
  const barre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barre.current;
    if (!el) return;
    let image = 0;
    const mettreAJour = () => {
      image = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const part = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${part})`;
    };
    const planifier = () => {
      if (!image) image = requestAnimationFrame(mettreAJour);
    };
    mettreAJour();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 motion-reduce:hidden"
    >
      <div ref={barre} className="bg-or h-full origin-left" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
