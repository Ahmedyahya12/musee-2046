/**
 * Perf : file de petites tâches exécutées quand le navigateur est libre (requestIdleCallback),
 * avec un repli setTimeout (Safari). Une seule boucle pour tout le site : les tâches passent une
 * par une, jamais en un seul long bloc (pas de « long task » au montage).
 */
type Tache = () => void;
type Echeance = { timeRemaining: () => number; didTimeout: boolean };

const file: Tache[] = [];
let planifiee = false;

const quandLibre = (rappel: (e: Echeance) => void) => {
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(rappel, { timeout: 600 });
  } else {
    setTimeout(() => rappel({ timeRemaining: () => 8, didTimeout: false }), 32);
  }
};

function boucle(echeance: Echeance) {
  planifiee = false;
  // Au moins une tâche par passage ; d'autres tant qu'il reste du temps libre
  do {
    const tache = file.shift();
    tache?.();
  } while (file.length > 0 && echeance.timeRemaining() > 6);
  if (file.length > 0) planifier();
}

function planifier() {
  if (planifiee) return;
  planifiee = true;
  quandLibre(boucle);
}

/** Ajoute une tâche ; renvoie une fonction d'annulation (si elle n'a pas encore tourné) */
export function quandInactif(tache: Tache): () => void {
  file.push(tache);
  planifier();
  return () => {
    const i = file.indexOf(tache);
    if (i >= 0) file.splice(i, 1);
  };
}
