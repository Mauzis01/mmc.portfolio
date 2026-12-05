"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { STACK_LAYERS, STACK_PRODUCTS, type StackProduct, type StackTool } from "@/app/content";
import "./stack-reel.css";

const LAYERS: readonly { layer: string; tools: readonly StackTool[] }[] = STACK_LAYERS;
const TOOLS = LAYERS.flatMap((row) => row.tools);

// Files in public/logos/stack: simple-icons (CC0) where one exists, otherwise a lettermark in the same style.
// Colours are the brand's own (simple-icons `hex`). Black, white and near-black brands carry none, so they take the theme's text colour and stay visible on any palette.
const LOGOS: Record<StackTool, { file: string; colour?: string }> = {
  "TypeScript": { file: "typescript", colour: "#3178C6" },
  "Python": { file: "python", colour: "#3776AB" },
  "Go": { file: "go", colour: "#00ADD8" },
  "SQL": { file: "sql" },
  "Next.js": { file: "nextdotjs" },
  "React": { file: "react", colour: "#61DAFB" },
  "Redux / RTK": { file: "redux", colour: "#764ABC" },
  "Tailwind": { file: "tailwindcss", colour: "#06B6D4" },
  "shadcn/ui": { file: "shadcnui" },
  "SCSS": { file: "sass", colour: "#CC6699" },
  "Storybook": { file: "storybook", colour: "#FF4785" },
  "Chrome extensions": { file: "googlechrome", colour: "#4285F4" },
  "Node / Express": { file: "nodedotjs", colour: "#5FA04E" },
  "NestJS": { file: "nestjs", colour: "#E0234E" },
  "FastAPI": { file: "fastapi", colour: "#009688" },
  "Flask": { file: "flask", colour: "#3BABC3" },
  "Go Chi / Fiber": { file: "go-chi-fiber", colour: "#00ADD8" },
  "Prisma": { file: "prisma" },
  "Zod": { file: "zod", colour: "#408AFF" },
  "PostgreSQL": { file: "postgresql", colour: "#4169E1" },
  "DynamoDB": { file: "amazondynamodb", colour: "#4053D6" },
  "Redis": { file: "redis", colour: "#FF4438" },
  "BullMQ": { file: "bullmq" },
  "Celery": { file: "celery", colour: "#37814A" },
  "Temporal": { file: "temporal" },
  "LLM APIs": { file: "llm-apis" },
  "LangChain": { file: "langchain", colour: "#7FC8FF" },
  "Ollama": { file: "ollama" },
  "FAISS": { file: "faiss", colour: "#0467DF" },
  "Agentic workflows": { file: "agentic-workflows" },
  "LiveKit": { file: "livekit" },
  "Twilio": { file: "twilio", colour: "#F22F46" },
  "AWS": { file: "amazonwebservices", colour: "#FF9900" },
  "Docker": { file: "docker", colour: "#6172FF" },
  "Kubernetes": { file: "kubernetes", colour: "#326CE5" },
  "Grafana LGTM": { file: "grafana", colour: "#F46800" },
  "OpenTelemetry": { file: "opentelemetry" },
  "Stripe": { file: "stripe", colour: "#635BFF" },
  "CleverTap": { file: "clevertap" },
  "Mixpanel": { file: "mixpanel", colour: "#7856FF" },
  "Unipile": { file: "unipile" },
};

type Point = { x: number; y: number };
/** A laser leaving its source: which way it points (degrees) and how far it reaches (px). */
type Beam = { angle: number; reach: number };
/** One picked tool: first the laser aims at where the tool sits, then it reels the tool into its dock slot. */
type Link = { tool: StackTool; sourceFromRestingSpot: Point; aim: Beam; reel: Beam; dockSlot: Point };
/** A layer's name over its row of the dock, measured down from the dock's top. */
type DockLabel = { layer: string; top: number };
type Selection = { product: StackProduct; laserSource: Point; isReeledIn: boolean; links: Link[]; dockLabels: DockLabel[]; dockHeight: number };
/** Where picked tools gather, one labelled row per layer. stack-reel.css places it for each screen width and says how wide a slot is and how big a held tool grows. */
type Dock = { left: number; top: number; width: number; height: number; slotWidth: number; heldScale: number };
type DockPlan = { slots: Map<StackTool, Point>; labels: DockLabel[]; height: number };

// The cloud's loose map. Each letter is one spot and a layer's tools take that layer's spots in reading order, so a layer stays together
// without any box around it. A dot is a gap. Narrow screens get a taller, thinner map; stack-reel.css picks which one shows.
const REGION_LETTERS = "LFBDACI"; // In STACK_LAYERS order: Languages, Frontend, Backend, Data & queues, AI & voice, Cloud & ops, Integrations.
const WIDE_CLOUD_MAP = ["FFFLLB", "FFFLLB", "FFDDBB", "AADDBB", "AADDBC", "AAIICC", "AII.CC"];
const NARROW_CLOUD_MAP = ["LLFFF", "LLFFF", "BBBFF", "BBDD.", "BBDDA", "I.DDA", "IIAAA", "ICCAA", ".CCC."];

