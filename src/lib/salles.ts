import type { Salle } from "./types";

/**
 * Les salles (6 depuis la V2) : nom, classe Tailwind de la couleur (tokens) et icône.
 * `icone` : tracé SVG (viewBox 24 × 24, trait de 2, bouts arrondis), dessiné en 2D par IconeSalle
 * et en 3D sur les enseignes des stands (Path2D) : une seule source pour les deux.
 */
export const SALLES: Record<Salle, { nom: string; classeFond: string; icone: string }> = {
  numerique: {
    nom: "IA & Numérique",
    classeFond: "bg-salle-numerique",
    icone: "M7 7h10v10H7z M10 10h4v4h-4z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4",
  },
  sante: {
    nom: "Santé",
    classeFond: "bg-salle-sante",
    icone: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z M12 9v5 M9.5 11.5h5",
  },
  environnement: {
    nom: "Environnement",
    classeFond: "bg-salle-environnement",
    icone: "M5 19C5 11 10 5 20 5c0 10-6 15-14 15 M5 19l8-8",
  },
  espace: {
    nom: "Espace",
    classeFond: "bg-salle-espace",
    icone: "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z M3.5 16C2.5 14.3 6.5 11.1 12 9s10.2-2.3 9.5-0.3",
  },
  education: {
    nom: "Éducation & Société",
    classeFond: "bg-salle-education",
    icone: "M3 5.5c3-1 6-1 9 1v13c-3-2-6-2-9-1z M21 5.5c-3-1-6-1-9 1v13c3-2 6-2 9-1z",
  },
  // V2 (phase 2) : boussole (cercle + aiguille en losange), même trait que les autres icônes
  aventures: {
    nom: "Aventures humaines",
    classeFond: "bg-salle-aventures",
    icone: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  },
};
