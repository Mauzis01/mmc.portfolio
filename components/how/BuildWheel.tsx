import type { CSSProperties, ReactNode } from "react";
import "./how.css";
import { BUILD_STEPS } from "@/app/content";

// The wheel is drawn in a 400-unit box around (200, 200); every position below is in those units.
const CENTRE = 200;
const OUTER_RADIUS = 198;
const INNER_RADIUS = 80;
const HALF_GAP = 3;
const ART_RADIUS = 124;
const NUMBER_RADIUS = 177;

function pointOnWheel(radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: CENTRE + radius * Math.cos(radians), y: CENTRE + radius * Math.sin(radians) };
}

// Step 1's segment (12 o'clock to 2 o'clock). The gap to its neighbours is the same width at the rim and at the hub.
function firstSegmentPath() {
  const padAt = (radius: number) => (Math.asin(HALF_GAP / radius) * 180) / Math.PI;
  const corners = [
    pointOnWheel(OUTER_RADIUS, -90 + padAt(OUTER_RADIUS)),
    pointOnWheel(OUTER_RADIUS, -30 - padAt(OUTER_RADIUS)),
    pointOnWheel(INNER_RADIUS, -30 - padAt(INNER_RADIUS)),
    pointOnWheel(INNER_RADIUS, -90 + padAt(INNER_RADIUS)),
  ].map((corner) => `${corner.x.toFixed(2)} ${corner.y.toFixed(2)}`);
  return `M${corners[0]} A${OUTER_RADIUS} ${OUTER_RADIUS} 0 0 1 ${corners[1]} L${corners[2]} A${INNER_RADIUS} ${INNER_RADIUS} 0 0 0 ${corners[3]} Z`;
}
const SEGMENT_PATH = firstSegmentPath();

// Where something sits inside a step's segment, as CSS percentages of the wheel.
function placeInSegment(stepIndex: number, radius: number): CSSProperties {
  const spot = pointOnWheel(radius, -60 + stepIndex * 60);
  return { left: `${(spot.x / 4).toFixed(2)}%`, top: `${(spot.y / 4).toFixed(2)}%` };
}

// One small drawing per step, in a 64-unit box. Each is drawn as its finished frame; how.css moves the parts.
const STEP_ART: Record<string, ReactNode> = {
  // A speech bubble with the voice inside it.
  Listen: (
    <>
      <path d="M12 10h40a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H31l-11 10V44h-8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" />
      {[8, 16, 10, 18, 7].map((height, bar) => (
        <path key={bar} className="bw-accent bw-voice" style={{ "--part": bar } as CSSProperties} d={`M${18 + bar * 7} ${27 - height / 2}v${height}`} />
      ))}
    </>
  ),
  // A lightbulb switching on.
  Imagine: (
    <>
      <circle className="bw-fill bw-glow" cx="32" cy="28" r="7" />
      <path d="M25 40.1A14 14 0 1 1 39 40.1V46H25zM27 51h10M29 56h6" />
      <path className="bw-accent bw-rays" d="M32 9V4M45.4 14.6l3.6-3.6M18.6 14.6L15 11M51 28h5M13 28H8" />
    </>
  ),
  // The whole idea is the pie; one thin slice comes out.
  Slice: (
    <>
      <circle cx="29" cy="36" r="20" />
      <path d="M29 36V16M29 36l14.1-14.1" />
      <path className="bw-fill bw-accent bw-cut" d="M29 36V16a20 20 0 0 1 14.1 5.9z" />
    </>
  ),
  // A rocket under power.
  Ship: (
    <>
      <path className="bw-accent bw-streak" style={{ "--part": 0 } as CSSProperties} d="M12 30v9" />
      <path className="bw-accent bw-streak" style={{ "--part": 1 } as CSSProperties} d="M52 22v9" />
      <g className="bw-rocket">
        <path d="M32 6c7 6 9 14 9 23v11H23V29c0-9 2-17 9-23zM23 31l-7 11h7M41 31l7 11h-7" />
        <circle className="bw-accent" cx="32" cy="23" r="3.5" />
        <path className="bw-fill bw-accent bw-flame" d="M27 44h10c0 6-5 8-5 14 0-6-5-8-5-14z" />
      </g>
    </>
  ),
  // A monitor with a signal running along its trace.
  Observe: (
    <>
      <rect x="5" y="10" width="54" height="44" rx="6" />
      <path d="M11 34h9l5-10 6 20 6-16 4 6h12" />
      <circle className="bw-fill bw-accent bw-signal" r="3.5" />
    </>
  ),
  // Load grows, and always stops under the limit line.
  Scale: (
    <>
      <path d="M6 12h52" strokeDasharray="5 5" />
      {[14, 22, 30, 37].map((height, bar) => (
        <rect key={bar} className="bw-fill bw-accent bw-bar" style={{ "--part": bar } as CSSProperties} x={9 + bar * 13} y={56 - height} width="7" height={height} rx="2" />
      ))}
    </>
  ),
};

function stepNumber(index: number) {
  return `0${index + 1}`;
}

export default function BuildWheel() {
  return (
    <div className="bw">
      <div className="bw-wheel" aria-hidden="true">
        <div className="bw-disc on-surface">
          <svg className="bw-segments" viewBox="0 0 400 400">
            {BUILD_STEPS.map((step, index) => (
              <path key={step.name} d={SEGMENT_PATH} transform={`rotate(${index * 60} ${CENTRE} ${CENTRE})`} />
            ))}
          </svg>
          <svg className="bw-pointer" viewBox="0 0 400 400">
            <path d={SEGMENT_PATH} />
          </svg>
          {BUILD_STEPS.map((step, index) => (
            <span key={step.name} className="bw-number mono" style={placeInSegment(index, NUMBER_RADIUS)}>{index + 1}</span>
          ))}
          {BUILD_STEPS.map((step, index) => (
            <svg key={step.name} className={`bw-art bw-art-${step.name.toLowerCase()}`} viewBox="0 0 64 64" style={{ "--step": index, ...placeInSegment(index, ART_RADIUS) } as CSSProperties}>
              {STEP_ART[step.name]}
            </svg>
          ))}
        </div>
        <div className="bw-hub">
          {BUILD_STEPS.map((step, index) => (
            <span key={step.name} className="bw-hub-step" style={{ "--step": index } as CSSProperties}>
              <span className="mono">{stepNumber(index)}</span>
              <b>{step.name}</b>
            </span>
          ))}
        </div>
      </div>

      <ol className="bw-steps">
        {BUILD_STEPS.map((step, index) => (
          <li key={step.name} style={{ "--step": index } as CSSProperties}>
            <span className="mono">{stepNumber(index)}</span>
            <b>{step.name}</b>
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
