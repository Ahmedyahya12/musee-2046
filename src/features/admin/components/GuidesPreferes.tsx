"use client";

import { m } from "motion/react";
import { PortraitGuide } from "@/components/ui";
import { guidePourMessages } from "@/lib/guides";
import { GUIDES_BUREAU } from "../lib/donnees";

/**
 * « Les guides préférés » : les 3 portraits réels, chacun avec une barre de sable qui se remplit
 * (transform scaleX seulement ; mouvement réduit : remplie d'emblée). Le pourcentage est écrit en clair.
 */
export function GuidesPreferes({ parts }: { parts: Record<(typeof GUIDES_BUREAU)[number], number> }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {GUIDES_BUREAU.map((id) => (
        <li key={id} className="flex items-center gap-3">
          <PortraitGuide guide={id} className="size-14 flex-none" taille={56} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="flex justify-between gap-2 font-medium">
              <span>{guidePourMessages(id).nom}</span>
              <span className="font-chiffre font-bold">{parts[id]} %</span>
            </p>
            <div aria-hidden="true" className="bg-dune/50 rounded-bouton h-3 overflow-hidden">
              <m.div
                className="bg-or h-full origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: parts[id] / 100 }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
