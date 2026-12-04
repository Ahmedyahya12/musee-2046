// Défi « Faire revenir une mascotte d'antan » : le guide choisi (sinon Nour) devient un compagnon
// d'interface. CSS global de la feature (classes mascotte-*) : PAS de CSS module, voir CLAUDE.md
import "./mascotte.css";

export { Mascotte } from "./components/Mascotte";
export type { Chemin } from "./lib/chemin";
/** Livre d'or : la mascotte explique une erreur (texte vide ou trop court, mot refusé, hors ligne) */
export { effacerErreurMascotte, signaler as signalerMascotte } from "./lib/parole";
