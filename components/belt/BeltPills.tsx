import "./belt.css";
import type { Belt } from "./useBelt";

/** Put the class `belt-zone` on the surrounding panel: hovering or keyboard focus inside it pauses the belt. */
export function BeltPills({ belt, labels, groupLabel }: { belt: Belt; labels: string[]; groupLabel: string }) {
  return (
    <div className="belt" ref={belt.pillsRef} role="group" aria-label={groupLabel}>
      {labels.map((label, index) => {
        const isActive = index === belt.activeIndex;
        return (
          <button
            key={label}
            type="button"
            className="belt-pill"
            aria-pressed={isActive}
            onClick={() => belt.select(index)}
          >
            {isActive && <span className="belt-fill" aria-hidden="true" onAnimationEnd={belt.advance} />}
            <span className="belt-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
