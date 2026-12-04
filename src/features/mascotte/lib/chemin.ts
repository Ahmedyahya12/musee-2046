import { INTERFACE as T } from "./textes";

/** Où se trouve la prochaine étape par rapport au visiteur (flèche ← / → ET texte) */
export type Sens = "avant" | "arriere" | "ici";

/**
 * Défi mascotte, « Me montrer le chemin » : la prochaine étape de la mission, calculée par le musée
 * (jeu/GuideCoin) : prochain stand non visité de la salle choisie, sinon la Porte de 2026, sinon le
 * prochain souvenir gris, sinon le livre d'or.
 */
export type Chemin =
  | { type: "oeuvre" | "porte" | "souvenir"; annee: number; sens: Sens; aller: () => void }
  | { type: "livre"; href: string };

const OU: Record<Sens, string> = { avant: T.devant, arriere: T.derriere, ici: T.ici };

/** « Prochaine œuvre : 2041, devant vous » */
export function texteChemin(c: Chemin): string {
  if (c.type === "livre") return T.cheminLivre;
  const modele = { oeuvre: T.cheminOeuvre, porte: T.cheminPorte, souvenir: T.cheminSouvenir }[c.type];
  return modele.replace("{annee}", String(c.annee)).replace("{ou}", OU[c.sens]);
}
