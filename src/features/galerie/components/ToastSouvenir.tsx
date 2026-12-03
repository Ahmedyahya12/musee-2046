"use client";

import { useEffect, useRef, useState } from "react";
import { Animation } from "@/components/ui";
import { declencherEclat } from "@/lib/eclats";
import { guidePourMessages } from "@/lib/guides";
import { FUTUR } from "@/lib/oeuvres";
import { useMusee } from "@/store";

const DUREE_AFFICHAGE = 4000;

/**
 * US-3.3 : « Souvenir sauvé ! » à chaque nouveau souvenir sauvé.
 * La zone role="status" reste montée (vide sinon) pour que l'annonce soit fiable.
 * Sprint 6 : message dans le ton du guide choisi (C4) et petit éclat depuis le message (A1).
 */
export function ToastSouvenir() {
  const [message, setMessage] = useState<string | null>(null);
  // W7 : chaque nouveau souvenir rejoue l'animation (une seule fois, pas en boucle)
  const [numero, setNumero] = useState(0);
  const bulle = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const desabonner = useMusee.subscribe((etat, avant) => {
      if (etat.souvenirsSauves.length <= avant.souvenirsSauves.length) return;
      const tous = FUTUR.every((o) => etat.souvenirsSauves.includes(o.id));
      // V2 (phase 1) : le DERNIER souvenir sauvé pendant la mission valide l'objectif « souvenirs » :
      // seul le message « Bravo ! … » s'affiche alors (l'éclat est gardé). Hors mission : inchangé.
      // V2 (phase 3) : en mission, CHAQUE souvenir est annoncé au même endroit que le Bravo
      // (« Souvenir sauvé (2/5). Il en reste 3. », features/jeu) : ici, seulement l'éclat.
      if (etat.missionCommencee) {
        clearTimeout(minuteur);
        setMessage(null);
        void declencherEclat("petit");
        return;
      }
      const guide = guidePourMessages(etat.guide);
      setMessage(tous ? guide.messages.tousSauves : guide.messages.souvenir);
      setNumero((n) => n + 1);
      // A1 : petit éclat depuis le message (souvenir sauvé, et quand tous sont sauvés), après son affichage
      requestAnimationFrame(() => void declencherEclat("petit", bulle.current));
      clearTimeout(minuteur);
      minuteur = setTimeout(() => setMessage(null), DUREE_AFFICHAGE);
    });
    return () => {
      desabonner();
      clearTimeout(minuteur);
    };
  }, []);

  return (
    <div role="status" aria-atomic="true" className="flex justify-center">
      {message ? (
        <p
          ref={bulle}
          className="bg-encre text-sable-clair rounded-vitre shadow-vitre-md flex items-center gap-2 px-4 py-2 text-center font-medium"
        >
          <Animation
            key={numero}
            nom="souvenir"
            boucle={false}
            className="block size-7 flex-none"
            secours={
              <svg viewBox="0 0 24 24" className="block size-full" focusable="false">
                <path
                  d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"
                  className="fill-lumiere"
                />
              </svg>
            }
          />
          {message}
        </p>
      ) : null}
    </div>
  );
}
