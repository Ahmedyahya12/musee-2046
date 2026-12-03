"use client";

import { useState } from "react";
import { srcsetOptimise } from "@/lib/images";
import type { IdGuide } from "@/lib/types";
import { Mariem } from "./Mariem";

/**
 * C1 (Sprint 6) : portraits des guides, illustrations SVG originales en style flat.
 * Respiration et clignement en CSS (mêmes animations que Mariem), immobiles si mouvement réduit.
 * Toujours décoratifs (aria-hidden) : le nom du guide est écrit à côté partout.
 */
const RESPIRE =
  "origin-bottom [transform-box:fill-box] motion-safe:animate-[mariem-respirer_4.5s_ease-in-out_infinite]";
const CLIGNE =
  "origin-center [transform-box:fill-box] motion-safe:animate-[mariem-cligner_6s_ease-in-out_infinite]";

/** Cheikh Ahmed : grand-père conteur, daraa bleu clair brodée d'or, turban indigo, barbe blanche. */
function CheikhSvg() {
  return (
    <svg viewBox="0 0 64 64" className="block size-full" aria-hidden="true" focusable="false">
      <rect width="64" height="64" className="fill-dune" />
      <g className={RESPIRE}>
        {/* Daraa (grand boubou) */}
        <path d="M4 64 C6 47 18 41 32 41 C46 41 58 47 60 64 Z" className="fill-salle-environnement" />
        {/* Broderie dorée de l'encolure */}
        <path d="M24 43 C26 52 38 52 40 43" fill="none" strokeWidth="2.5" className="stroke-or" />
        <path d="M32 50 L32 60" strokeWidth="2" className="stroke-or" />
        {/* Visage */}
        <ellipse cx="32" cy="30" rx="10" ry="12" className="fill-peau" />
        {/* Barbe blanche */}
        <path
          d="M22 31 C22 44 28 47 32 47 C36 47 42 44 42 31 C39 37 25 37 22 31 Z"
          className="fill-sable-clair"
        />
        {/* Turban indigo, avec un pan qui tombe */}
        <path d="M19 24 C19 12 45 12 45 24 C45 27 19 27 19 24 Z" className="fill-nuit" />
        <path
          d="M21 22 C27 18 37 18 43 22"
          fill="none"
          strokeWidth="1.5"
          className="stroke-salle-environnement"
        />
        <path d="M44 23 C48 30 47 38 44 42 L41 41 C43 36 43 30 41 25 Z" className="fill-nuit" />
        {/* Sourcils blancs et yeux (clignement) */}
        <path
          d="M25.5 27 L30 26.5 M34 26.5 L38.5 27"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="stroke-sable-clair"
        />
        <g className={CLIGNE}>
          <ellipse cx="28" cy="30" rx="1.5" ry="1.8" className="fill-encre" />
          <ellipse cx="36" cy="30" rx="1.5" ry="1.8" className="fill-encre" />
        </g>
        {/* Sourire sous la moustache */}
        <path
          d="M27 36 C29.5 34.5 34.5 34.5 37 36"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-sable-clair"
        />
      </g>
    </svg>
  );
}

