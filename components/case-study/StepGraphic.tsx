import type { ReactNode } from "react";
import type { StepGraphicName } from "@/app/case-studies";

// One small diagram per Sequencer step. All share one canvas size and the theme's colours (case-study.css › .cs-g).
type Tone = "brand" | "email" | "linkedin" | "voice" | "dialer" | "success" | "error" | "waiting" | "quiet";

const CANVAS = "0 0 360 220";

function Person({ x, y, tone = "quiet" }: { x: number; y: number; tone?: Tone }) {
  return (
    <g className="cs-g-person" data-tone={tone} transform={`translate(${x} ${y})`}>
      <circle cy={-5} r={5} />
      <path d="M-9 11a9 9 0 0 1 18 0z" />
    </g>
  );
}

type BlockProps = { x: number; y: number; width: number; height?: number; tone?: Tone; title: string; detail?: string };

function Block({ x, y, width, height = 36, tone = "quiet", title, detail }: BlockProps) {
  const titleBaseline = detail ? y + height / 2 - 2 : y + height / 2 + 4;
  return (
    <g className="cs-g-block" data-tone={tone}>
      <rect x={x} y={y} width={width} height={height} rx={8} />
      <text className="cs-g-title" x={x + 10} y={titleBaseline}>{title}</text>
      {detail && <text x={x + 10} y={y + height / 2 + 11}>{detail}</text>}
    </g>
  );
}

/** A horizontal arrow; it points left when `toX` is smaller than `fromX`. */
function Arrow({ fromX, toX, y, tone = "quiet" }: { fromX: number; toX: number; y: number; tone?: Tone }) {
  const headBaseX = toX > fromX ? toX - 6 : toX + 6;
  return (
    <g className="cs-g-arrow" data-tone={tone}>
      <line x1={fromX} y1={y} x2={headBaseX} y2={y} />
      <polygon points={`${toX},${y} ${headBaseX},${y - 3.5} ${headBaseX},${y + 3.5}`} />
    </g>
  );
}

