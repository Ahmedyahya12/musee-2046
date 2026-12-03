"use client";

import { useState } from "react";
import { srcsetOptimise } from "@/lib/images";

type Props = {
  src?: string;
  /** Ce qu'on voit, en français (vide si l'image est purement décorative) */
  alt?: string;
  /** Côté du cadre carré, en pixels (attributs width / height : pas de saut de mise en page) */
  taille: number;
  /** false pour une image visible immédiatement (Dialog) */
  differe?: boolean;
  /** Image principale de la page : chargée en priorité (fetchpriority="high") */
  priorite?: boolean;
  /** Largeur affichée (attribut sizes) ; par défaut : pleine largeur sur mobile, `taille` px au-delà */
  sizes?: string;
  className?: string;
};

/**
 * I3 (Sprint 5) : image d'une œuvre dans un cadre carré (object-fit: cover).
 * Si l'image ne se charge pas, le cadre disparaît proprement (aucune icône d'image cassée).
 * <img> plutôt que next/image : le site est exporté en statique, images non optimisées (next.config.ts).
 * Perf : versions WebP 480 / 960 px (srcset exact, `npm run images`) ; l'original reste en repli.
 */
export function ImageOeuvre({
  src,
  alt = "",
  taille,
  differe = true,
  priorite = false,
  sizes,
  className = "",
}: Props) {
  // On retient l'adresse en échec : une autre image (autre œuvre) est retentée automatiquement
  const [echec, setEchec] = useState<string | null>(null);
  if (!src || echec === src) return null;
  const srcSet = srcsetOptimise(src) ?? undefined;

  return (
    <div className={`rounded-vitre bg-dune/40 aspect-square flex-none overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- export statique, voir commentaire ci-dessus */}
      <img
        src={src}
        srcSet={srcSet}
        sizes={srcSet ? (sizes ?? `(max-width: 640px) 92vw, ${taille}px`) : undefined}
        alt={alt}
        width={taille}
        height={taille}
        loading={differe && !priorite ? "lazy" : "eager"}
        fetchPriority={priorite ? "high" : undefined}
        decoding="async"
        onError={() => setEchec(src)}
        className="block size-full object-cover"
      />
    </div>
  );
}
