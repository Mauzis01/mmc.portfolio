"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { STACK_LAYERS, STACK_PRODUCTS, type StackProduct, type StackTool } from "@/app/content";
import "./stack-reel.css";

const LAYERS: readonly { tools: readonly StackTool[] }[] = STACK_LAYERS;
const TOOLS = LAYERS.flatMap((row) => row.tools);

// Files in public/logos/stack: simple-icons (CC0) where one exists, otherwise a lettermark in the same style.
const LOGO_FILE: Record<StackTool, string> = {
  "TypeScript": "typescript", "Python": "python", "Go": "go", "SQL": "sql",
  "Next.js": "nextdotjs", "React": "react", "Redux / RTK": "redux", "Tailwind": "tailwindcss", "shadcn/ui": "shadcnui",
  "SCSS": "sass", "Storybook": "storybook", "Chrome extensions": "googlechrome",
  "Node / Express": "nodedotjs", "NestJS": "nestjs", "FastAPI": "fastapi", "Flask": "flask", "Go Chi / Fiber": "go-chi-fiber",
  "Prisma": "prisma", "Zod": "zod",
  "PostgreSQL": "postgresql", "DynamoDB": "amazondynamodb", "Redis": "redis", "BullMQ": "bullmq", "Celery": "celery", "Temporal": "temporal",
  "LLM APIs": "llm-apis", "LangChain": "langchain", "Ollama": "ollama", "FAISS": "faiss", "Agentic workflows": "agentic-workflows",
  "LiveKit": "livekit", "Twilio": "twilio",
  "AWS": "amazonwebservices", "Docker": "docker", "Kubernetes": "kubernetes", "Grafana LGTM": "grafana", "OpenTelemetry": "opentelemetry",
  "Stripe": "stripe", "CleverTap": "clevertap", "Mixpanel": "mixpanel", "Unipile": "unipile",
};

type Point = { x: number; y: number };
/** A laser leaving a slab: which way it points (degrees) and how far it reaches (px). */
type Beam = { angle: number; reach: number };
/** One picked tool: first the laser aims at where the tool sits, then it reels the tool into its focus slot. */
type Link = { tool: StackTool; slabFromRestingSpot: Point; aim: Beam; reel: Beam; focusSlot: Point };
type Selection = { product: StackProduct; slabTip: Point; isReeledIn: boolean; links: Link[] };
type RestingTool = { tool: StackTool; restingSpot: Point };

// The focus cluster sits between the arc and the cloud (px from the stage's left edge; stack-reel.css starts the cloud after it).
// Slots zigzag down two columns, so a laser to the far column passes between the tools of the near one.
const FOCUS_COLUMNS = [460, 605];
const FOCUS_SLOT_DROP = 46;

const CLOUD_COLUMNS = 6;
const CLOUD_ROWS = 7.5;

/** A repeatable number between -range and +range, so the cloud looks scattered but renders the same on server and client. */
function scatter(index: number, seed: number, range: number): number {
  return (((index * seed) % 11) / 5 - 1) * range;
}