function Heading({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <text className="cs-g-heading" x={x} y={y}>{children}</text>;
}

function Canvas({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="cs-g" viewBox={CANVAS} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

const ICP_FILTERS = [
  { field: "Title", value: "VP Sales" },
  { field: "Industry", value: "SaaS" },
  { field: "Size", value: "50–500 people" },
];
// Which of the 16 people on the canvas fit the filters.
const PEOPLE_WHO_FIT = [0, 2, 5, 6, 9, 11, 12, 15];

function DefineIcp() {
  return (
    <Canvas label="Three filters, title, industry and company size, pick the matching people out of a larger crowd.">
      <Heading x={16} y={18}>FILTERS</Heading>
      <Heading x={196} y={18}>PEOPLE WHO FIT</Heading>
      {ICP_FILTERS.map((filter, index) => (
        <Block key={filter.field} x={16} y={32 + index * 50} width={116} height={40} tone="brand" title={filter.value} detail={filter.field} />
      ))}
      <Arrow fromX={140} toX={180} y={102} tone="brand" />
      {Array.from({ length: 16 }, (_, index) => (
        <Person key={index} x={208 + (index % 4) * 40} y={48 + Math.floor(index / 4) * 44} tone={PEOPLE_WHO_FIT.includes(index) ? "brand" : "quiet"} />
      ))}
    </Canvas>
  );
}

const PLAN_STEPS: { tone: Tone; title: string; day: string; waitBefore?: string }[] = [
  { tone: "email", title: "Email", day: "Day 1" },
  { tone: "linkedin", title: "LinkedIn", day: "Day 3", waitBefore: "wait 2 days" },
  { tone: "voice", title: "AI call", day: "Day 6", waitBefore: "wait 3 days" },
  { tone: "dialer", title: "Dialer", day: "Day 7", waitBefore: "wait 1 day" },
];

function BuildPlan() {
  return (
    <Canvas label="A plan of four steps: email on day 1, LinkedIn on day 3, an AI call on day 6 and a dialer call on day 7, with waits in between.">
      {PLAN_STEPS.map((step, index) => {
        const y = 12 + index * 54;
        return (
          <g key={step.title}>
            {step.waitBefore && (
              <>
                <line className="cs-g-wait" x1={108} y1={y - 20} x2={108} y2={y} />
                <text x={122} y={y - 6}>{step.waitBefore}</text>
              </>
            )}
            <Block x={48} y={y} width={120} height={34} tone={step.tone} title={step.title} />
            <text className="cs-g-title" x={312} y={y + 21} textAnchor="end">{step.day}</text>
          </g>
        );
      })}
    </Canvas>
  );
}

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WORKING_DAYS = 5;
// One shared 24-hour axis; each team's 9-to-5 window sits where its time zone puts it.
const SEND_WINDOWS = [
  { place: "London", opensAtHour: 9, closesAtHour: 17 },
  { place: "New York", opensAtHour: 14, closesAtHour: 22 },
];
const DAY_AXIS = { x: 104, width: 240 };
// Each person's own send minute, as a share of the window.
const PERSONAL_SEND_MINUTES = [0.06, 0.17, 0.31, 0.4, 0.58, 0.66, 0.83];

function Schedule() {
  return (
    <Canvas label="Sending happens Monday to Friday inside a nine-to-five window in each team's time zone, with every person sent at their own minute.">
      <Heading x={16} y={18}>SEND DAYS</Heading>
      {WEEK_DAYS.map((day, index) => (
        <g key={day} className="cs-g-block" data-tone={index < WORKING_DAYS ? "brand" : "quiet"} data-off={index >= WORKING_DAYS}>
          <rect x={16 + index * 47} y={28} width={41} height={28} rx={7} />
          <text className="cs-g-title" x={36.5 + index * 47} y={46} textAnchor="middle">{day}</text>
        </g>
      ))}
      <Heading x={16} y={92}>SEND WINDOW</Heading>
      {SEND_WINDOWS.map((sendWindow, index) => {
        const y = 106 + index * 44;
        const windowX = DAY_AXIS.x + (sendWindow.opensAtHour / 24) * DAY_AXIS.width;
        const windowWidth = ((sendWindow.closesAtHour - sendWindow.opensAtHour) / 24) * DAY_AXIS.width;
        return (
          <g key={sendWindow.place}>
            <text className="cs-g-title" x={16} y={y + 16}>{sendWindow.place}</text>
            <rect className="cs-g-track" x={DAY_AXIS.x} y={y} width={DAY_AXIS.width} height={24} rx={6} />
            <g className="cs-g-block" data-tone="brand">
              <rect x={windowX} y={y} width={windowWidth} height={24} rx={6} />
            </g>
            {PERSONAL_SEND_MINUTES.map((share) => (
              <line key={share} className="cs-g-tick" x1={windowX + share * windowWidth} y1={y + 5} x2={windowX + share * windowWidth} y2={y + 19} />
            ))}
          </g>
        );
      })}
      <text x={DAY_AXIS.x} y={204}>each tick: one person&apos;s own minute</text>
    </Canvas>
  );
}

const SENDER_LIMITS: { sender: string; sentToday: number; dailyLimit: number }[] = [
  { sender: "Inbox A", sentToday: 12, dailyLimit: 15 },
  { sender: "Inbox B", sentToday: 15, dailyLimit: 15 },
  { sender: "LinkedIn seat", sentToday: 18, dailyLimit: 25 },
];

function ReleaseWithinLimits() {
  return (
    <Canvas label="A worker takes the people who are due and checks each inbox and seat against its daily limit. One inbox is full, so its next person waits for tomorrow.">
      <Heading x={16} y={18}>DUE NOW</Heading>
      {[0, 1, 2, 3].map((index) => (
        <Person key={index} x={30} y={50 + index * 42} tone={index === 1 ? "waiting" : "brand"} />
      ))}
      <Arrow fromX={48} toX={72} y={112} tone="brand" />
      <Block x={74} y={90} width={88} height={44} tone="brand" title="Worker" detail="room today?" />
      <Arrow fromX={162} toX={186} y={112} tone="brand" />
      {SENDER_LIMITS.map((limit, index) => {
        const y = 30 + index * 60;
        const isFull = limit.sentToday >= limit.dailyLimit;
        return (
          <g key={limit.sender} data-tone={isFull ? "waiting" : "brand"}>
            <text className="cs-g-title" x={190} y={y + 10}>{limit.sender}</text>
            <text x={344} y={y + 10} textAnchor="end">{limit.sentToday} / {limit.dailyLimit}</text>
            <rect className="cs-g-track" x={190} y={y + 18} width={154} height={8} rx={4} />
            <rect className="cs-g-meter" x={190} y={y + 18} width={154 * (limit.sentToday / limit.dailyLimit)} height={8} rx={4} />
            {isFull && <text className="cs-g-toned" x={190} y={y + 42}>full · waits for tomorrow</text>}
          </g>
        );
      })}
    </Canvas>
  );
}

const CHANNEL_LANES: { tone: Tone; title: string; sentThrough: string }[] = [
  { tone: "email", title: "Email", sentThrough: "Gmail · SMTP inboxes" },
  { tone: "linkedin", title: "LinkedIn", sentThrough: "through Netrion" },
  { tone: "voice", title: "AI voice", sentThrough: "an agent calls" },
  { tone: "dialer", title: "Dialer", sentThrough: "task for a rep" },
];
const RETURNING_SIGNALS: { tone: Tone; signal: string; comesFrom: string }[] = [
  { tone: "email", signal: "Opened", comesFrom: "email" },
  { tone: "linkedin", signal: "Accepted", comesFrom: "LinkedIn" },
  { tone: "brand", signal: "Replied", comesFrom: "email · LinkedIn" },
  { tone: "voice", signal: "Call outcome", comesFrom: "voice · dialer" },
];
const LANE_Y = [32, 84, 136, 188];

function SendOnChannels() {
  return (
    <Canvas label="The worker sends each step on its channel: email from Gmail and SMTP inboxes, LinkedIn through Netrion, an AI voice call, or a dialer task for a rep.">
      <Block x={12} y={92} width={84} tone="brand" title="Worker" />
      <line className="cs-g-wire" x1={96} y1={110} x2={120} y2={110} />
      <line className="cs-g-wire" x1={120} y1={LANE_Y[0]} x2={120} y2={LANE_Y[3]} />
      {CHANNEL_LANES.map((lane, index) => (
        <g key={lane.title}>
          <Arrow fromX={120} toX={148} y={LANE_Y[index]} tone={lane.tone} />
          <Block x={150} y={LANE_Y[index] - 18} width={152} tone={lane.tone} title={lane.title} detail={lane.sentThrough} />
          <Arrow fromX={302} toX={322} y={LANE_Y[index]} tone={lane.tone} />
          <Person x={338} y={LANE_Y[index] - 3} tone={lane.tone} />
        </g>
      ))}
    </Canvas>
  );
}

function SignalsReturn() {
  return (
    <Canvas label="Signals travel back from people on every channel, opened, accepted, replied and call outcome, onto one timeline per person.">
      <Block x={12} y={88} width={84} height={44} tone="brand" title="Timeline" detail="per person" />
      <line className="cs-g-wire" x1={120} y1={LANE_Y[0]} x2={120} y2={LANE_Y[3]} />
      <Arrow fromX={120} toX={98} y={110} tone="brand" />
      {RETURNING_SIGNALS.map((signal, index) => (
        <g key={signal.signal}>
          <Person x={338} y={LANE_Y[index] - 3} tone={signal.tone} />
          <Arrow fromX={322} toX={274} y={LANE_Y[index]} tone={signal.tone} />
          <Block x={150} y={LANE_Y[index] - 18} width={122} tone={signal.tone} title={signal.signal} detail={signal.comesFrom} />
          <line className="cs-g-wire" x1={150} y1={LANE_Y[index]} x2={120} y2={LANE_Y[index]} />
        </g>
      ))}
    </Canvas>
  );
}

function ClassifyReply() {
  return (
    <Canvas label="A reply is classified. Positive: the plan stops and the person is qualified. Negative or unsubscribe: the plan stops and the person is suppressed on every channel.">
      <Block x={12} y={88} width={84} height={44} tone="brand" title="Reply" detail="classified" />
      <line className="cs-g-wire" x1={96} y1={110} x2={114} y2={110} />
      <line className="cs-g-wire" x1={114} y1={56} x2={114} y2={164} />
      <Arrow fromX={114} toX={130} y={56} tone="success" />
      <Block x={132} y={34} width={112} height={44} tone="success" title="Positive" detail="interested" />
      <Arrow fromX={244} toX={258} y={56} tone="success" />
      <Block x={260} y={34} width={90} height={44} tone="success" title="Qualified" detail="plan stops" />
      <Arrow fromX={114} toX={130} y={164} tone="error" />
      <Block x={132} y={142} width={112} height={44} tone="error" title="Negative" detail="or unsubscribe" />
      <Arrow fromX={244} toX={258} y={164} tone="error" />
      <Block x={260} y={142} width={90} height={44} tone="error" title="Stopped" detail="everywhere" />
    </Canvas>
  );
}

const DEAL_STAGES = [
  { title: "Qualified", detail: "positive reply" },
  { title: "Meeting", detail: "booked" },
  { title: "Deal", detail: "in the CRM" },
];

function QualifiedToDeal() {
  return (
    <Canvas label="A person with a positive reply moves from qualified, to a booked meeting, to a deal in the CRM.">
      <Person x={64} y={52} tone="success" />
      {DEAL_STAGES.map((stage, index) => {
        const x = 12 + index * 120;
        const isLastStage = index === DEAL_STAGES.length - 1;
        return (
          <g key={stage.title}>
            <Block x={x} y={84} width={104} height={52} tone={isLastStage ? "success" : "brand"} title={stage.title} detail={stage.detail} />
            {!isLastStage && <Arrow fromX={x + 104} toX={x + 118} y={110} tone="success" />}
          </g>
        );
      })}
      <g className="cs-g-check">
        <circle cx={356 - 14} cy={84} r={11} />
        <path d="M336.5 84l4 4 7-8" />
      </g>
    </Canvas>
  );
}

const STEP_GRAPHICS: Record<StepGraphicName, () => ReactNode> = {
  "define-icp": DefineIcp,
  "build-plan": BuildPlan,
  schedule: Schedule,
  "release-within-limits": ReleaseWithinLimits,
  "send-on-channels": SendOnChannels,
  "signals-return": SignalsReturn,
  "classify-reply": ClassifyReply,
  "qualified-to-deal": QualifiedToDeal,
};

export default function StepGraphic({ name }: { name: StepGraphicName }) {
  const Graphic = STEP_GRAPHICS[name];
  return <Graphic />;
}
