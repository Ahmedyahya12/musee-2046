export type Lumiere = {
  /** Identifiant du message (clé stable) */
  cle: string;
  /** Doublon probable laissé « à vérifier » : anneau autour de l'étoile (Data Detective) */
  aVerifier?: boolean;
  /** Correction tout juste acceptée : l'étoile s'efface en fondu (elle n'est plus comptée) */
  sortante?: boolean;
};

type Props = {
  /** Une lumière par étoile comptée par le gardien (exemples, démonstration, mots du livre) */
  lumieres: Lumiere[];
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
 * Décoratif (aria-hidden) : le nombre exact est écrit en toutes lettres sous le titre (compteur).
 * Flottement, naissance et fondu en mouvement autorisé seulement (livre.css).
 * La plus récente du visiteur porte data-nouvelle-etoile : le mot qui s'envole la vise.
 */
export function LumieresDorees({ lumieres, cacherDerniere = false, derniereEstAuVisiteur = false }: Props) {
  const comptees = lumieres.filter((l) => !l.sortante);
  const nombre = comptees.length;
  return (
    <div aria-hidden="true" className="livre-lumieres">
      {lumieres.map((l, i) => {
        const rang = comptees.indexOf(l);
        const derniere = derniereEstAuVisiteur && rang === nombre - 1;
        const classes = [
          "livre-lumiere",
          derniere && !cacherDerniere ? "livre-lumiere-nouvelle" : "",
          l.aVerifier ? "livre-lumiere-a-verifier" : "",
          l.sortante ? "livre-lumiere-sortante" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <span
            key={l.cle}
            className={classes}
            data-nouvelle-etoile={derniere ? "" : undefined}
            data-cachee={derniere && cacherDerniere ? "oui" : undefined}
            data-cle={l.cle}
            style={{
              ...position(i),
              animationDelay: derniere || l.sortante ? undefined : `${(i * 0.7) % 4}s`,
            }}
          />
        );
      })}
    </div>
  );
}
