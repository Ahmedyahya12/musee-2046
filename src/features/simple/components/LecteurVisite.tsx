"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { IconeSon } from "@/components/ui";
import { TEXTES_LECTEUR as T, type LecteurVisite as Lecteur } from "../lib/lecteur";

const classeCommande =
  "simple-bouton rounded-bouton border-encre min-h-11 min-w-11 border-[1.5px] bg-white px-3 font-medium aria-disabled:opacity-40";
/* aria-disabled (et non disabled) : le bouton garde le focus quand on arrive à la première ou à la dernière œuvre */

/**
 * V2 (phase 3B) : « Écouter toute la visite » (bouton principal de la page), puis, pendant la lecture,
 * les commandes collées en bas de l'écran : Pause / Reprendre, Précédent, Suivant, Arrêter.
 * La hauteur de la barre est réservée en bas de la page (--hauteur-lecteur) et dans le défilement du
 * focus (scroll-padding) : elle ne cache jamais la dernière carte ni un élément qui reçoit le focus.
 * À l'arrêt, la barre disparaît et le bouton revient à sa place.
 */
export function LecteurVisite({ lecteur }: { lecteur: Lecteur }) {
  const { actif, enPause, rang, total } = lecteur;
  const barre = useRef<HTMLDivElement>(null);
  const boutonEcouter = useRef<HTMLButtonElement>(null);
  const boutonPause = useRef<HTMLButtonElement>(null);
  const etaitActif = useRef(actif);

  // Le focus suit : sur « Pause » au lancement ; sur « Écouter toute la visite » si la barre disparaît
  // alors qu'elle avait le focus (Arrêter, fin de la visite). Un autre élément focalisé n'est pas touché.
  useEffect(() => {
    if (etaitActif.current === actif) return;
    etaitActif.current = actif;
    const perdu = document.activeElement === null || document.activeElement === document.body;
    if (!perdu) return;
    (actif ? boutonPause : boutonEcouter).current?.focus();
  }, [actif]);

  // Réserve la hauteur de la barre en bas de la page
  useLayoutEffect(() => {
    const el = barre.current;
    const racine = document.documentElement;
    if (!el) return;
    const mesurer = () => {
      const h = `${Math.ceil(el.getBoundingClientRect().height)}px`;
      racine.style.setProperty("--hauteur-lecteur", h);
      racine.style.scrollPaddingBottom = h;
    };
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(el);
    return () => {
      observateur.disconnect();
      racine.style.removeProperty("--hauteur-lecteur");
      racine.style.scrollPaddingBottom = "";
    };
  }, [actif]);

  if (!actif) {
    return (
      <button
        ref={boutonEcouter}
        type="button"
        onClick={() => {
          // Le bouton disparaît : le focus passe sur « Pause » (effet ci-dessus)
          boutonEcouter.current?.blur();
          lecteur.lancer();
        }}
        className="simple-bouton rounded-bouton bg-encre flex h-12 items-center gap-2 px-4 font-medium text-white"
      >
        <IconeSon />
        {T.ecouter}
      </button>
    );
  }

  return (
    <div
      ref={barre}
      role="group"
      aria-label={T.nomLecteur}
      className="border-ligne bg-sable-clair/95 shadow-vitre-md fixed inset-x-0 bottom-0 z-40 border-t pb-[max(8px,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center gap-2 px-4 pt-2 sm:px-8">
        <p className="font-chiffre mr-auto pr-2 font-bold">
          {T.position.replace("{n}", String(rang + 1)).replace("{total}", String(total))}
        </p>
        <button ref={boutonPause} type="button" onClick={lecteur.basculerPause} className={classeCommande}>
          {enPause ? T.reprendre : T.pause}
        </button>
        <button
          type="button"
          onClick={() => rang > 0 && lecteur.precedente()}
          aria-disabled={rang <= 0}
          aria-label={T.nomPrecedent}
          className={classeCommande}
        >
          {T.precedent}
        </button>
        <button
          type="button"
          onClick={() => rang < total - 1 && lecteur.suivante()}
          aria-disabled={rang >= total - 1}
          aria-label={T.nomSuivant}
          className={classeCommande}
        >
          {T.suivant}
        </button>
        <button
          type="button"
          onClick={lecteur.arreterVisite}
          aria-label={T.nomArreter}
          className={classeCommande}
        >
          {T.arreter}
        </button>
      </div>
    </div>
  );
}
