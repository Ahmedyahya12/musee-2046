import type { Metadata } from "next";
import { VictoireMission } from "@/features/jeu";
import { MurDesReves } from "@/features/reves";
import { MODE_NAVIGATION } from "@/features/scene";

export const metadata: Metadata = { title: "Khaïma 2046 — le mur des rêves" };

// Sprint 10 : en mode jeu, l'écran de victoire peut apparaître ici (signer le livre est souvent le
// dernier objectif). Le livre et le jeu ne se parlent que par le store.
export default function Page() {
  return (
    <>
      <MurDesReves />
      {MODE_NAVIGATION === "jeu" ? <VictoireMission surLivre /> : null}
    </>
  );
}
