"use client";

import { useEffect } from "react";
import { Vitre } from "@/components/ui";
import { useMusee } from "@/store";
import { useObjectifs } from "../lib/objectifs";
import { estMobile, ID_ENTETE_MISSION, ID_LISTE_MISSION, replierMission } from "../lib/panneau";
import { Chevron } from "./Chevron";
import { ListeObjectifs } from "./ListeObjectifs";

/** Dépliée par défaut à partir de 1280 px, une seule fois par chargement : ensuite, plus rien ne la rouvre seule */
let depliageInitialFait = false;

/**
 * J1 : panneau « Mission » à gauche (place du cartel : 4 vitres maximum), REPLIABLE (▾).
 * V2 (phase 3) : sous « Mode simple » (top-40) et assez étroit pour ne jamais toucher l'avatar.
 * Score et temps sont dans la pastille du haut.
 * V2 (phase 1) : l'état déplié vit dans le store (Mission, cartel et Menu exclusifs).
 * - Ordinateur (≥ 640 px) : disposition inchangée, en-tête « Mission x/4 ▾ » toujours visible.
 * - Mobile (< 640 px) : repliée, rien en bas (la pastille « Mission x/4 ▾ » est en haut) ;
 *   dépliée, feuille depuis le bas, à la place de la frise. Échap la replie.
 */
export function HudMission() {
  const commencee = useMusee((s) => s.missionCommencee);
  const objectifs = useObjectifs();
  const ouvert = useMusee((s) => s.missionDepliee);

  useEffect(() => {
    if (depliageInitialFait) return;
    depliageInitialFait = true;
    // Replié par défaut sous 1280 px : il ne chevauche jamais le guide en coin ni la piste
    if (window.matchMedia("(min-width: 1280px)").matches && !useMusee.getState().oeuvreOuverte) {
      useMusee.getState().deplierMission(true);
    }
  }, []);

  // Feuille mobile ouverte : Échap la replie (phase de capture, avant le clavier de la galerie)
  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || !estMobile()) return;
      e.preventDefault();
      replierMission();
    };
    window.addEventListener("keydown", surTouche, true);
    return () => window.removeEventListener("keydown", surTouche, true);
  }, [ouvert]);

  if (!commencee) return null;
  const faits = objectifs.filter((o) => o.fait).length;
  const basculer = () => (ouvert ? replierMission() : useMusee.getState().deplierMission(true));

  return (
    <Vitre
      as="section"
      aria-label="Mission"
      className={`pointer-events-auto flex flex-col gap-2 px-4 py-2 max-sm:order-last max-sm:max-h-[45svh] max-sm:overflow-y-auto sm:absolute sm:top-40 sm:left-8 sm:max-h-[min(var(--panneau-hauteur,100svh),max(12rem,calc(100svh-28rem)))] sm:w-[19rem] sm:overflow-y-auto sm:p-4 lg:w-96 xl:w-[28rem] ${ouvert ? "" : "max-sm:hidden"}`}
    >
      <button
        id={ID_ENTETE_MISSION}
        type="button"
        aria-expanded={ouvert}
        aria-controls={ID_LISTE_MISSION}
        onClick={basculer}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
      >
        <span className="font-titre text-lg font-semibold">Mission</span>
        <span className="font-chiffre flex items-center gap-2 text-sm font-bold">
          {faits}/{objectifs.length}
          <Chevron ouvert={ouvert} />
        </span>
      </button>
      <div id={ID_LISTE_MISSION} hidden={!ouvert}>
        <ListeObjectifs compacte pastilles />
      </div>
    </Vitre>
  );
}