/** A repeatable number between -range and +range, so the cloud looks scattered but renders the same on server and client. */
function scatter(index: number, seed: number, range: number): number {
  return (((index * seed) % 11) / 5 - 1) * range;
}

/** Where a tool floats on a cloud map (as a share of the cloud) and when its drift starts. Odd columns sit half a row lower so names never meet.
    Neighbours start their drift a moment apart, so the whole cloud sways like one wave and no tool swings into the next. */
function restingSpot(tool: StackTool, cloudMap: string[]): { x: string; y: string; driftDelay: string } {
  const layerIndex = LAYERS.findIndex((layer) => layer.tools.includes(tool));
  const layerSpots = cloudMap.flatMap((line, row) =>
    Array.from(line, (letter, column) => ({ letter, row, column })).filter((spot) => spot.letter === REGION_LETTERS[layerIndex]),
  );
  const spot = layerSpots[LAYERS[layerIndex].tools.indexOf(tool)];
  if (!spot) throw new Error(`The cloud map has no spot for ${tool}. Add a "${REGION_LETTERS[layerIndex]}" to it.`);

  const toolIndex = TOOLS.indexOf(tool);
  const row = spot.row + (spot.column % 2) / 2;
  return {
    x: `${((spot.column + 0.5) / cloudMap[0].length) * 100 + scatter(toolIndex, 7, 1)}%`,
    y: `${((row + 0.5) / (cloudMap.length + 0.5)) * 100 + scatter(toolIndex, 3, 0.75)}%`,
    driftDelay: `${-(spot.column * 0.7 + row * 1.1)}s`,
  };
}

function restingStyle(tool: StackTool): CSSProperties {
  const wideSpot = restingSpot(tool, WIDE_CLOUD_MAP);
  const narrowSpot = restingSpot(tool, NARROW_CLOUD_MAP);
  return {
    "--spot-x": wideSpot.x,
    "--spot-y": wideSpot.y,
    "--drift-delay": wideSpot.driftDelay,
    "--narrow-spot-x": narrowSpot.x,
    "--narrow-spot-y": narrowSpot.y,
    "--narrow-drift-delay": narrowSpot.driftDelay,
  } as CSSProperties;
}

const RESTING_STYLES = TOOLS.map(restingStyle);

// Slabs of one company sit together on the arc, with a gap before the next company's. Each product gets its company's place in line (0, 1, 2…).
const COMPANY_GAP_IN_SEATS = 0.6;
const COMPANY_ORDER = STACK_PRODUCTS.map((_, index) => new Set(STACK_PRODUCTS.slice(0, index + 1).map((product) => product.company)).size - 1);
const SEATS = STACK_PRODUCTS.map((_, index) => index + COMPANY_ORDER[index] * COMPANY_GAP_IN_SEATS);
const MIDDLE_SEAT = SEATS[SEATS.length - 1] / 2;

function beamBetween(from: Point, to: Point): Beam {
  return {
    angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
    reach: Math.hypot(to.x - from.x, to.y - from.y),
  };
}

const DOCK_LABEL_HEIGHT = 18;
const DOCK_ROW_GAP = 6;
// A tool's point sits this far below the top of its body (stack-reel.css hangs the body there).
const TOOL_POINT_DROP = 22;

/** Lays the picked tools out as a small architecture diagram: one labelled row per layer, in layer order. A row too long for the dock wraps. */
function planDock(bodyHeights: Map<StackTool, number>, dock: Dock): DockPlan {
  const slotsAcross = Math.max(1, Math.floor(dock.width / dock.slotWidth));
  const slots = new Map<StackTool, Point>();
  const labels: DockLabel[] = [];
  let height = 0;
  for (const { layer, tools } of LAYERS) {
    const layerTools = tools.filter((tool) => bodyHeights.has(tool));
    if (layerTools.length === 0) continue;
    labels.push({ layer, top: height });
    height += DOCK_LABEL_HEIGHT;
    for (let first = 0; first < layerTools.length; first += slotsAcross) {
      const line = layerTools.slice(first, first + slotsAcross);
      line.forEach((tool, slot) => slots.set(tool, { x: dock.left + (slot + 0.5) * dock.slotWidth, y: dock.top + height + TOOL_POINT_DROP * dock.heldScale }));
      height += Math.max(...line.map((tool) => bodyHeights.get(tool)!)) * dock.heldScale + DOCK_ROW_GAP;
    }
  }
  // A dock taller than its diagram (the side layout) holds the diagram in its middle.
  const spare = Math.max(0, (dock.height - height) / 2);
  return {
    slots: new Map(Array.from(slots, ([tool, slot]) => [tool, { x: slot.x, y: slot.y + spare }])),
    labels: labels.map((label) => ({ layer: label.layer, top: label.top + spare })),
    height,
  };
}

