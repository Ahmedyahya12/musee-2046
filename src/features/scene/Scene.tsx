"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { quandInactif } from "@/lib/inactif";
import { DesertBackdrop } from "@/components/decor/DesertBackdrop";
import { Chargement } from "./components/Chargement";
import { SansWebGL } from "./components/SansWebGL";
import { useWebGL } from "./lib/webgl";

// ssr: false n'est permis que dans un composant client (voir la doc Next « lazy-loading »).
// Three.js n'est donc téléchargé que sur /musee, après le premier rendu, et seulement si WebGL existe.
const Desert3D = dynamic(() => import("./Desert3D"), { ssr: false, loading: () => null });

/**
 * La scène du musée : décor SVG immédiat, remplacé par le désert 3D dès qu'il est prêt.
 * Ne contient aucune interface : le HUD vit dans features/galerie (communication par le store).
 */
export function Scene() {
  const webgl = useWebGL();
  const [pret, setPret] = useState(false);
  // Perf : three.js n'est téléchargé et lancé qu'après le premier affichage (écran sable + interface),
  // quand le navigateur est libre (requestIdleCallback, repli setTimeout sur Safari)
  const [charger, setCharger] = useState(false);
  useEffect(() => quandInactif(() => setCharger(true)), []);

  return (
    <>
      {/* isolate : la bulle de Mariem (drei Html, U5) reste sous l'interface.
          Pas d'aria-hidden ici : le conteneur de défilement de la scène peut recevoir le focus
          (Chrome bloque aria-hidden sur un élément qui contient le focus). Le décor SVG est
          lui-même aria-hidden. */}
      <div className="absolute inset-0 isolate">
        <DesertBackdrop />
        {webgl && charger ? (
          <div className="absolute inset-0">
            <Desert3D onPret={() => setPret(true)} />
          </div>
        ) : null}
      </div>
      {webgl === false ? <SansWebGL /> : <Chargement visible={!pret} />}
    </>
  );
}
