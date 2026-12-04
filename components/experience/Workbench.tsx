import { CAREER, TITLE_BLOCK } from "@/app/content";
import FlipCard from "./FlipCard";
import "./workbench.css";

// One card per stop, carrying the company and role it was built in.
const CARDS = CAREER.flatMap((company) =>
  company.roles.flatMap((role) =>
    role.stops.map((stop) => ({ ...stop, company: company.company, colour: company.colour, when: role.when ?? company.when, role: role.title })),
  ),
);

/** My work as cards on a desk: the headline on the front, the story and the number on the back. */
export default function Workbench() {
  return (
    <div className="wb">
      <ol className="wb-grid">
        {CARDS.map((card) => (
          <li key={`${card.company} ${card.name}`} className="wb-card reveal" data-colour={card.colour} data-hero={card.isHero}>
            {/* Both faces stay in the page, so a screen reader hears the whole card without turning it. */}
            <FlipCard>
              <span className="wb-face wb-front on-surface">
                <span className="wb-tag mono">{card.company} · {card.when}</span>
                <span className="wb-headline">{card.headline}</span>
                <span className="wb-name mono">{card.name}</span>
              </span>
              <span className="wb-face wb-back on-surface">
                <span className="wb-name mono" aria-hidden="true">{card.name}</span>
                {card.number && <span className="wb-number mono">{card.number}</span>}
                <span className="wb-detail">{card.detail}</span>
                {card.role && <span className="wb-tag mono">{card.role}</span>}
              </span>
            </FlipCard>
          </li>
        ))}
      </ol>
      <dl className="wb-title-block mono">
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
