"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { IconeSon } from "@/components/ui";
import { TEXTES_LECTEUR as T, type LecteurVisite as Lecteur } from "../lib/lecteur";

/** Mesures en px (et non en rem) : la barre ne grandit pas avec A+ (voir plus bas) */
const classeCommande =
  "simple-bouton rounded-bouton border-encre min-h-[44px] min-w-[44px] border-[1.5px] bg-white px-[12px] font-medium aria-disabled:opacity-40";
/* aria-disabled (et non disabled) : le bouton garde le focus quand on arrive à la première ou à la dernière œuvre */

/**
 * V2 (phase 3B) : « Écouter toute la visite » (bouton principal de la page), puis, pendant la lecture,
 * les commandes collées en bas de l'écran : Pause / Reprendre, Précédent, Suivant, Arrêter.
 * La hauteur de la barre est réservée en bas de la page (--hauteur-lecteur) et dans le défilement du
 * focus (scroll-padding) : elle ne cache jamais la dernière carte ni un élément qui reçoit le focus.
 * À l'arrêt, la barre disparaît et le bouton revient à sa place.
 */
export function LecteurVisite({ lecteur }: { lecteur: Lecteur }) {
  const { actif, enPause, enCours, rang, total } = lecteur;
  const position = T.position.replace("{n}", String(rang + 1)).replace("{total}", String(total));
  // Annoncée quand l'œuvre change (pas à la pause) ; vide à l'arrêt
  const annonce = enCours
    ? T.annonce
        .replace("{titre}", enCours.titre)
        .replace("{n}", String(rang + 1))
        .replace("{total}", String(total))
    : "";
  // Région aria-live toujours présente (une région créée avec son texte n'est souvent pas annoncée)
  const regionAnnonce = (
    <p aria-live="polite" className="sr-only">
      {annonce}
    </p>
  );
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
      <>
        {regionAnnonce}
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
      </>
    );
  }

  return (
    <>
      {regionAnnonce}
      {/* Fond opaque : le texte des cartes ne doit pas transparaître sous les commandes. Police plafonnée
          à 18 px (A+ agrandit la page, pas cette barre, qui resterait sinon sur un tiers de l'écran) ;
          le zoom du navigateur, lui, l'agrandit. Mobile : 2 lignes (position + Pause, puis 3 boutons). */}
      <div
        ref={barre}
        role="group"
        aria-label={T.nomLecteur}
        className="border-ligne bg-sable-clair shadow-vitre-md fixed inset-x-0 bottom-0 z-40 border-t pb-[max(8px,env(safe-area-inset-bottom))] text-[clamp(16px,1rem,18px)]"
      >
        <div className="mx-auto flex max-w-[1040px] flex-col gap-[8px] px-4 pt-[8px] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2 sm:mr-auto sm:gap-4">
            <p className="font-chiffre mr-auto font-bold">{position}</p>
            <button
              ref={boutonPause}
              type="button"
              onClick={lecteur.basculerPause}
              className={`${classeCommande} min-w-[112px]`}
            >
              {enPause ? T.reprendre : T.pause}
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => rang > 0 && lecteur.precedente()}
              aria-disabled={rang <= 0}
              aria-label={T.nomPrecedent}
              className={`${classeCommande} flex-auto sm:flex-none`}
            >
              {T.precedent}
            </button>
            <button
              type="button"
              onClick={() => rang < total - 1 && lecteur.suivante()}
              aria-disabled={rang >= total - 1}
              aria-label={T.nomSuivant}
              className={`${classeCommande} flex-auto sm:flex-none`}
            >
              {T.suivant}
            </button>
            <button
              type="button"
              onClick={lecteur.arreterVisite}
              aria-label={T.nomArreter}
              className={`${classeCommande} flex-auto sm:flex-none`}
            >
              {T.arreter}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
