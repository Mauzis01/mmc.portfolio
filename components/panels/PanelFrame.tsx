import type { CSSProperties, ReactNode } from "react";
import { BeltPills } from "@/components/belt/BeltPills";
import type { Belt } from "@/components/belt/useBelt";
import "./panels.css";

export type BeltStep = { pill: string; caption: string };
export type Highlight = { value: string; label: string };

type PanelFrameProps = {
  /** Which theme colour this product owns. */
  accent: "brand" | "secondary" | "voice" | "dialer";
  isHeadline?: boolean;
  company: string;
  title: string;
  pitch: string;
  myRole?: string;
  visitUrl?: string;
  highlights?: Highlight[];
  pointsLabel?: string;
  points?: string[];
  steps: BeltStep[];
  belt: Belt;
  /** The stage is a real, labelled diagram rather than a mock screen: no frame, and screen readers may read it. */
  isLiveDiagram?: boolean;
  children: ReactNode;
  footer?: ReactNode;
};

/** Stagger for `.pn-rise` items inside a scene. */
export function riseOrder(order: number): CSSProperties {
  return { "--order": order } as CSSProperties;
}

/** All scenes share one grid cell, so the stage keeps the height of its tallest scene and never jumps. */
export function SceneStack({ activeIndex, scenes }: { activeIndex: number; scenes: ReactNode[] }) {
  return (
    <div className="pn-scenes">
      {scenes.map((scene, index) => (
        <div key={index} className="pn-scene" data-active={index === activeIndex}>
          {scene}
        </div>
      ))}
    </div>
  );
}

export function PanelFrame(props: PanelFrameProps) {
  const { belt, steps } = props;
  return (
    <article className="card reveal pn-panel belt-zone" data-accent={props.accent} data-headline={props.isHeadline}>
      <div className="pn-layout" data-layout={props.isLiveDiagram ? "stacked" : "split"}>
        <div className="pn-intro">
          <div className="pn-head">
            <span className="pn-company">{props.company}</span>
            {props.visitUrl && (
              <a
                className="pn-visit"
                href={props.visitUrl}
                target="_blank"
                rel="noopener"
                aria-label={`Visit ${new URL(props.visitUrl).hostname} (opens in a new tab)`}
              >
                Visit ↗
              </a>
            )}
          </div>
          <h3 className="pn-title">{props.title}</h3>
          <p className="pn-pitch">{props.pitch}</p>
          {props.myRole && <p className="pn-role">{props.myRole}</p>}
          {props.highlights && (
            <ul className="pn-highlights">
              {props.highlights.map((highlight) => (
                <li key={highlight.label}>
                  <strong>{highlight.value}</strong>
                  <span>{highlight.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pn-demo">
          <BeltPills belt={belt} labels={steps.map((step) => step.pill)} groupLabel={`${props.title}: what it does`} />
          <div className="pn-captions">
            <SceneStack activeIndex={belt.activeIndex} scenes={steps.map((step) => step.caption)} />
          </div>
          <div className="pn-stage" data-bare={props.isLiveDiagram} aria-hidden={props.isLiveDiagram ? undefined : true}>
            {props.children}
            {!props.isLiveDiagram && <span className="pn-illustrative">illustrative</span>}
          </div>
        </div>

        {props.points && (
          <div className="pn-points">
            <span className="pn-points-label">{props.pointsLabel}</span>
            <div className="chips">
              {props.points.map((point) => (
                <span key={point} className="chip">
                  {point}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      {props.footer}
    </article>
  );
}
