/**
 * Billet d'entrée : prénom du visiteur. Aucun compte, aucun mot de passe, aucun serveur :
 * un prénom facultatif, gardé seulement dans ce navigateur.
 */
export const PRENOM_MAX = 30;
export const PRENOM_PAR_DEFAUT = "voyageur";

/** Prénom nettoyé : espaces en trop retirés (début, fin, répétés), 30 caractères au plus */
export const nettoyerPrenom = (prenom: string) => prenom.replace(/\s+/g, " ").trim().slice(0, PRENOM_MAX);

/** Prénom à afficher dans une phrase (« voyageur » sans billet ou sans prénom). À entourer de <bdi>. */
export const prenomAffiche = (billet: { prenom: string } | null | undefined) =>
  nettoyerPrenom(billet?.prenom ?? "") || PRENOM_PAR_DEFAUT;

/** Numéro de billet « 2046-XXXX » (tiré une seule fois, puis sauvegardé : il reste stable) */
export const nouveauNumeroBillet = () => `2046-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`;
