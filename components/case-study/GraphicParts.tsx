import type { ReactNode } from "react";

// The shapes every step diagram is drawn with. All diagrams share one canvas size and the theme's colours (case-study.css › .cs-g).
export type Tone = "brand" | "email" | "linkedin" | "whatsapp" | "sms" | "voice" | "dialer" | "success" | "error" | "waiting" | "quiet";

const CANVAS = "0 0 360 220";
export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Canvas({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="cs-g" viewBox={CANVAS} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

export function Person({ x, y, tone = "quiet" }: { x: number; y: number; tone?: Tone }) {
  return (
    <g className="cs-g-person" data-tone={tone} transform={`translate(${x} ${y})`}>
      <circle cy={-5} r={5} />
      <path d="M-9 11a9 9 0 0 1 18 0z" />
    </g>
  );
}

type BlockProps = { x: number; y: number; width: number; height?: number; tone?: Tone; isOff?: boolean; title: string; detail?: string };

/** A labelled box. `isOff` draws it dashed and empty: the thing is switched off or skipped. */
export function Block({ x, y, width, height = 36, tone = "quiet", isOff, title, detail }: BlockProps) {
  const titleBaseline = detail ? y + height / 2 - 2 : y + height / 2 + 4;
  return (
    <g className="cs-g-block" data-tone={tone} data-off={isOff}>
      <rect x={x} y={y} width={width} height={height} rx={8} />
      <text className="cs-g-title" x={x + 10} y={titleBaseline}>{title}</text>
      {detail && <text x={x + 10} y={y + height / 2 + 11}>{detail}</text>}
    </g>
  );
}

/** A horizontal arrow; it points left when `toX` is smaller than `fromX`. */
export function Arrow({ fromX, toX, y, tone = "quiet" }: { fromX: number; toX: number; y: number; tone?: Tone }) {
  const headBaseX = toX > fromX ? toX - 6 : toX + 6;
  return (
    <g className="cs-g-arrow" data-tone={tone}>
      <line x1={fromX} y1={y} x2={headBaseX} y2={y} />
      <polygon points={`${toX},${y} ${headBaseX},${y - 3.5} ${headBaseX},${y + 3.5}`} />
    </g>
  );
}

export function Heading({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <text className="cs-g-heading" x={x} y={y}>{children}</text>;
}

/** The seven days of the week in a row; the days in `daysOn` are lit, the rest are dashed. */
export function WeekRow({ y, daysOn }: { y: number; daysOn: string[] }) {
  return (
    <>
      {WEEK_DAYS.map((day, index) => {
        const isOn = daysOn.includes(day);
        return (
          <g key={day} className="cs-g-block" data-tone={isOn ? "brand" : "quiet"} data-off={!isOn}>
            <rect x={16 + index * 47} y={y} width={41} height={28} rx={7} />
            <text className="cs-g-title" x={36.5 + index * 47} y={y + 18} textAnchor="middle">{day}</text>
          </g>
        );
      })}
    </>
  );
}
