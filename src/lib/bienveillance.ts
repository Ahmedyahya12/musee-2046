/**
 * Filtre de bienveillance du livre d'or (et des motifs du registre du gardien), côté navigateur.
 * Il donne un retour immédiat et poli au visiteur. Ce n'est PAS la sécurité : n'importe qui peut
 * appeler l'API directement. La vraie barrière est dans la base (supabase/securite.sql : mêmes règles,
 * limites d'envoi par appareil), et la modération reste humaine (bureau du conservateur, /admin).
 *
 * Ce qui est refusé :
 * - mots grossiers, insultes et injures racistes (français, anglais, arabe), même déguisés :
 *   accents, majuscules, chiffres à la place des lettres (m3rd3), lettres répétées (merdeee),
 *   lettres séparées (m.e.r.d.e), préfixe arabe « ال » ;
 * - liens, adresses e-mail et numéros de téléphone (publicité, arnaques, vie privée) ;
 * - caractère répété 6 fois ou plus, texte sans vrais mots.
 * Comparaison sur des mots entiers : pas de faux positifs dans « Sahel », « technique », « cône »…
 */

const MOTS = [
  // français
  "con",
  "conne",
  "connard",
  "connasse",
  "merde",
  "putain",
  "pute",
  "salope",
  "salaud",
  "encule",
  "enculer",
  "enculé",
  "batard",
  "bordel",
  "nique",
  "niquer",
  "ntm",
  "fdp",
  "tg",
  "foutre",
  "chier",
  "abruti",
  "debile",
  "pd",
  "pede",
  "tapette",
  "negre",
  "bougnoule",
  "youpin",
  "bicot",
  "raton",
  "nazi",
  // anglais
  "fuck",
  "fucking",
  "fucker",
  "motherfucker",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "cunt",
  "dick",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  // arabe (forme de base ; le préfixe « ال » est retiré avant comparaison)
  "كس",
  "زب",
  "نيك",
  "منيوك",
  "قحبة",
  "قحبه",
  "شرموط",
  "شرموطة",
  "شرموطه",
  "عاهرة",
  "عاهره",
  "خول",
  "متناك",
  "لوطي",
];

/** Caractères invisibles et de contrôle de sens d'écriture (texte qui se « retourne », usurpation) */
const INVISIBLES = /[​-‏‪-‮⁠-⁩﻿ـ]/g;
const MARQUES = /\p{M}/gu;
const LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

/** Retire les caractères invisibles et les espaces en trop (à appliquer avant d'enregistrer) */
export const nettoyerTexte = (texte: string) => texte.replace(INVISIBLES, "").replace(/\s+/g, " ").trim();

/** Minuscules, sans accents ni signes diacritiques (arabe compris), chiffres « leet » remplacés */
function normaliser(texte: string): string {
  const sansMarques = nettoyerTexte(texte).normalize("NFKD").replace(MARQUES, "").toLowerCase();
  return sansMarques.replace(/[0134579@$]/g, (c) => LEET[c] ?? c);
}

const LISTE = new Set(MOTS.map(normaliser));

/** Les formes à comparer pour un mot : tel quel, lettres répétées réduites, sans « ال » */
function formes(mot: string): string[] {
  const resultat = [mot, mot.replace(/(.)\1{2,}/gu, "$1"), mot.replace(/(.)\1{2,}/gu, "$1$1")];
  if (mot.startsWith("ال") && mot.length > 3) resultat.push(mot.slice(2));
  return resultat;
}

/** Longueur à partir de laquelle un mot interdit est aussi cherché à l'intérieur d'un mot composé */
const COURT = 3;

/**
 * Les mots du texte, plus les suites de lettres isolées recollées (m.e.r.d.e → merde).
 * Mot composé avec trait d'union : il est recollé (c-o-n → con), et ses parties de plus de 3 lettres
 * sont vérifiées (fils-de-pute) ; une partie très courte n'est pas une insulte à elle seule
 * (« con-cours », « con-voi » passent ; « sale con » reste refusé).
 */
