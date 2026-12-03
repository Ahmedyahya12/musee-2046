import textes from "@/data/gardien.json";
import type { Doublon } from "@/lib/gardien";

const HEURE = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const JOUR_HEURE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** « 22:14:05 » ; « — » si la date est absente ou invalide */
export function heure(iso: string): string {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "—" : HEURE.format(t);
}

/** « 3 déc. 22:20 » */
export function jourHeure(iso: string): string {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "—" : JOUR_HEURE.format(t);
}

/** Les 8 premiers caractères d'un identifiant (assez pour comparer à l'œil) */
export const idCourt = (id: string) => id.slice(0, 8);

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** « 1 doublon sûr retiré, 1 doublon probable à décider » */
export function resumeDoublons(doublons: Doublon[], aDecider: number): string {
  const surs = doublons.filter((d) => d.type === "meme_id").length;
  const probables = doublons.length - surs;
  if (doublons.length === 0) return "Aucun doublon trouvé";
  const morceaux: string[] = [];
  if (surs)
    morceaux.push(`${pluriel(surs, "doublon")} sûr${surs > 1 ? "s" : ""} retiré${surs > 1 ? "s" : ""}`);
  if (probables) {
    morceaux.push(
      aDecider
        ? `${pluriel(probables, "doublon")} probable${probables > 1 ? "s" : ""} (${aDecider} à décider)`
        : `${pluriel(probables, "doublon")} probable${probables > 1 ? "s" : ""} décidé${probables > 1 ? "s" : ""}`,
    );
  }
  return morceaux.join(", ");
}

/** « 13 copies reçues → 12 messages uniques. 1 doublon sûr retiré, … » */
export function texteResultat(copies: number, uniques: number, resume: string): string {
  return textes.resultat
    .replace("{copies}", String(copies))
    .replace("{uniques}", String(uniques))
    .replace("{doublons}", resume);
}

/** Identifiant de décision (crypto.randomUUID si disponible, sinon un équivalent) */
export function nouvelId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
}
