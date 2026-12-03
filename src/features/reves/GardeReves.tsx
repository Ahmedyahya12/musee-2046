"use client";

import { useState, type ReactNode } from "react";
import { DesertVivant } from "@/components/decor/DesertVivant";
import { LienBouton, Vitre } from "@/components/ui";
import { ANNEE_DEBUT, ANNEE_FIN, ROUTES } from "@/lib/constantes";
import { lireDrapeauSession, poserDrapeauSession, useValeurSauvegardee } from "@/lib/hydratation";
import { FUTUR } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import { MurDesReves } from "./MurDesReves";

const CLE_QUAND_MEME = "khaima-livre-quand-meme";

/**
 * Sprint 10 (lot 1) : garde douce du livre d'or.
 * Accès direct si le visiteur a atteint 2046 OU sauvé tous les souvenirs du futur ; sinon un écran
 * « Vous n'avez pas encore traversé le temps » (jamais de blocage : « Voir le livre quand même »).
 * Pendant l'hydratation : écran neutre au fond sable.
 */
export function GardeReves({ registre }: { registre?: ReactNode }) {
  const anneeMax = useValeurSauvegardee((s) => s.anneeMax);
  const sauves = useValeurSauvegardee((s) => FUTUR.filter((o) => s.souvenirsSauves.includes(o.id)).length);
  const [quandMeme, setQuandMeme] = useState(false);

  if (anneeMax === undefined || sauves === undefined) {
    return <main id="contenu" aria-busy="true" className="bg-sable min-h-svh w-full" />;
  }

  const traverse = anneeMax >= ANNEE_FIN || (FUTUR.length > 0 && sauves === FUTUR.length);
  // Data Detective : le lien direct du jury (/reves/#registre) ouvre le livre sans passer par la garde
  const lienRegistre = window.location.hash === "#registre";
  if (traverse || quandMeme || lienRegistre || lireDrapeauSession(CLE_QUAND_MEME)) {
    return <MurDesReves registre={registre} />;
  }

  const voirQuandMeme = () => {
    poserDrapeauSession(CLE_QUAND_MEME);
    setQuandMeme(true);
  };

  return (
    <main
      id="contenu"
      className="bg-sable text-encre relative grid min-h-svh place-items-center overflow-hidden p-4"
    >
      <DesertVivant />
      <Vitre
        as="section"
        aria-labelledby="titre-garde"
        className="relative flex w-full max-w-[560px] flex-col gap-4 p-6 sm:p-10"
      >
        <p className="font-chiffre text-encre-douce text-sm font-bold">
          Année atteinte : {anneeMax} · {sauves}/{FUTUR.length} souvenirs sauvés
        </p>
        <h1 id="titre-garde" className="font-titre text-3xl leading-tight font-semibold sm:text-4xl">
          Vous n&apos;avez pas encore traversé le temps
        </h1>
        <p className="text-lg leading-relaxed">
          Le livre d&apos;or de {ANNEE_FIN} vous attend au bout du chemin. Continuez la visite jusqu&apos;en{" "}
          {ANNEE_FIN}, ou sauvez tous les souvenirs du futur.
        </p>
        <LienBouton
          href={ROUTES.musee}
          taille="lg"
          onClick={() => {
            // Retour au musée à l'année déjà atteinte (même mécanisme que « Changer de guide »)
            if (anneeMax > ANNEE_DEBUT) useMusee.getState().garderAnneeRetour(anneeMax);
          }}
        >
          Continuer la visite
        </LienBouton>
        <button
          type="button"
          onClick={voirQuandMeme}
          className="mx-auto inline-flex min-h-11 items-center px-3 text-base underline underline-offset-4"
        >
          Voir le livre quand même
        </button>
      </Vitre>
    </main>
  );
}
