"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { STACK_LAYERS, STACK_PRODUCTS, type StackProduct, type StackTool } from "@/app/content";
import "./stack-reel.css";

const LAYERS: readonly { tools: readonly StackTool[] }[] = STACK_LAYERS;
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
type Selection = { product: StackProduct; laserSource: Point; isReeledIn: boolean; links: Link[] };
type RestingTool = { tool: StackTool; restingSpot: Point };
/** Where picked tools gather. stack-reel.css places it for each screen width and says how many columns it has and how far each slot drops. */
type Dock = { left: number; top: number; width: number; height: number; columns: number; slotDrop: number };

// On narrow screens the cloud has fewer columns and less scatter, so names keep their room; stack-reel.css picks which set of spots to use.
const WIDE_CLOUD = { columns: 6, scatterShare: 1 };
const NARROW_CLOUD = { columns: 5, scatterShare: 0.5 };

/** A repeatable number between -range and +range, so the cloud looks scattered but renders the same on server and client. */
function scatter(index: number, seed: number, range: number): number {
  return (((index * seed) % 11) / 5 - 1) * range;
}

/** Where a tool floats in the cloud, as a share of the cloud. Odd columns sit half a row lower so long names never meet. */
function restingSpot(index: number, { columns, scatterShare }: typeof WIDE_CLOUD): { x: string; y: string } {
  const rows = Math.ceil(TOOLS.length / columns) + 0.5;
  const column = index % columns;
  const row = Math.floor(index / columns) + (column % 2) / 2;
  return {
    x: `${((column + 0.5) / columns) * 100 + scatter(index, 7, 2 * scatterShare)}%`,
    y: `${((row + 0.5) / rows) * 100 + scatter(index, 3, 1.5 * scatterShare)}%`,
  };
}

/** Where a tool floats when nothing is picked, and its own drift. */
function restingStyle(index: number): CSSProperties {
  const wideSpot = restingSpot(index, WIDE_CLOUD);
  const narrowSpot = restingSpot(index, NARROW_CLOUD);
  return {
    "--spot-x": wideSpot.x,
    "--spot-y": wideSpot.y,
    "--narrow-spot-x": narrowSpot.x,
    "--narrow-spot-y": narrowSpot.y,
    "--drift-ax": `${scatter(index, 5, 9)}px`,
    "--drift-ay": `${scatter(index, 9, 7)}px`,
    "--drift-bx": `${scatter(index, 2, 8)}px`,
    "--drift-by": `${scatter(index, 13, 9)}px`,
    "--drift-seconds": `${10 + ((index * 7) % 11)}s`,
    "--drift-delay": `${-((index * 5) % 19)}s`,
  } as CSSProperties;
}

const RESTING_STYLES = TOOLS.map((_, index) => restingStyle(index));

function beamBetween(from: Point, to: Point): Beam {
  return {
    angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
    reach: Math.hypot(to.x - from.x, to.y - from.y),
  };
}

/** Each slot sits one drop lower than the last and steps across the columns, so a laser to a far slot passes between the nearer tools. */
function dockSlots(toolCount: number, dock: Dock): Point[] {
  const firstSlotY = dock.top + dock.height / 2 - ((toolCount - 1) * dock.slotDrop) / 2;
  return Array.from({ length: toolCount }, (_, slot) => ({
    x: dock.left + (((slot % dock.columns) + 0.5) * dock.width) / dock.columns,
    y: firstSlotY + slot * dock.slotDrop,
  }));
}

/** A tool already reeled in by the previous product is picked up from its dock slot, not from the cloud. */
function whereToolSits(resting: RestingTool, previous: Selection | null): Point {
  const previousLink = previous?.isReeledIn ? previous.links.find((link) => link.tool === resting.tool) : undefined;
  return previousLink ? previousLink.dockSlot : resting.restingSpot;
}