function mots(texte: string): string[] {
  const morceaux = normaliser(texte)
    .split(/[^\p{L}\p{N}-]+/u)
    .filter((m) => m.replace(/-/g, ""));
  const resultat: string[] = [];
  const simples: string[] = [];
  for (const morceau of morceaux) {
    const parties = morceau.split("-").filter(Boolean);
    if (parties.length > 1) {
      resultat.push(parties.join(""));
      resultat.push(...parties.filter((p) => Array.from(p).length > COURT));
      simples.push(parties.join(""));
    } else {
      resultat.push(parties[0]);
      simples.push(parties[0]);
    }
  }
  let suite = "";
  for (const m of [...simples, ""]) {
    if (Array.from(m).length === 1) {
      suite += m;
      continue;
    }
    if (Array.from(suite).length >= 2) resultat.push(suite);
    suite = "";
  }
  return resultat;
}

/** true si le texte contient un mot grossier de la liste */
export function contientGrossierete(texte: string): boolean {
  return mots(texte).some((m) => formes(m).some((f) => LISTE.has(f)));
}

const LIEN =
  /(https?:\/\/|www\.|\b[\p{L}\p{N}-]+\.(com|net|org|fr|mr|io|ly|xyz|info|me|co|tk|ru|app|site|online|link|gg|be|ma|sn)\b)/iu;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
/** 8 chiffres ou plus, éventuellement séparés (téléphone) ; les années (2046) passent */
const TELEPHONE = /(?:\+?\d[\s.\-/]?){8,}/;

/** true si le texte contient un lien, une adresse e-mail ou un numéro de téléphone */
export const contientCoordonnees = (texte: string) =>
  LIEN.test(texte) || EMAIL.test(texte) || TELEPHONE.test(texte);

export const MESSAGE_BIENVEILLANCE = "Merci de rester bienveillant : ce livre est lu par tous les visiteurs.";
export const MESSAGE_COORDONNEES =
  "Pas de lien, d'adresse e-mail ni de numéro de téléphone : ce livre est lu par tous les visiteurs.";
export const MESSAGE_REPETITION = "Évitez de répéter le même caractère.";
export const MESSAGE_CHARABIA = "Écrivez une vraie idée, avec des mots.";

/**
 * Vérifie un texte public (mot du livre, prénom, motif du registre).
 * Renvoie le message d'erreur à afficher, ou null si le texte est accepté.
 */
export function verifierTexte(texte: string): string | null {
  const propre = nettoyerTexte(texte);
  if (!propre) return null;
  if (contientGrossierete(propre)) return MESSAGE_BIENVEILLANCE;
  if (contientCoordonnees(propre)) return MESSAGE_COORDONNEES;
  if (/(.)\1{5,}/u.test(propre)) return MESSAGE_REPETITION;
  const signes = Array.from(propre.replace(/\s/g, ""));
  const lettres = signes.filter((c) => /\p{L}/u.test(c)).length;
  if (signes.length >= 5 && lettres / signes.length < 0.5) return MESSAGE_CHARABIA;
  return null;
}

/** Au plus 3 mots par appareil en 10 minutes, et 30 secondes entre deux mots */
export const ENVOIS_MAX = 3;
const FENETRE_MS = 10 * 60 * 1000;
const PAUSE_MS = 30 * 1000;

/**
 * Limite d'écriture sur cet appareil, d'après les dates des mots déjà signés.
 * Renvoie le message à afficher, ou null si le visiteur peut écrire.
 * (La base applique aussi ses propres limites : celle-ci évite seulement un aller-retour inutile.)
 */
export function limiteEcriture(dates: (string | undefined)[], maintenant = Date.now()): string | null {
  const recentes = dates
    .map((d) => (d ? Date.parse(d) : Number.NaN))
    .filter((t) => !Number.isNaN(t) && maintenant - t < FENETRE_MS);
  if (recentes.some((t) => maintenant - t < PAUSE_MS)) {
    return "Patientez quelques secondes avant d'écrire un autre mot.";
  }
  if (recentes.length >= ENVOIS_MAX) {
    return `Vous avez déjà écrit ${ENVOIS_MAX} mots : revenez dans quelques minutes pour en écrire un autre.`;
  }
  return null;
}
