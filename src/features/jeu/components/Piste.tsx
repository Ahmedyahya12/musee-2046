"use client";

import { useMusee } from "@/store";
import { Avatar } from "./Avatar";
import { CommandesMarche } from "./CommandesMarche";
import { GuideCoin } from "./GuideCoin";

/**
 * J2 + J3 : la « piste », juste AU-DESSUS de la barre du bas (dans la mise en page, jamais derrière) :
 * guide en coin à gauche, avatar au centre, commandes à droite. Aucune vitre (4 vitres maximum).
 * Masquée pendant la visite guidée (la vitre du guide prend la place). V2 (phase 1) : reste
 * visible sur mobile quand le cartel est ouvert (il s'ouvre en feuille à la place de la frise).
 */
export function Piste() {
  const visite = useMusee((s) => s.etapeGuide !== null);
  const commencee = useMusee((s) => s.missionCommencee);
  if (visite || !commencee) return null;

  return (
    // Défi mascotte : sur mobile, la bulle du guide prend toute la largeur au-dessus de la piste
    // (ligne 1) ; portrait, avatar et commandes restent côte à côte (ligne 2). jeu-piste : observée
    // par la galerie (la place des panneaux suit la hauteur de la bulle).
    <div className="jeu-piste pointer-events-none grid grid-cols-[1fr_auto_1fr] items-end gap-2">
      <div className="justify-self-start max-sm:contents">
        <GuideCoin />
      </div>
      <div className="max-sm:row-start-2">
        <Avatar />
      </div>
      <div className="justify-self-end max-sm:row-start-2">
        <CommandesMarche />
      </div>
    </div>
  );
}