/** Top tools in the cloud take the top dock slots, so the lasers fan out instead of crossing. */
function linkToolsToSource(laserSource: Point, pickedTools: RestingTool[], dock: Dock, previous: Selection | null): Link[] {
  const topToBottom = [...pickedTools].sort((a, b) => a.restingSpot.y - b.restingSpot.y);
  const slots = dockSlots(topToBottom.length, dock);
  return topToBottom.map((resting, order) => ({
    tool: resting.tool,
    sourceFromRestingSpot: { x: laserSource.x - resting.restingSpot.x, y: laserSource.y - resting.restingSpot.y },
    aim: beamBetween(laserSource, whereToolSits(resting, previous)),
    reel: beamBetween(laserSource, slots[order]),
    dockSlot: slots[order],
  }));
}

function measureDock(stage: HTMLElement): Dock {
  const dock = stage.querySelector<HTMLElement>(".reel-dock")!;
  const dockStyle = getComputedStyle(dock);
  return {
    left: dock.offsetLeft, top: dock.offsetTop, width: dock.offsetWidth, height: dock.offsetHeight,
    columns: Number(dockStyle.getPropertyValue("--dock-columns")),
    slotDrop: Number(dockStyle.getPropertyValue("--dock-slot-drop")),
  };
}

/** Measures the laser source, the dock and the tools once (layout positions, so drift and travel don't skew them) and aims a laser at each tool. */
function aimLasers(stage: HTMLElement, product: StackProduct, previous: Selection | null): Selection {
  // Narrow screens fire from the emitter on top of the arc; wide screens hide the emitter and fire from the slab's own tip.
  const emitter = stage.querySelector<HTMLElement>(".reel-emitter")!;
  const source = emitter.offsetParent ? emitter : stage.querySelectorAll(".reel-slab-tip")[STACK_PRODUCTS.indexOf(product)];
  const stageBox = stage.getBoundingClientRect();
  const sourceBox = source.getBoundingClientRect();
  const laserSource = { x: sourceBox.x + sourceBox.width / 2 - stageBox.x, y: sourceBox.y + sourceBox.height / 2 - stageBox.y };

  const cloud = stage.querySelector<HTMLElement>(".reel-cloud")!;
  const toolElements = Array.from(cloud.children) as HTMLElement[];
  const pickedTools = product.tools.map((tool) => {
    const element = toolElements[TOOLS.indexOf(tool)];
    return { tool, restingSpot: { x: cloud.offsetLeft + element.offsetLeft, y: cloud.offsetTop + element.offsetTop } };
  });

  return { product, laserSource, isReeledIn: false, links: linkToolsToSource(laserSource, pickedTools, measureDock(stage), previous) };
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

/** Products sit on an arc; picking one fires a laser at each tool it was built with and reels those tools out of the cloud. */
export default function StackReel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  // The observers are set up once, so they read the latest selection from here.
  const selectionRef = useRef(selection);
  useEffect(() => { selectionRef.current = selection; });

  useEffect(() => {
    const stage = stageRef.current!;
    // Tool spots are percentages of the stage, so a new stage width needs a fresh measure. Tools stay where they are held.
    const resizeObserver = new ResizeObserver(() => {
      const current = selectionRef.current;
      if (!current) return;
      setSelection({ ...aimLasers(stage, current.product, null), isReeledIn: current.isReeledIn });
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

  // The first laser to finish drawing starts the reel-in. Under reduced motion it never fires, so tools stay put with still lines.
  function reelToolsIn() {
    setSelection((current) => (current && !current.isReeledIn ? { ...current, isReeledIn: true } : current));
  }

  return (
    <div className="reel" ref={stageRef} onKeyDown={(event) => event.key === "Escape" && setSelection(null)}>
      <div className="reel-arc" aria-hidden="true" />
      <i className="reel-emitter" aria-hidden="true" />
      <p className="reel-dock mono" aria-hidden="true">Tools reel in here.</p>

      <div className="reel-lasers" aria-hidden="true" data-reeled-in={selection?.isReeledIn} onAnimationEnd={reelToolsIn}>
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

      <ol className="reel-slabs" aria-label="Products" onKeyDown={moveFocusAlongArc}>
        {STACK_PRODUCTS.map((product, index) => (
          <li key={product.name} className="reel-seat" style={{ "--seat": index - (STACK_PRODUCTS.length - 1) / 2 } as CSSProperties}>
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
