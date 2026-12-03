import type { ComponentType } from "react";
import type { Forme } from "@/lib/types";
import { Anneaux } from "./Anneaux";
import { Arbre } from "./Arbre";
import { Capsule } from "./Capsule";
import { Croix } from "./Croix";
import { Defaut } from "./Defaut";
import { Goutte } from "./Goutte";
import { Helice } from "./Helice";
import { Miroir } from "./Miroir";
import { Onde } from "./Onde";
import { Tablette } from "./Tablette";
import type { ProprietesForme } from "./types";

export type { ProprietesForme } from "./types";

/**
 * Registre des formes 3D des œuvres (US-2.3).
 * Ajouter une forme = créer `formes/NomForme.tsx` puis l'enregistrer ici,
 * sous la clé correspondant au champ `forme` de oeuvres.json.
 * Une forme est posée sur le plateau du socle (y = 0) et mesure environ 1,4 de haut.
 */
export const FORMES: Partial<Record<Forme, ComponentType<ProprietesForme>>> = {
  tablette: Tablette,
  arbre: Arbre,
  helice: Helice,
  anneaux: Anneaux,
  capsule: Capsule,
  miroir: Miroir,
  goutte: Goutte,
  onde: Onde,
  croix: Croix,
};

/** Forme d'une œuvre, ou la forme par défaut si elle est inconnue. */
export function formePour(forme: string): ComponentType<ProprietesForme> {
  return FORMES[forme as Forme] ?? Defaut;
}
