import ImaginePanel from "./ImaginePanel";
import QluSearchPanel from "./QluSearchPanel";
import YoriPanel from "./YoriPanel";
import "./rail.css";

const CARDS = [QluSearchPanel, YoriPanel, ImaginePanel];

/** "Other things I've built": a bento, one wide card over two smaller ones. Each slides in from its own side as it scrolls into view (rail.css). */
export default function OtherWorkRail() {
  return (
    <section className="rail" aria-labelledby="rail-title">
      <div className="wrap">
        <h3 id="rail-title" className="rail-title">Other things I&apos;ve built</h3>
        <ul className="rail-track">
          {CARDS.map((Card, index) => (
            <li key={index}>
              <Card />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
