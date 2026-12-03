"use client";

import { useSyncExternalStore } from "react";
import { demarrerVent } from "@/lib/audio/ambiance";
import { useMusee } from "@/store";
import { Bouton } from "./Bouton";
import { IconeSon, IconeSonCoupe } from "./icones";

/**
 * A4 (Sprint 6) : interrupteur du son d'ambiance (slicePreferences.son, sauvegardé).
 * Texte FIXE « Son d'ambiance » + aria-pressed (enfoncé = son actif) ; icône barrée quand il est coupé.
 * Le vent démarre dans le clic lui-même : c'est ce geste qui autorise le son dans le navigateur.
 */
export function BoutonSon({
  className = "",
  variante = "secondaire",
}: {
  className?: string;
  /** « secondaire-nuit » sur fond sombre (mur des rêves) */
  variante?: "secondaire" | "secondaire-nuit";
}) {
  // Pré-rendu : valeur par défaut (actif) ; la sauvegarde s'applique ensuite côté client
  const son = useSyncExternalStore(
    useMusee.subscribe,
    () => useMusee.getState().son,
    () => true,
  );

  const basculer = () => {
    if (!son) demarrerVent();
    useMusee.getState().basculerSon();
  };

  return (
    <Bouton variante={variante} className={`px-4 ${className}`} aria-pressed={son} onClick={basculer}>
      {son ? <IconeSon /> : <IconeSonCoupe />}
      Son d&apos;ambiance
    </Bouton>
  );
}
