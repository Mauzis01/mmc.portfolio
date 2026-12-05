import { CAREER, TITLE_BLOCK, type CareerCard } from "@/app/content";
import DeckMotion from "./DeckMotion";
import "./deck.css";

// One hover effect per company; deck.css and DeckMotion key off these names.
const EFFECT: Record<CareerCard["brand"], "foil" | "lift" | "tilt"> = { graph8: "foil", vyro: "lift", qlu: "tilt" };

/** My career as a hand of three trading cards, each in its company's own colours. */
export default function ExperienceDeck() {
  return (
    <div className="deck-area">
      <DeckMotion>
        {CAREER.map((card, index) => (
          <li key={card.brand} className="deck-slot">
            <article className="deck-card" data-brand={card.brand} data-effect={EFFECT[card.brand]} tabIndex={0} aria-labelledby={`deck-${card.brand}`}>
              <div className="deck-face">
                <header className="deck-name">
                  <h3 id={`deck-${card.brand}`}>{card.company}</h3>
                  <span className="mono">{card.when}</span>
                </header>
                <div className="deck-art">
                  <img src={`/logos/companies/${card.brand}.svg`} alt="" width={56} height={56} loading="lazy" />
                </div>
                <p className="deck-type mono">{card.industry}</p>
                <p className="deck-roles">
                  {card.roles.map((role, roleIndex) => (
                    <span key={role}>
                      {roleIndex > 0 && <i aria-hidden="true"> → </i>}
                      {roleIndex > 0 && <span className="deck-sr">, then </span>}
                      {role}
                    </span>
                  ))}
                </p>
                <ul className="deck-moves">
                  {card.moves.map((move) => (
                    <li key={move.did}>
                      <span>{move.did}</span>
                      {move.number && (
                        <span className="deck-stat mono">
                          <b>{move.number}</b>
                          <small>{move.unit}</small>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <footer className="deck-foot mono">
                  <span>
                    {card.location && `${card.location} · `}
                    <a className="deck-site" href={card.site} target="_blank" rel="noopener">
                      {card.site.replace("https://", "")} ↗
                    </a>
                  </span>
                  <span aria-hidden="true">{index + 1}/{CAREER.length}</span>
                </footer>
              </div>
            </article>
          </li>
        ))}
      </DeckMotion>
      <dl className="deck-title-block mono">
        {TITLE_BLOCK.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