/** Nour : petite intelligence lumineuse, une goutte de lumière avec des yeux et une antenne. */
function NourSvg() {
  return (
    <svg viewBox="0 0 64 64" className="block size-full" aria-hidden="true" focusable="false">
      <rect width="64" height="64" className="fill-nuit" />
      <g className={RESPIRE}>
        {/* Halo */}
        <circle cx="32" cy="36" r="22" className="fill-lumiere" opacity="0.25" />
        {/* Antenne */}
        <path d="M32 16 L32 9" strokeWidth="2" strokeLinecap="round" className="stroke-or" />
        <circle cx="32" cy="8" r="3" className="fill-porte" />
        {/* Corps lumineux */}
        <path
          d="M32 15 C44 15 50 25 50 36 C50 47 42 54 32 54 C22 54 14 47 14 36 C14 25 20 15 32 15 Z"
          className="fill-lumiere"
        />
        <path
          d="M32 19 C41 19 46 27 46 36 C46 44 40 50 32 50"
          fill="none"
          strokeWidth="2"
          className="stroke-or"
        />
        {/* Écran du visage */}
        <rect x="20" y="28" width="24" height="15" rx="7.5" className="fill-encre" />
        <g className={CLIGNE}>
          <ellipse cx="27" cy="35.5" rx="2.4" ry="3" className="fill-lumiere" />
          <ellipse cx="37" cy="35.5" rx="2.4" ry="3" className="fill-lumiere" />
        </g>
        {/* Joues */}
        <circle cx="21" cy="46" r="2.5" className="fill-porte" opacity="0.6" />
        <circle cx="43" cy="46" r="2.5" className="fill-porte" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Visite libre : une boussole sur fond de sable. */
function LibreSvg() {
  return (
    <svg viewBox="0 0 64 64" className="block size-full" aria-hidden="true" focusable="false">
      <rect width="64" height="64" className="fill-sable-clair" />
      <circle cx="32" cy="32" r="20" fill="none" strokeWidth="3" className="stroke-encre" />
      <path d="M32 16 L37 32 L32 48 L27 32 Z" className="fill-porte" />
      <path d="M32 32 L37 32 L32 48 Z" className="fill-encre" />
      <circle cx="32" cy="32" r="2.5" className="fill-sable-clair" />
    </svg>
  );
}

/**
 * A1 (Sprint 7) : portraits réels (PNG à fond transparent) et fond rond aux couleurs des tokens.
 * Perf : WebP 128 / 256 px (`npm run images`). `cadrage` : visage centré (classes écrites en entier).
 */
const PORTRAITS: Partial<Record<IdGuide, { src: string; fond: string; cadrage: string }>> = {
  mariem: { src: "/guides/mariem.png", fond: "bg-lumiere", cadrage: "object-[50%_30%]" },
  // Le visage de Cheikh Ahmed est au centre de l'image (sous un grand turban)
  cheikh: { src: "/guides/cheikh.png", fond: "bg-dune", cadrage: "object-[50%_42%]" },
  nour: { src: "/guides/nour.png", fond: "bg-nuit", cadrage: "object-[50%_30%]" },
};

/** Illustration SVG d'origine (secours si l'image ne se charge pas). */
function Secours({ guide, className }: { guide: IdGuide; className: string }) {
  if (guide === "mariem") return <Mariem className={className} />;
  return (
    <span aria-hidden="true" className={`block flex-none overflow-hidden rounded-full ${className}`}>
      {guide === "cheikh" ? <CheikhSvg /> : guide === "nour" ? <NourSvg /> : <LibreSvg />}
    </span>
  );
}

/**
 * Portrait rond d'un guide. A1 (Sprint 7) : image réelle (public/guides/*.png) qui « respire »
 * doucement (rien si mouvement réduit) ; si elle ne se charge pas, l'illustration SVG revient.
 * Décoratif : alt="" (le nom du guide est toujours écrit à côté).
 */
export function PortraitGuide({
  guide,
  className = "size-11",
  taille = 64,
}: {
  guide: IdGuide;
  className?: string;
  /** Taille affichée en px (attribut sizes : 128 ou 256 px selon l'écran) */
  taille?: number;
}) {
  // On retient l'image en échec (pas un simple booléen) : changer de guide retente la nouvelle image
  const [enEchec, setEnEchec] = useState<string | null>(null);
  const portrait = PORTRAITS[guide];
  if (!portrait || enEchec === portrait.src) return <Secours guide={guide} className={className} />;

  return (
    <span
      aria-hidden="true"
      className={`block flex-none overflow-hidden rounded-full ${portrait.fond} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- export statique, images non optimisées */}
      <img
        src={portrait.src}
        srcSet={srcsetOptimise(portrait.src) ?? undefined}
        sizes={`${taille}px`}
        alt=""
        width={256}
        height={256}
        loading="lazy"
        decoding="async"
        onError={() => setEnEchec(portrait.src)}
        className={`block size-full origin-bottom object-cover ${portrait.cadrage} motion-safe:animate-[mariem-respirer_4.5s_ease-in-out_infinite]`}
      />
    </span>
  );
}
