import type { Metadata } from "next";
import { ModeSimple } from "@/features/simple";

export const metadata: Metadata = {
  title: "Khaïma 2046 — mode simple",
  description:
    "Version texte de Khaïma 2046, le musée du futur : gros caractères, lecture audio, navigation au clavier.",
};

export default function Page() {
  return <ModeSimple />;
}
