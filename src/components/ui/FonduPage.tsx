"use client";

import { m } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { AvecMouvement } from "./Mouvement";

/**
 * B4 (Sprint 6) : fondu court à l'arrivée sur une page (utilisé par les template.tsx des routes,
 * jamais par /simple). Seule l'opacité change : rien ne bouge, mouvement réduit respecté.
 * Premier chargement du site : AUCUN fondu (le HTML pré-rendu reste visible tout de suite,
 * sans attendre JavaScript). Le fondu ne joue que lors d'une navigation dans le site.
 */
let premierAffichage = true;
const estPremierAffichage = () => premierAffichage;
const marquerAffiche = () => {
  premierAffichage = false;
};

export function FonduPage({ children }: { children: ReactNode }) {
  // Lu au rendu : identique au serveur (toujours true, l'effet ne s'y exécute pas) et à l'hydratation
  const sansFondu = estPremierAffichage();
  useEffect(marquerAffiche, []);

  return (
    <AvecMouvement>
      <m.div
        initial={sansFondu ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {children}
      </m.div>
    </AvecMouvement>
  );
}
