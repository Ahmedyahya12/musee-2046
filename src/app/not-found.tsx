import type { Metadata } from "next";
import { EcranAVenir } from "@/components/decor/EcranAVenir";

// <title> propre à la page 404 (sinon elle reprend celui de l'accueil)
export const metadata: Metadata = { title: "Khaïma 2046 — salle introuvable" };

export default function NotFound() {
  return <EcranAVenir titre="Cette salle n'existe pas" />;
}
