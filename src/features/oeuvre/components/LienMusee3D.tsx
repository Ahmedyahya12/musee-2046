"use client";

import { LienBouton } from "@/components/ui";
import { ROUTES } from "@/lib/constantes";
import { useMusee } from "@/store";

/**
 * Sprint 9 : « Voir dans le musée 3D » (lien secondaire). Le musée s'ouvre à l'année de l'œuvre :
 * même mécanisme que « Changer de guide » (anneeRetour, lu par la galerie à l'arrivée).
 */
export function LienMusee3D({ annee, titre }: { annee: number; titre: string }) {
  const garderAnneeRetour = useMusee((s) => s.garderAnneeRetour);
  return (
    <LienBouton href={ROUTES.musee} variante="secondaire" onClick={() => garderAnneeRetour(annee)}>
      Voir dans le musée 3D, en {annee}
      <span className="sr-only"> : {titre}</span>
    </LienBouton>
  );
}
