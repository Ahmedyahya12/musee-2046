"use client";

import { useLecture } from "@/lib/audio/useLecture";
import { Bouton } from "./Bouton";
import { IconeSon } from "./icones";

type Props = {
  /** Identifiant de la lecture (une œuvre, une étape…) */
  cle: string;
  texte: string;
  /** Complète le nom accessible : « Écouter le cartel », « Écouter Mariem »… */
  nom?: string;
  /** Texte visible (par défaut « Écouter ») */
  libelle?: string;
  /** Sprint 6 : voix d'un guide (débit, hauteur) */
  voix?: { rate: number; pitch: number };
  className?: string;
  /** Sprint 9 : « principal » quand c'est l'action principale de l'écran (page d'une œuvre) */
  variante?: "principal" | "secondaire";
};

/**
 * Bouton « Écouter » (Web Speech API, via useLecture). N'apparaît pas si le navigateur ne sait pas lire.
 * U6 (Sprint 5) : toujours icône + texte (jamais l'icône seule).
 * La lecture s'arrête quand le bouton est démonté : donner une `key` liée au contenu
 * (œuvre, étape) pour couper la lecture au changement.
 */
export function BoutonEcouter({
  cle,
  texte,
  nom,
  libelle = "Écouter",
  voix,
  className = "",
  variante = "secondaire",
}: Props) {
  const { disponible, enCours, lire } = useLecture();
  if (!disponible) return null;

  const enLecture = enCours === cle;
  const visible = enLecture ? "Arrêter" : libelle;
  // Le nom accessible commence par le texte visible (critère « label dans le nom »)
  const nomAccessible = enLecture ? `Arrêter la lecture de ${nom}` : `${libelle} ${nom}`;

  return (
    <Bouton
      variante={variante}
      className={`px-4 ${className}`}
      aria-label={nom ? nomAccessible : undefined}
      onClick={() => lire(cle, texte, voix)}
    >
      <IconeSon />
      {visible}
    </Bouton>
  );
}
