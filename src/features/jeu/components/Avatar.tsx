"use client";

import { useEffect, useRef } from "react";
import { useMusee } from "@/store";

/** Après le dernier pas (changement d'année), l'avatar s'arrête */
const ARRET_MS = 380;

/**
 * J2 : le visiteur, en 2D (SVG low-poly aux couleurs des tokens), au centre en bas, TOUJOURS au-dessus
 * de la barre (il est dans la mise en page, pas dans la 3D). Il marche seulement quand on bouge
 * (année qui change, ▲ ▼ maintenus) et s'arrête sinon ; de dos en avançant, de face en reculant.
 * Les états sont écrits dans le DOM (data-marche, data-sens) : aucun re-rendu React.
 * Décoratif (aria-hidden) : les commandes à côté portent les noms accessibles.
 */
export function Avatar() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    let minuterie: ReturnType<typeof setTimeout> | undefined;
    const marcher = (sens: number) => {
      el.setAttribute("data-marche", "oui");
      if (sens !== 0) el.setAttribute("data-sens", sens > 0 ? "avance" : "recule");
      clearTimeout(minuterie);
      minuterie = setTimeout(() => {
        if (useMusee.getState().marche === 0) el.setAttribute("data-marche", "non");
      }, ARRET_MS);
    };
    const desabonner = useMusee.subscribe((s, avant) => {
      if (s.annee !== avant.annee) marcher(s.annee - avant.annee);
      else if (s.marche !== avant.marche) {
        if (s.marche !== 0) marcher(s.marche);
        else marcher(0);
      }
    });
    return () => {
      clearTimeout(minuterie);
      desabonner();
    };
  }, []);

  return (
    <svg
      ref={svg}
      viewBox="0 0 80 140"
      data-marche="non"
      data-sens="avance"
      aria-hidden="true"
      focusable="false"
      className="jeu-avatar block w-auto flex-none drop-shadow-md"
    >
      <ellipse cx="40" cy="135" rx="22" ry="4" className="fill-encre" opacity="0.25" />
      <g className="jeu-corps">
        <polygon className="jeu-jambe jeu-jambe-g fill-encre" points="28,88 38,88 37,132 29,132" />
        <polygon className="jeu-jambe jeu-jambe-d fill-encre" points="42,88 52,88 51,132 43,132" />
        <polygon className="jeu-bras jeu-bras-g fill-porte" points="16,50 24,48 22,86 15,84" />
        <polygon className="jeu-bras jeu-bras-d fill-porte" points="56,48 64,50 65,84 58,86" />
        <polygon className="fill-porte" points="24,46 56,46 58,92 22,92" />
        <polygon className="jeu-sac fill-or" points="29,52 51,52 50,82 30,82" />
        <circle cx="40" cy="28" r="15" className="fill-peau" />
        <path d="M25 26 C26 10 54 10 55 26 C48 19 32 19 25 26 Z" className="fill-encre" />
        <g className="jeu-face fill-encre">
          <circle cx="34" cy="29" r="2" />
          <circle cx="46" cy="29" r="2" />
          <path
            d="M35 35 Q40 39 45 35"
            fill="none"
            className="stroke-encre"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
