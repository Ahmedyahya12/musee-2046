"use client";

import { Suspense, useEffect, useState } from "react";
import { guidePourVisite, useGuideChoisi } from "@/lib/guides";
import { ETAPES_GUIDE } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import { LecteurUrl } from "./components/LecteurUrl";
import { VitreMariem } from "./components/VitreMariem";
import { suivreFocusVisite } from "./lib/focus";

const DUREE_MESSAGE_FIN = 3000;

/**
 * US-3.5 : la visite avec Mariem. Démarre avec ?guide=1 (ou le bouton « Visite avec Mariem »,
 * qui pointe vers cette URL). Communique uniquement par le store :
 * etapeGuide (sliceGuide), viser / viserAnnee (caméra).
 */
export function Visite() {
  const index = useMusee((s) => s.etapeGuide);
  const etapeSuivante = useMusee((s) => s.etapeSuivante);
  const etapePrecedente = useMusee((s) => s.etapePrecedente);
  const quitterGuide = useMusee((s) => s.quitterGuide);
  const lancement = useMusee((s) => s.lancementGuide);
  // C4 (Sprint 6) : le guide choisi mène la visite (Mariem si aucun choix)
  const guide = guidePourVisite(useGuideChoisi());
  const enVisite = index !== null;
  const total = ETAPES_GUIDE.length;
  const etape = index === null ? null : (ETAPES_GUIDE[index] ?? null);

  // La caméra va vers l'œuvre de l'étape, sinon vers son année.
  // B6 (Sprint 5) : `lancement` relance cet effet quand on redémarre la visite alors qu'elle était
  // déjà à l'étape 1 (même `etape` → l'effet ne se relançait pas, la caméra restait en 2045).
  useEffect(() => {
    if (!etape) return;
    const { viser, viserAnnee } = useMusee.getState();
    if (etape.oeuvreId) viser(etape.oeuvreId);
    else if (etape.annee !== undefined) viserAnnee(etape.annee);
  }, [etape, lancement]);

  // Focus : sur la vitre au démarrage, rendu à l'élément d'origine à la sortie
  useEffect(() => suivreFocusVisite(), []);

  // Échap quitte la visite. Phase de capture : passe avant le clavier de la galerie (qui ignore
  // ensuite l'événement, déjà traité).
  useEffect(() => {
    if (!enVisite) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Une fenêtre (menu, histoire) est ouverte : c'est elle qu'Échap ferme, pas la visite
      if (document.querySelector("[role='dialog']")) return;
      e.preventDefault();
      quitterGuide();
    };
    window.addEventListener("keydown", surTouche, true);
    return () => window.removeEventListener("keydown", surTouche, true);
  }, [enVisite, quitterGuide]);

  // R3 (Sprint 7) : fin de visite (dernière étape, « Terminer », Échap…) → la bulle se ferme, la
  // caméra reste à l'année actuelle, et un message bref « Visite terminée » est annoncé.
  const [fin, setFin] = useState(false);
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const desabonner = useMusee.subscribe((etat, avant) => {
      if (avant.etapeGuide === null || etat.etapeGuide !== null) return;
      setFin(true);
      clearTimeout(minuteur);
      minuteur = setTimeout(() => setFin(false), DUREE_MESSAGE_FIN);
    });
    return () => {
      desabonner();
      clearTimeout(minuteur);
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <LecteurUrl />
      </Suspense>
      {/* Zone d'annonce toujours présente (vide sinon) : l'annonce est fiable */}
      <div role="status" aria-atomic="true" className="flex justify-center">
        {fin && !enVisite ? (
          <p className="bg-encre text-sable-clair rounded-vitre shadow-vitre-md px-4 py-2 text-base font-medium">
            Visite terminée : à vous de jouer !
          </p>
        ) : null}
      </div>
      {etape && index !== null ? (
        <VitreMariem
          guide={guide}
          etape={etape}
          index={index}
          total={total}
          onPrecedent={etapePrecedente}
          onSuivant={() => (index >= total - 1 ? quitterGuide() : etapeSuivante(total))}
          onQuitter={quitterGuide}
        />
      ) : null}
    </>
  );
}
