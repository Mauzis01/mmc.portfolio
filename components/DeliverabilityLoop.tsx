// The mailbox health loop as a pure SVG; motion is CSS only, so it ships zero JavaScript.
const CENTER = 170;
const RADIUS = 120;

const STATES = [
  { name: "healthy", angle: -90, color: "var(--success)" },
  { name: "watch", angle: 0, color: "var(--warning)" },
  { name: "paused", angle: 90, color: "var(--error)" },
  { name: "healing", angle: 180, color: "var(--email)" },
];

const TRANSITIONS = [
  { label: "early warning", angle: -45 },
  { label: "placement fails", angle: 45 },
  { label: "re-warm, re-test", angle: 135 },
  { label: "recovers", angle: -135 },
];

const FLEET = [
  { name: "healthy", share: 80, color: "var(--success)" },
  { name: "watch", share: 8, color: "var(--warning)" },
  { name: "paused", share: 10, color: "var(--error)" },
  { name: "healing", share: 2, color: "var(--email)" },
];

function pointOnCircle(angleInDegrees: number, radius: number) {
  const radians = (angleInDegrees * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(radians), y: CENTER + radius * Math.sin(radians) };
}

export default function DeliverabilityLoop() {
  return (
    <div className="loop">
      <svg viewBox="0 0 340 340" role="img" aria-label="Mailbox health loop: healthy, watch, paused, healing, back to healthy. 80% of the fleet is healthy.">
        <circle cx={CENTER} cy={CENTER} r={RADIUS} className="loop-track" />
        <g className="loop-runner">
          <circle cx={CENTER} cy={CENTER - RADIUS} r="4" fill="var(--brand)" />
        </g>
        <circle cx={CENTER} cy={CENTER} r="46" className="loop-gauge-track" />
        <circle cx={CENTER} cy={CENTER} r="46" className="loop-gauge" pathLength={100} strokeDasharray="80 100" />
        <text x={CENTER} y={CENTER + 2} className="loop-gauge-value">80%</text>
        <text x={CENTER} y={CENTER + 18} className="loop-gauge-label">fleet healthy</text>
        {TRANSITIONS.map((transition) => {
          const point = pointOnCircle(transition.angle, RADIUS + 24);
          return <text key={transition.label} x={point.x} y={point.y} className="loop-transition">{transition.label}</text>;
        })}
        {STATES.map((state, index) => {
          const point = pointOnCircle(state.angle, RADIUS);
          return (
            <g key={state.name} className="loop-state" style={{ animationDelay: `${index * 1.5}s` }}>
              <rect x={point.x - 34} y={point.y - 12} width="68" height="24" rx="12" stroke={state.color} />
              <text x={point.x} y={point.y + 4}>{state.name}</text>
            </g>
          );
        })}
      </svg>
      <div className="loop-legend">
        {FLEET.map((slice) => (
          <div key={slice.name} className="loop-legend-row">
            <span><i style={{ background: slice.color }} />{slice.name}</span>
            <span>{slice.share}%</span>
          </div>
        ))}
        <p>Mailboxes move through the loop on their own. The sequencer reads the verdict before every send.</p>
        <p className="mono" style={{ color: "var(--faint)", fontSize: 11 }}>sample data</p>
      </div>
    </div>
  );
}