/** A tool already reeled in by the previous product is picked up from its dock slot, not from the cloud. */
function whereToolSits(tool: StackTool, restingSpot: Point, previous: Selection | null): Point {
  const previousLink = previous?.isReeledIn ? previous.links.find((link) => link.tool === tool) : undefined;
  return previousLink ? previousLink.dockSlot : restingSpot;
}

function measureDock(stage: HTMLElement): Dock {
  const dock = stage.querySelector<HTMLElement>(".reel-dock")!;
  const dockStyle = getComputedStyle(dock);
  return {
    left: dock.offsetLeft, top: dock.offsetTop, width: dock.offsetWidth, height: dock.offsetHeight,
    slotWidth: Number(dockStyle.getPropertyValue("--dock-slot-width")),
    heldScale: Number(dockStyle.getPropertyValue("--held-scale")),
  };
}

/** Measures the laser source, the dock and the tools once (layout positions, so drift and travel don't skew them) and aims a laser at each tool. */
function aimLasers(stage: HTMLElement, product: StackProduct, previous: Selection | null): Selection {
  // Narrow screens fire from the emitter on top of the arc; wide screens hide the emitter and fire from the slab's own tip.
  const emitter = stage.querySelector<HTMLElement>(".reel-emitter")!;
  const isArcOnTop = emitter.offsetParent !== null;
  const source = isArcOnTop ? emitter : stage.querySelectorAll(".reel-slab-tip")[STACK_PRODUCTS.indexOf(product)];
  const stageBox = stage.getBoundingClientRect();
  const sourceBox = source.getBoundingClientRect();
  const laserSource = { x: sourceBox.x + sourceBox.width / 2 - stageBox.x, y: sourceBox.y + sourceBox.height / 2 - stageBox.y };

  const cloud = stage.querySelector<HTMLElement>(".reel-cloud")!;
  const elementOf = (tool: StackTool) => cloud.children[TOOLS.indexOf(tool)] as HTMLElement;
  const bodyHeights = new Map(product.tools.map((tool) => [tool, (elementOf(tool).firstElementChild as HTMLElement).offsetHeight]));
  const plan = planDock(bodyHeights, measureDock(stage));
  // With the arc on top, the cloud slides down by the diagram's height to make room for it (stack-reel.css), so tools are picked up from there.
  const cloudDrop = isArcOnTop ? plan.height : 0;

  const links = Array.from(plan.slots, ([tool, dockSlot]) => {
    const element = elementOf(tool);
    const restingSpot = { x: cloud.offsetLeft + element.offsetLeft, y: cloud.offsetTop + element.offsetTop + cloudDrop };
    return {
      tool,
      sourceFromRestingSpot: { x: laserSource.x - restingSpot.x, y: laserSource.y - restingSpot.y },
      aim: beamBetween(laserSource, whereToolSits(tool, restingSpot, previous)),
      reel: beamBetween(laserSource, dockSlot),
      dockSlot,
    };
  });

  // With reduced motion nothing travels: the tools are simply shown in their rows.
  const isReeledIn = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return { product, laserSource, isReeledIn, links, dockLabels: plan.labels, dockHeight: plan.height };
}

/** The tool and its laser read the same angle and reach, so the laser's end stays on the tool for the whole trip. */
function beamStyle(link: Link, order: number, isReeledIn: boolean): Record<string, number> {
  const beam = isReeledIn ? link.reel : link.aim;
  return { "--angle": beam.angle, "--reach": beam.reach, "--order": order };
}

const ARROW_KEY_STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

function moveFocusAlongArc(event: KeyboardEvent<HTMLOListElement>) {
  const step = ARROW_KEY_STEP[event.key];
  if (!step) return;
  const slabs = Array.from(event.currentTarget.querySelectorAll("button"));
  const nextSlab = slabs[slabs.indexOf(event.target as HTMLButtonElement) + step];
  if (!nextSlab) return;
  event.preventDefault();
  nextSlab.focus();
}

function toolReelState(selection: Selection | null, link: Link | undefined) {
  if (!selection) return undefined;
  if (!link) return "back";
  return selection.isReeledIn ? "held" : "aiming";
}

