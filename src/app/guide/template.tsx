import type { ReactNode } from "react";
import { FonduPage } from "@/components/ui/FonduPage";

/** B4 (Sprint 6) : fondu court en arrivant sur la page (pas au premier chargement). */
export default function Template({ children }: { children: ReactNode }) {
  return <FonduPage>{children}</FonduPage>;
}
