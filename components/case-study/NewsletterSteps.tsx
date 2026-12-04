import { Arrow, Block, Canvas, Heading, Person, WeekRow, type Tone } from "./GraphicParts";

// One small diagram per Newsletter step. Stand-ins until components/newsletter/NewsletterViz exists (swap them in StepGraphic.tsx).

/** A sketched email: a headline, two lines of text and a button. */
function SketchedEmail({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <rect className="cs-g-ink" x={x} y={y} width={width * 0.7} height={9} rx={3} />
      <rect className="cs-g-line" x={x} y={y + 20} width={width} height={5} rx={2.5} />
      <rect className="cs-g-line" x={x} y={y + 32} width={width * 0.8} height={5} rx={2.5} />
      <rect className="cs-g-meter" data-tone="brand" x={x} y={y + 48} width={width * 0.5} height={16} rx={5} />
    </g>
  );
}

const HTML_LINES = ["<h1>What's new</h1>", "<p>Three updates</p>", "<p>worth a read.</p>", "<a>Read more</a>"];

export function WriteEmail() {
  return (
    <Canvas label="The editor: the email's HTML in a code view on the left, and a live preview of the same email on the right.">
      <Heading x={16} y={18}>CODE VIEW</Heading>
      <rect className="cs-g-track" x={16} y={28} width={150} height={176} rx={8} />
      {HTML_LINES.map((line, index) => (
        <text key={line} x={28} y={56 + index * 22}>{line}</text>
      ))}
      <Arrow fromX={170} toX={192} y={116} tone="brand" />
      <Heading x={196} y={18}>LIVE PREVIEW</Heading>
      <rect className="cs-g-track" x={196} y={28} width={148} height={176} rx={8} />
      <SketchedEmail x={212} y={52} width={116} />
    </Canvas>
  );
}

export function PreviewOnDevices() {
  return (
    <Canvas label="The same email previewed in a desktop frame and in a phone frame.">
      <Heading x={16} y={18}>DESKTOP</Heading>
      <rect className="cs-g-track" x={16} y={28} width={216} height={150} rx={8} />
      <SketchedEmail x={36} y={54} width={150} />
      <Heading x={262} y={18}>PHONE</Heading>
      <rect className="cs-g-track" x={262} y={28} width={82} height={176} rx={14} />
      <SketchedEmail x={274} y={54} width={58} />
    </Canvas>
  );
}

const OPT_IN_STAGES: { tone: Tone; title: string; detail: string }[] = [
  { tone: "quiet", title: "Signs up", detail: "form or import" },
  { tone: "email", title: "Gets a link", detail: "in an email" },
  { tone: "success", title: "Subscribed", detail: "on the click" },
];

export function ConfirmSubscriber() {
  return (
    <Canvas label="Double opt-in: a person signs up, gets a confirmation email, and is subscribed only after clicking the link in it.">
      <Person x={64} y={52} tone="brand" />
      {OPT_IN_STAGES.map((stage, index) => {
        const x = 12 + index * 120;
        const isLastStage = index === OPT_IN_STAGES.length - 1;
        return (
          <g key={stage.title}>
            <Block x={x} y={84} width={104} height={52} tone={stage.tone} title={stage.title} detail={stage.detail} />
            {!isLastStage && <Arrow fromX={x + 104} toX={x + 118} y={110} tone="brand" />}
          </g>
        );
      })}
      <text className="cs-g-toned" data-tone="waiting" x={132} y={164}>no click: never sent an issue</text>
    </Canvas>
  );
}

const VERIFIED_ADDRESSES: { address: string; tone: Tone; verdict: string }[] = [
  { address: "ana@northwind.example", tone: "success", verdict: "valid" },
  { address: "li@acme.example", tone: "success", verdict: "valid" },
  { address: "sam@globex.example", tone: "error", verdict: "would bounce" },
  { address: "joe@initech.example", tone: "success", verdict: "valid" },
  { address: "mia@umbrella.example", tone: "waiting", verdict: "checking" },
];

