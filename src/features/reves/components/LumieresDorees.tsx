type Props = {
  /** Nombre de lumières : une par mot du livre (exemples + mots du visiteur) */
  nombre: number;
  /** La plus récente attend la fin de l'envol du mot (elle reste dans le DOM pour être visée) */
  cacherDerniere?: boolean;
  /** true si la plus récente est un mot du visiteur : elle porte data-nouvelle-etoile */
  derniereEstAuVisiteur?: boolean;
};

/** Position stable (en %) dans la bande de ciel au-dessus des dunes : pas de hasard au rendu */
const position = (i: number) => ({
  left: `${6 + ((i * 37 + 11) % 88)}%`,
  top: `${9 + ((i * 23 + 5) % 14)}%`,
});

/**
 * Aube de 2046 : chaque mot du livre est une petite lumière dorée qui flotte au-dessus des dunes.
 * Décoratif (aria-hidden). Flottement et naissance en mouvement autorisé seulement (livre.css).
 * La plus récente du visiteur porte data-nouvelle-etoile : le mot qui s'envole la vise.
 */
export function LumieresDorees({ nombre, cacherDerniere = false, derniereEstAuVisiteur = false }: Props) {
  return (
    <div aria-hidden="true" className="livre-lumieres">
      {Array.from({ length: nombre }, (_, i) => {
        const derniere = derniereEstAuVisiteur && i === nombre - 1;
        return (
          <span
            key={i}
            className={derniere && !cacherDerniere ? "livre-lumiere livre-lumiere-nouvelle" : "livre-lumiere"}
            data-nouvelle-etoile={derniere ? "" : undefined}
            data-cachee={derniere && cacherDerniere ? "oui" : undefined}
            style={{ ...position(i), animationDelay: derniere ? undefined : `${(i * 0.7) % 4}s` }}
          />
        );
      })}
    </div>
  );
}
