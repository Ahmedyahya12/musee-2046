import { SALLES } from "@/lib/oeuvres";
import type { Oeuvre } from "@/lib/types";
import { TEXTES } from "./textes";

/** Termine une phrase par un point si elle n'a pas déjà sa ponctuation finale */
const phrase = (texte: string) => {
  const t = texte.trim();
  return /[.!?…»]$/u.test(t) ? t : `${t}.`;
};

/**
 * V2 (phase 3) : texte de l'audioguide pour une œuvre : titre, année, salle, « imaginée » pour le
 * futur, accroche, puis l'audiodescription de l'image (« Sur l'image : » + texte alternatif).
 */
export function texteAudioguide(o: Oeuvre): string {
  return [
    phrase(o.titre),
    `${o.annee}.`,
    `${TEXTES.salle} ${SALLES[o.salle].nom}.`,
    o.futur ? TEXTES.imaginee : "",
    phrase(o.court),
    o.imageAlt ? `${TEXTES.surImage} ${phrase(o.imageAlt)}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
