import textes from "@/data/livre-or.json";

export type MessageLivre = {
  texte: string;
  prenom: string;
  lieu: string;
  exemple: boolean;
  /** Musée vivant : « Mission accomplie ✓ · rang » */
  badge?: string | null;
};

/**
 * Livre d'or : contenu d'une page de lecture (messages manuscrits, « prénom · ville »).
 * Composant pur : sert aussi de recto aux feuilles qui tournent.
 * dir="auto" sur chaque message : l'arabe s'écrit de droite à gauche, le français de gauche à droite.
 */
export function ContenuLecture({
  messages,
  misEnAvant = null,
}: {
  messages: MessageLivre[];
  /** Index (dans cette page) du mot que le visiteur vient de signer : surligné et tamponné */
  misEnAvant?: number | null;
}) {
  if (messages.length === 0) {
    return <p className="livre-manuscrit">{textes.livreVide}</p>;
  }
  return (
    <ul className="livre-messages">
      {messages.map((message, i) => (
        <li key={`${i}:${message.texte}`} className={i === misEnAvant ? "livre-message-avant" : undefined}>
          {i === misEnAvant ? (
            <span aria-hidden="true" className="livre-tampon-mini">
              {textes.tampon}
            </span>
          ) : null}
          {i === misEnAvant ? <span className="sr-only">Votre mot : </span> : null}
          <p dir="auto" className="livre-manuscrit">
            {message.texte}
          </p>
          <p dir="auto" className="livre-signature">
            — <bdi>{message.prenom}</bdi> · {message.lieu}
            {message.exemple ? <span className="livre-mention"> · {textes.mentionExemple}</span> : null}
            {message.badge ? <span className="livre-mention"> · {message.badge}</span> : null}
          </p>
        </li>
      ))}
    </ul>
  );
}
