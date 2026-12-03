import { Animation } from "./Animation";

/**
 * W8 (finalisation) : Mariem incarnée. Illustration SVG originale, style flat :
 * jeune femme mauritanienne en melhfa (porte et or). Respiration et clignement en CSS,
 * immobile si le visiteur demande moins d'animations (motion-safe). Toujours décorative :
 * son nom est écrit à côté partout où elle apparaît.
 */
function MariemSvg() {
  return (
    <svg viewBox="0 0 64 64" className="block size-full" aria-hidden="true" focusable="false">
      <rect width="64" height="64" className="fill-lumiere" />
      <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-[mariem-respirer_4s_ease-in-out_infinite]">
        {/* Melhfa : épaules */}
        <path d="M6 64 C8 47 19 41 32 41 C45 41 56 47 58 64 Z" className="fill-porte" />
        <path d="M16 49 C25 55 39 55 48 49" fill="none" strokeWidth="2.5" className="stroke-or" />
        {/* Melhfa : voile autour du visage */}
        <path
          d="M16 35 C14 18 22 8 32 8 C42 8 50 18 48 35 C47 43 40 47 32 47 C24 47 17 43 16 35 Z"
          className="fill-porte"
        />
        {/* Visage */}
        <ellipse cx="32" cy="31" rx="10" ry="12" className="fill-peau" />
        {/* Cheveux sous le voile */}
        <path d="M22 26 C23.5 19 40.5 19 42 26 C38 22.5 26 22.5 22 26 Z" className="fill-encre" />
        {/* Bord doré du voile */}
        <path d="M19.5 25 C22.5 14.5 41.5 14.5 44.5 25" fill="none" strokeWidth="2.5" className="stroke-or" />
        {/* Yeux (clignement) */}
        <g className="origin-center [transform-box:fill-box] motion-safe:animate-[mariem-cligner_5s_ease-in-out_infinite]">
          <ellipse cx="28" cy="31" rx="1.6" ry="2" className="fill-encre" />
          <ellipse cx="36" cy="31" rx="1.6" ry="2" className="fill-encre" />
        </g>
        {/* Sourire */}
        <path
          d="M28.5 37 C30.5 39 33.5 39 35.5 37"
          fill="none"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="stroke-encre"
        />
        {/* Pan de melhfa jeté sur l'épaule */}
        <path d="M16 35 C15 45 21 51 29 53 L23 64 L9 64 C11 52 13 43 16 35 Z" className="fill-porte" />
        <path d="M14 50 L26 55" fill="none" strokeWidth="2" className="stroke-or" />
      </g>
    </svg>
  );
}

/** Portrait rond de Mariem. Si public/lottie/mariem.lottie est déclaré (data/animations.json), il est animé. */
export function Mariem({ className = "size-11" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`block flex-none overflow-hidden rounded-full ${className}`}>
      <Animation nom="mariem" secours={<MariemSvg />} className="block size-full" />
    </span>
  );
}
