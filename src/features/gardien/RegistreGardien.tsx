"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import textes from "@/data/gardien.json";
import { lireDecisionsPartagees, partagerDecision } from "@/lib/gardienStockage";
import { supabaseConfigure } from "@/lib/supabase";
import { useRegistre } from "@/lib/useRegistre";
import { useMusee } from "@/store";

// Le panneau n'est téléchargé qu'à l'ouverture (page légère)
const Panneau = dynamic(() => import("./components/Panneau").then((m) => m.Panneau), {
  ssr: false,
  loading: () => null,
});

/** Lien direct du jury : /reves/#registre ouvre le registre */
export const ANCRE_REGISTRE = "registre";

/** Décisions partagées (Supabase) : lues une fois, et les décisions restées sur l'appareil repartent */
function useDecisionsPartagees() {
  useEffect(() => {
    if (!supabaseConfigure) return;
    let actif = true;
    void (async () => {
      const partagees = await lireDecisionsPartagees();
      if (!actif || !partagees) return;
      const etat = useMusee.getState();
      etat.fusionnerDecisions(partagees);
      for (const d of etat.decisionsGardien.filter((x) => !x.partagee)) {
        if (await partagerDecision(d)) useMusee.getState().marquerPartagee(d.id);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);
}

/**
 * Data Detective : le lien « Pourquoi N étoiles ? » sous le compteur du ciel, et le registre du
 * gardien (fenêtre latérale sur ordinateur, feuille du bas sur téléphone).
 * Rendu seulement après l'hydratation (le livre d'or est derrière sa garde) : lire l'ancre est sûr.
 */
export function RegistreGardien() {
  const { corriges } = useRegistre();
  const [ouvert, setOuvert] = useState(() => window.location.hash === `#${ANCRE_REGISTRE}`);
  useDecisionsPartagees();

  return (
    <RadixDialog.Root open={ouvert} onOpenChange={setOuvert}>
      <RadixDialog.Trigger
        id={ANCRE_REGISTRE}
        className="text-encre inline-flex min-h-11 items-center px-2 text-[15px] font-medium underline underline-offset-4"
      >
        {textes.lien
          .replace("{n}", String(corriges))
          .replace("{etoiles}", corriges > 1 ? "étoiles" : "étoile")}
      </RadixDialog.Trigger>
      {ouvert ? <Panneau /> : null}
    </RadixDialog.Root>
  );
}