/** Where a tool floats when nothing is picked, and its own slow drift. Odd columns sit half a row lower so long names never meet. */
function restingStyle(index: number): CSSProperties {
  const column = index % CLOUD_COLUMNS;
  const row = Math.floor(index / CLOUD_COLUMNS) + (column % 2) / 2;
  return {
    "--spot-x": `${((column + 0.5) / CLOUD_COLUMNS) * 100 + scatter(index, 7, 2)}%`,
    "--spot-y": `${((row + 0.5) / CLOUD_ROWS) * 100 + scatter(index, 3, 1.5)}%`,
    "--drift-ax": `${scatter(index, 5, 9)}px`,
    "--drift-ay": `${scatter(index, 9, 7)}px`,
    "--drift-bx": `${scatter(index, 2, 8)}px`,
    "--drift-by": `${scatter(index, 13, 9)}px`,
    "--drift-seconds": `${20 + ((index * 7) % 21)}s`,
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

function focusSlots(toolCount: number, stageHeight: number): Point[] {
  const firstSlotY = stageHeight / 2 - ((toolCount - 1) * FOCUS_SLOT_DROP) / 2;
  return Array.from({ length: toolCount }, (_, slot) => ({
    x: FOCUS_COLUMNS[slot % FOCUS_COLUMNS.length],
    y: firstSlotY + slot * FOCUS_SLOT_DROP,
  }));
}

/** A tool already reeled in by the previous product is picked up from its focus slot, not from the cloud. */
function whereToolSits(resting: RestingTool, previous: Selection | null): Point {
  const previousLink = previous?.isReeledIn ? previous.links.find((link) => link.tool === resting.tool) : undefined;
  return previousLink ? previousLink.focusSlot : resting.restingSpot;
}

/** Top tools in the cloud take the top focus slots, so the lasers fan out instead of crossing. */
function linkToolsToSlab(slabTip: Point, pickedTools: RestingTool[], stageHeight: number, previous: Selection | null): Link[] {
  const topToBottom = [...pickedTools].sort((a, b) => a.restingSpot.y - b.restingSpot.y);
  const slots = focusSlots(topToBottom.length, stageHeight);
  return topToBottom.map((resting, order) => ({
    tool: resting.tool,
    slabFromRestingSpot: { x: slabTip.x - resting.restingSpot.x, y: slabTip.y - resting.restingSpot.y },
    aim: beamBetween(slabTip, whereToolSits(resting, previous)),
    reel: beamBetween(slabTip, slots[order]),
    focusSlot: slots[order],
  }));
}

/** Measures the slab and the tools once (layout positions, so drift and travel don't skew them) and aims a laser at each tool. */
function aimLasers(stage: HTMLElement, product: StackProduct, previous: Selection | null): Selection {
  const stageBox = stage.getBoundingClientRect();
  const tipBox = stage.querySelectorAll(".reel-slab-tip")[STACK_PRODUCTS.indexOf(product)].getBoundingClientRect();
  const slabTip = { x: tipBox.x - stageBox.x, y: tipBox.y - stageBox.y };

  const cloud = stage.querySelector<HTMLElement>(".reel-cloud")!;
  const toolElements = Array.from(cloud.children) as HTMLElement[];
  const pickedTools = product.tools.map((tool) => {
    const element = toolElements[TOOLS.indexOf(tool)];
    return { tool, restingSpot: { x: cloud.offsetLeft + element.offsetLeft, y: cloud.offsetTop + element.offsetTop } };
  });

  return { product, slabTip, isReeledIn: false, links: linkToolsToSlab(slabTip, pickedTools, stage.offsetHeight, previous) };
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
  // The resize observer is set up once, so it reads the latest selection from here.
  const selectionRef = useRef(selection);
  useEffect(() => { selectionRef.current = selection; });

  // Tool spots are percentages of the stage, so a new stage width needs a fresh measure. Tools stay where they are held.
  useEffect(() => {
    const stage = stageRef.current!;
    const observer = new ResizeObserver(() => {
      const current = selectionRef.current;
      if (!current) return;
      setSelection({ ...aimLasers(stage, current.product, null), isReeledIn: current.isReeledIn });
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  function pickOrRelease(product: StackProduct) {
    setSelection(selection?.product === product ? null : aimLasers(stageRef.current!, product, selection));
  }

  // The first laser to finish drawing starts the reel-in. Under reduced motion it never fires, so tools stay put with still lines.
  function reelToolsIn() {
    setSelection((current) => (current && !current.isReeledIn ? { ...current, isReeledIn: true } : current));
  }

  return (
    <div className="reel" ref={stageRef} onKeyDown={(event) => event.key === "Escape" && setSelection(null)}>
      <div className="reel-arc" aria-hidden="true" />

      <div className="reel-lasers" aria-hidden="true" data-reeled-in={selection?.isReeledIn} onAnimationEnd={reelToolsIn}>
        {selection?.links.map((link, order) => (
          <i
            key={`${selection.product.name}:${link.tool}`}
            className="reel-laser"
            style={{ "--slab-x": selection.slabTip.x, "--slab-y": selection.slabTip.y, ...beamStyle(link, order, selection.isReeledIn) } as CSSProperties}
          >
            <i />
          </i>
        ))}
      </div>

      <ol className="reel-slabs" aria-label="Products" onKeyDown={moveFocusAlongArc}>
        {STACK_PRODUCTS.map((product, index) => (
          <li key={product.name} className="reel-seat" style={{ "--seat": index - (STACK_PRODUCTS.length - 1) / 2 } as CSSProperties}>
            <button type="button" className="reel-slab on-surface" aria-pressed={product === selection?.product} onClick={() => pickOrRelease(product)}>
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
            "--slab-x": link.slabFromRestingSpot.x,
            "--slab-y": link.slabFromRestingSpot.y,
            ...beamStyle(link, order, selection!.isReeledIn),
          };
          return (
            <li key={tool} className="reel-tool" data-reel={reelState} style={{ ...RESTING_STYLES[index], ...travelStyle }}>
              <span className="reel-tool-body">
                <span className="reel-logo on-surface" aria-hidden="true" style={{ "--logo": `url(/logos/stack/${LOGO_FILE[tool]}.svg)` } as CSSProperties} />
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
