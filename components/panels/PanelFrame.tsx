import type { CSSProperties, ReactNode } from "react";
import { BeltPills } from "@/components/belt/BeltPills";
import StatIcon, { type StatKind } from "@/components/StatIcon";
import type { Belt } from "@/components/belt/useBelt";
import "./panels.css";

export type BeltStep = { pill: string; caption: string };
export type Highlight = { value: string; label: string; icon: StatKind };

type PanelFrameProps = {
  /** A smaller card for the "Other things I've built" rail: no scroll reveal (the rail moves it). */
  isCompact?: boolean;
  /** The product's own name. Never the company: companies live on the Experience cards. */
  name: string;
  title: string;
  /** One line, 20 words at most. The longer story lives in the case-study modal. */
  pitch: string;
  /** The case study this panel opens (#work/<slug>). */
  slug: string;
  highlights?: Highlight[];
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
    <article
      className={props.isCompact ? "card pn-panel belt-zone" : "card reveal pn-panel belt-zone"}
      data-compact={props.isCompact}
    >
      <div className="pn-layout" data-layout={props.isLiveDiagram ? "stacked" : "split"}>
        <div className="pn-intro">
          <div className="pn-head">
            <span className="pn-name">{props.name}</span>
          </div>
          <div className="pn-story">
            <h3 className="pn-title">{props.title}</h3>
            <p className="pn-pitch">{props.pitch}</p>
          </div>
          <div className="pn-side">
            {props.highlights && (
              <ul className="pn-highlights">
                {props.highlights.map((highlight) => (
                  <li key={highlight.label}>
                    <strong>
                      <StatIcon kind={highlight.icon} />
                      {highlight.value}
                    </strong>
                    <span>{highlight.label}</span>
                  </li>
                ))}
              </ul>
            )}
            <a className="pn-more" href={`#work/${props.slug}`} aria-haspopup="dialog" aria-label={`See how it works: ${props.title}`}>
              See how it works <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="pn-demo">
          <BeltPills belt={belt} labels={steps.map((step) => step.pill)} groupLabel={`${props.title}: what it does`} />
          {/* On phones this is its own card: the caption and the graphic it explains. */}
          <div className="pn-graphic">
            <div className="pn-captions">
              <SceneStack activeIndex={belt.activeIndex} scenes={steps.map((step) => step.caption)} />
            </div>
            <div className="pn-stage" data-bare={props.isLiveDiagram} aria-hidden={props.isLiveDiagram ? undefined : true}>
              {props.children}
              <span className="pn-illustrative">{props.isLiveDiagram ? "simulation · illustrative numbers" : "illustrative"}</span>
            </div>
          </div>
        </div>
      </div>
      {props.footer}
    </article>
  );
}
