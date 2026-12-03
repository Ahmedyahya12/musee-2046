import type { Metadata } from "next";
import { Bureau } from "@/features/admin";

// Page réservée : jamais indexée, absente de tous les menus
export const metadata: Metadata = {
  title: "Khaïma 2046 — le bureau du conservateur",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Bureau />;
}
