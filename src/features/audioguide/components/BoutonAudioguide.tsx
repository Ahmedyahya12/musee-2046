"use client";

import { useEffect, useSyncExternalStore } from "react";
import { preparerVoix, voixDisponible } from "@/lib/voix";
import {
  activerAudioguide,
  couperAudioguide,
  mettreEnPause,
  reprendreAudioguide,
  suivreLeMusee,
  useAudioguide,
} from "../lib/audioguide";
import { TEXTES } from "../lib/textes";

const rien = () => () => {};

/** Même habillage que le lien « Mode simple » (pas une vitre : 4 vitres maximum) ; 44 px de haut */
const classeBouton =
  "bg-sable-clair/90 text-encre border-encre/30 rounded-bouton pointer-events-auto inline-flex min-h-11 items-center gap-2 border px-3 text-sm font-medium";

/** Casque d'écoute (décoratif) */
function IconeCasque() {
  return (
    <svg
      width={20}
      height={20}
      className="block flex-none"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <path d="M4 15h3v6H5a1 1 0 0 1-1-1zM20 15h-3v6h2a1 1 0 0 0 1-1z" />
    </svg>
  );
}

/**
 * V2 (phase 3) : « Activer l'audioguide » / « Couper l'audioguide » (aria-pressed), puis
 * « Pause » / « Reprendre » à côté quand il est actif. N'apparaît pas sans synthèse vocale.
 * Aucune zone aria-live : rien n'interrompt un lecteur d'écran tant que le visiteur n'a pas cliqué.
 * Une fois actif, l'œuvre active (stand où l'on s'arrête, cartel ouvert) est lue après 600 ms de
 * stabilité. Quitter la page (démontage) coupe l'audioguide ; l'onglet caché le met en pause.
 */
export function BoutonAudioguide() {
  const disponible = useSyncExternalStore(rien, voixDisponible, () => false);
  const { actif, enPause } = useAudioguide();

  // Suit l'œuvre active, la visite de Mariem et l'onglet caché ; quitter la page coupe l'audioguide
  useEffect(() => {
    preparerVoix();
    return suivreLeMusee();
  }, []);

  if (!disponible) return null;

  return (
    // Tablette : les deux boutons empilés à droite (côte à côte, ils toucheraient le panneau Mission)
    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end lg:flex-row lg:justify-end">
      <button
        type="button"
        aria-pressed={actif}
        onClick={actif ? couperAudioguide : activerAudioguide}
        className={`${classeBouton} aria-pressed:bg-encre aria-pressed:text-sable-clair aria-pressed:border-encre`}
      >
        <IconeCasque />
        {actif ? TEXTES.couper : TEXTES.activer}
      </button>
      {actif ? (
        <button
          type="button"
          aria-label={enPause ? TEXTES.nomReprendre : TEXTES.nomPause}
          onClick={enPause ? reprendreAudioguide : mettreEnPause}
          className={classeBouton}
        >
          {enPause ? TEXTES.reprendre : TEXTES.pause}
        </button>
      ) : null}
    </div>
  );
}
