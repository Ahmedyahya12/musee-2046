"use client";

import { useEffect } from "react";
import { Vitre } from "@/components/ui";
import { useMusee } from "@/store";
import { useObjectifs } from "../lib/objectifs";
import { ListeObjectifs } from "./ListeObjectifs";

const ID_LISTE = "mission-objectifs";

/** Dépliée par défaut à partir de 1280 px, une seule fois par chargement : ensuite, plus rien ne la rouvre seule */
let depliageInitialFait = false;

/**
 * J1 : panneau « Mission » à gauche (place du cartel : 4 vitres maximum), REPLIABLE (▾).
 * Replié par défaut sur mobile. Score et temps sont dans la pastille du haut.
 */
export function HudMission() {
  const commencee = useMusee((s) => s.missionCommencee);
  const objectifs = useObjectifs();
  // V2 (phase 1) : l'état déplié vit dans le store (Mission, cartel et Menu exclusifs).
  // Il survit donc au démontage pendant le cartel : fermer le cartel ne rouvre pas la Mission.
  const ouvert = useMusee((s) => s.missionDepliee);
  const setOuvert = (o: boolean) => useMusee.getState().deplierMission(o);
  useEffect(() => {
    if (depliageInitialFait) return;
    depliageInitialFait = true;
    // Replié par défaut sous 1280 px : il ne chevauche jamais le guide en coin ni la piste
    if (window.matchMedia("(min-width: 1280px)").matches && !useMusee.getState().oeuvreOuverte) {
      useMusee.getState().deplierMission(true);
    }
  }, []);
  if (!commencee) return null;
  const faits = objectifs.filter((o) => o.fait).length;

  return (
    <Vitre
      as="section"
      aria-label="Mission"
      className="pointer-events-auto flex flex-col gap-2 px-4 py-2 sm:absolute sm:top-36 sm:left-8 sm:max-h-[calc(78svh-16rem)] sm:w-80 sm:overflow-y-auto sm:p-4"
    >
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={ID_LISTE}
        onClick={() => setOuvert(!ouvert)}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
      >
        <span className="font-titre text-lg font-semibold">Mission</span>
        <span className="font-chiffre flex items-center gap-2 text-sm font-bold">
          {faits}/{objectifs.length}
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={`block flex-none transition-transform motion-reduce:transition-none ${ouvert ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>
      <div id={ID_LISTE} hidden={!ouvert}>
        <ListeObjectifs compacte pastilles />
      </div>
    </Vitre>
  );
}
