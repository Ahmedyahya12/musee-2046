"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ComponentProps } from "react";
import { ROUTES } from "@/lib/constantes";
import { lireDrapeauSession, poserDrapeauSession, useValeurSauvegardee } from "@/lib/hydratation";
import { Galerie } from "./Galerie";

const CLE_REDIRECTION = "khaima-redirection-guide";

/**
 * Sprint 10 (lot 1) : garde douce de /musee.
 * - Pendant l'hydratation : écran neutre au fond sable (jamais de flash blanc ou noir).
 * - Aucun guide choisi : redirection vers /guide (« Visite libre » compte comme un choix).
 *   Une seule fois par session : si le stockage est bloqué, on n'enferme jamais le visiteur.
 */
export function GardeMusee(props: ComponentProps<typeof Galerie>) {
  const router = useRouter();
  const guide = useValeurSauvegardee((s) => s.guide);
  const aChoisir = guide === null && !lireDrapeauSession(CLE_REDIRECTION);

  useEffect(() => {
    if (!aChoisir) return;
    poserDrapeauSession(CLE_REDIRECTION);
    router.replace(ROUTES.choixGuide);
  }, [aChoisir, router]);

  if (guide === undefined || aChoisir) {
    return (
      <main id="contenu" aria-busy="true" className="bg-sable grid h-svh w-full place-items-center p-4">
        <p className="font-titre text-encre text-center text-3xl font-semibold">Khaïma 2046 — le musée</p>
      </main>
    );
  }
  return <Galerie {...props} />;
}
