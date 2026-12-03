import type { Metadata } from "next";
import { ChoixGuide } from "@/features/choix-guide";

export const metadata: Metadata = { title: "Khaïma 2046 — choisissez votre guide" };

export default function Page() {
  return <ChoixGuide />;
}
