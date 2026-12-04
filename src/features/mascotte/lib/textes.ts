import donnees from "@/data/mascotte.json";

export const INTERFACE = donnees.interface;

/** « Réglages de {nom} » → « Réglages de Nour » */
export const avecNom = (modele: string, nom: string) => modele.replaceAll("{nom}", nom);
