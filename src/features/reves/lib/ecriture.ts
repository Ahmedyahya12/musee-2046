/** Livre d'or : outils d'écriture (arabe, découpe de l'encre fraîche, pagination). */

const ARABE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
/** Premier caractère « fort » (lettre) : c'est lui qui décide du sens avec dir="auto" */
const PREMIERE_LETTRE = /[A-Za-zÀ-ÖØ-öø-ÿ؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

export const contientArabe = (texte: string) => ARABE.test(texte);

/** Sens du paragraphe tel que le calcule dir="auto" (première lettre forte) */
export function estDroiteAGauche(texte: string): boolean {
  const lettre = texte.match(PREMIERE_LETTRE)?.[0];
  return lettre ? ARABE.test(lettre) : false;
}

/**
 * Découpe le texte en « encre sèche » + « encre fraîche » (le morceau qui apparaît en fondu).
 * - Texte latin : la dernière lettre seulement.
 * - Texte avec de l'arabe : le DERNIER MOT entier. On ne coupe jamais entre deux lettres arabes,
 *   sinon elles perdent leur liaison (formes initiale / médiane / finale).
 */
export function decouperEncre(texte: string): { seche: string; fraiche: string } {
  if (!texte) return { seche: "", fraiche: "" };
  if (!contientArabe(texte)) {
    const lettres = Array.from(texte); // respecte les caractères composés (accents, emoji)
    return { seche: lettres.slice(0, -1).join(""), fraiche: lettres.at(-1) ?? "" };
  }
  const debut = texte.search(/\S+\s*$/);
  if (debut <= 0) return { seche: "", fraiche: texte };
  return { seche: texte.slice(0, debut), fraiche: texte.slice(debut) };
}

export const MESSAGES_PAR_PAGE = 3;
/** Un mot du livre fait au moins 5 caractères */
export const MIN_MOT = 5;

/** Découpe une liste en pages (au moins une page, même vide) */
export function paginer<T>(liste: T[], parPage = MESSAGES_PAR_PAGE): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < liste.length; i += parPage) pages.push(liste.slice(i, i + parPage));
  return pages.length ? pages : [[]];
}

/** « 1 caractère », « 3 caractères » */
export const caracteres = (n: number) => `${n} caractère${n > 1 ? "s" : ""}`;

/** Longueur d'un mot telle que la compte la signature (espaces resserrés, caractères composés) */
export const longueurMot = (texte: string) => Array.from(texte.trim().replace(/\s+/g, " ")).length;
