import { Vitre } from "@/components/ui";

/** US-2.7 : message pendant le chargement de la 3D, annoncé aux lecteurs d'écran. */
export function Chargement({ visible }: { visible: boolean }) {
  return (
    <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
      {visible ? <Vitre className="px-6 py-4 text-base font-medium">Le désert se prépare…</Vitre> : null}
    </div>
  );
}
