import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheOeuvre } from "@/features/oeuvre";
import { OEUVRES, trouverOeuvre } from "@/lib/oeuvres";

// Export statique : une page par œuvre, aucune autre adresse
export const dynamicParams = false;
export const generateStaticParams = () => OEUVRES.map((o) => ({ id: o.id }));

export async function generateMetadata({ params }: PageProps<"/oeuvre/[id]">): Promise<Metadata> {
  const oeuvre = trouverOeuvre((await params).id);
  return {
    title: oeuvre ? `${oeuvre.titre} (${oeuvre.annee}) — Khaïma 2046` : "Khaïma 2046 — œuvre introuvable",
    description: oeuvre?.court,
  };
}

export default async function Page({ params }: PageProps<"/oeuvre/[id]">) {
  const oeuvre = trouverOeuvre((await params).id);
  if (!oeuvre) notFound();
  return <FicheOeuvre oeuvre={oeuvre} />;
}