export function VerifyList() {
  return (
    <Canvas label="A subscriber list being verified in the background: most addresses are valid, one would bounce and one is still being checked.">
      <Heading x={16} y={18}>SUBSCRIBERS</Heading>
      <text className="cs-g-heading" x={344} y={18} textAnchor="end">CHECKED IN THE BACKGROUND</text>
      {VERIFIED_ADDRESSES.map((row, index) => {
        const y = 30 + index * 36;
        return (
          <g key={row.address} data-tone={row.tone}>
            <rect className="cs-g-track" x={16} y={y} width={328} height={28} rx={7} />
            <text className="cs-g-title" x={28} y={y + 18}>{row.address}</text>
            <text className="cs-g-toned" x={332} y={y + 18} textAnchor="end">{row.verdict}</text>
          </g>
        );
      })}
    </Canvas>
  );
}

export function ScheduleIssue() {
  return (
    <Canvas label="An issue scheduled for Thursday at nine waits in a queue and sends itself at that time.">
      <Heading x={16} y={18}>SEND DAY</Heading>
      <WeekRow y={28} daysOn={["Thu"]} />
      <Heading x={16} y={96}>SEND TIME</Heading>
      <Block x={16} y={108} width={140} height={48} tone="brand" title="Thu · 09:00" detail="waits in the queue" />
      <Arrow fromX={160} toX={200} y={132} tone="brand" />
      <Block x={204} y={108} width={140} height={48} tone="success" title="Sends itself" detail="on its own, on time" />
    </Canvas>
  );
}

const SENDING_ORGANIZATIONS = ["Org A", "Org B", "Org C"];
const ORGANIZATION_Y = [50, 110, 170];

export function SendThroughSes() {
  return (
    <Canvas label="Sends from several organizations join one shared pace, set at 80 percent of the Amazon SES limit, before Amazon SES delivers them. A throttled email is retried later.">
      {SENDING_ORGANIZATIONS.map((organization, index) => (
        <g key={organization}>
          <Block x={12} y={ORGANIZATION_Y[index] - 16} width={70} height={32} title={organization} />
          <line className="cs-g-wire" x1={82} y1={ORGANIZATION_Y[index]} x2={98} y2={ORGANIZATION_Y[index]} />
        </g>
      ))}
      <line className="cs-g-wire" x1={98} y1={ORGANIZATION_Y[0]} x2={98} y2={ORGANIZATION_Y[2]} />
      <Arrow fromX={98} toX={112} y={110} tone="brand" />
      <Block x={114} y={86} width={116} height={48} tone="brand" title="One pace" detail="80% of the limit" />
      <Arrow fromX={230} toX={244} y={110} tone="brand" />
      <Block x={246} y={86} width={102} height={48} tone="email" title="Amazon SES" detail="delivers" />
      <text className="cs-g-toned" data-tone="waiting" x={114} y={158}>throttled: retried later</text>
    </Canvas>
  );
}

const CHANNELS_THAT_SKIP = ["Newsletter", "Sales email", "Every other channel"];
const SKIPPED_CHANNEL_Y = [98, 130, 162];

export function HealthAndSuppression() {
  return (
    <Canvas label="A bounce or complaint from Amazon SES updates mailbox health live and adds the person to one suppression list, so the newsletter, sales email and every other channel skip them.">
      <Block x={12} y={20} width={150} height={40} tone="error" title="Bounce · complaint" detail="from Amazon SES" />
      <Arrow fromX={162} toX={186} y={40} tone="error" />
      <Block x={188} y={20} width={160} height={40} tone="brand" title="Mailbox health" detail="updates live" />
      <line className="cs-g-wire" x1={87} y1={60} x2={87} y2={110} />
      <Block x={12} y={110} width={150} height={40} tone="error" title="Suppression list" detail="one for every channel" />
      <line className="cs-g-wire" x1={162} y1={130} x2={176} y2={130} />
      <line className="cs-g-wire" x1={176} y1={SKIPPED_CHANNEL_Y[0]} x2={176} y2={SKIPPED_CHANNEL_Y[2]} />
      {CHANNELS_THAT_SKIP.map((channel, index) => (
        <g key={channel}>
          <line className="cs-g-wire" x1={176} y1={SKIPPED_CHANNEL_Y[index]} x2={188} y2={SKIPPED_CHANNEL_Y[index]} />
          <Block x={188} y={SKIPPED_CHANNEL_Y[index] - 13} width={160} height={26} isOff title={channel} />
        </g>
      ))}
      <text className="cs-g-toned" data-tone="error" x={188} y={196}>skipped everywhere</text>
    </Canvas>
  );
}