/** Products sit on an arc; picking one fires a laser at each tool it was built with and reels those tools out of the cloud into a diagram of its layers. */
export default function StackReel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  // The observers are set up once, so they read the latest selection from here.
  const selectionRef = useRef(selection);
  useEffect(() => { selectionRef.current = selection; });

  useEffect(() => {
    const stage = stageRef.current!;
    // Tool spots are shares of the stage, so a new stage width needs a fresh measure. Tools stay where they are held.
    // Only the width counts: on narrow screens picking a product changes the stage's height.
    let measuredWidth = stage.offsetWidth;
    const resizeObserver = new ResizeObserver(() => {
      const current = selectionRef.current;
      if (stage.offsetWidth === measuredWidth) return;
      measuredWidth = stage.offsetWidth;
      if (current) setSelection({ ...aimLasers(stage, current.product, null), isReeledIn: current.isReeledIn });
    });
    resizeObserver.observe(stage);
    // The first time the stage scrolls into view, the first product reels its tools in, so nobody has to guess what the arc does.
    const firstViewObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      firstViewObserver.disconnect();
      setSelection((current) => current ?? aimLasers(stage, STACK_PRODUCTS[0], null));
    }, { threshold: 0.25 });
    firstViewObserver.observe(stage);
    return () => { resizeObserver.disconnect(); firstViewObserver.disconnect(); };
  }, []);

  function pickOrRelease(product: StackProduct, slab: HTMLElement) {
    // On narrow screens the slabs swipe sideways; the picked one slides over the emitter.
    slab.scrollIntoView({ inline: "center", block: "nearest" });
    setSelection(selection?.product === product ? null : aimLasers(stageRef.current!, product, selection));
  }

  // The first laser to finish drawing starts the reel-in.
  function reelToolsIn() {
    setSelection((current) => (current && !current.isReeledIn ? { ...current, isReeledIn: true } : current));
  }

  return (
    <div
      className="reel"
      ref={stageRef}
      data-reeled-in={selection?.isReeledIn}
      style={{ "--dock-height": selection?.dockHeight } as CSSProperties}
      onKeyDown={(event) => event.key === "Escape" && setSelection(null)}
    >
      <div className="reel-arc" aria-hidden="true" />
      <i className="reel-emitter" aria-hidden="true" />

      <div className="reel-lasers" aria-hidden="true" onAnimationEnd={reelToolsIn}>
        {selection?.links.map((link, order) => (
          <i
            key={`${selection.product.name}:${link.tool}`}
            className="reel-laser"
            style={{ "--source-x": selection.laserSource.x, "--source-y": selection.laserSource.y, ...beamStyle(link, order, selection.isReeledIn) } as CSSProperties}
          >
            <i />
          </i>
        ))}
      </div>

      <div className="reel-dock" aria-hidden="true">
        {selection?.dockLabels.map((label) => (
          <span key={label.layer} className="reel-dock-label mono" style={{ "--row-top": label.top } as CSSProperties}>{label.layer}</span>
        ))}
      </div>

      <ol className="reel-slabs" aria-label="Products" onKeyDown={moveFocusAlongArc}>
        {STACK_PRODUCTS.map((product, index) => (
          <li
            key={product.name}
            className="reel-seat"
            data-starts-company={index > 0 && COMPANY_ORDER[index] !== COMPANY_ORDER[index - 1]}
            style={{ "--seat": SEATS[index] - MIDDLE_SEAT } as CSSProperties}
          >
            <button type="button" className="reel-slab on-surface" aria-pressed={product === selection?.product} onClick={(event) => pickOrRelease(product, event.currentTarget)}>
              <b>{product.name}</b>
              <span className="mono">{product.company}</span>
              <i className="reel-slab-tip" />
            </button>
          </li>
        ))}
      </ol>

      <ul className="reel-cloud" role="list" aria-label="Tools">
        {TOOLS.map((tool, index) => {
          const order = selection ? selection.links.findIndex((link) => link.tool === tool) : -1;
          const link = selection?.links[order];
          const reelState = toolReelState(selection, link);
          const travelStyle = link && {
            "--source-x": link.sourceFromRestingSpot.x,
            "--source-y": link.sourceFromRestingSpot.y,
            ...beamStyle(link, order, selection!.isReeledIn),
          };
          const logo = LOGOS[tool];
          return (
            <li key={tool} className="reel-tool" data-reel={reelState} style={{ ...RESTING_STYLES[index], ...travelStyle }}>
              <span className="reel-tool-body">
                <span className="reel-logo on-surface" aria-hidden="true" style={{ "--logo": `url(/logos/stack/${logo.file}.svg)`, "--logo-colour": logo.colour } as CSSProperties} />
                <span className="reel-tool-name">{tool}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="reel-announce" aria-live="polite">
        {selection && `${selection.product.name}: built with ${selection.product.tools.join(", ")}.`}
      </p>
    </div>
  );
}
