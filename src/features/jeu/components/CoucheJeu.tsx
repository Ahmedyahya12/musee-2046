"use client";

import { CartePavillons } from "./CartePavillons";
import { EcranMission } from "./EcranMission";
import { SuiviObjectifs } from "./SuiviObjectifs";
import { SuiviPavillons } from "./SuiviPavillons";
import { VictoireMission } from "./VictoireMission";

/** Fenêtres du jeu sur /musee : mission, carte des pavillons (facultative), victoire. */
export function CoucheJeu() {
  return (
    <>
      <SuiviPavillons />
      <SuiviObjectifs />
      <EcranMission />
      <CartePavillons />
      <VictoireMission />
    </>
  );
}
