/** Indication de départ, au-dessus de la barre du temps. */
export function Indice() {
  return (
    <p className="bg-sable-clair/70 rounded-vitre self-center px-4 py-2 text-center text-sm">
      <span className="sm:hidden">Glissez vers le haut ou utilisez la frise pour avancer dans le temps</span>
      <span className="hidden sm:inline">
        Faites défiler ou glissez la frise · ← → pour passer d&apos;une œuvre à l&apos;autre
      </span>
    </p>
  );
}
