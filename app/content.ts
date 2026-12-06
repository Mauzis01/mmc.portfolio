import type { StatKind } from "@/components/StatIcon";

export const EMAIL = "mmchughtai9@gmail.com";
export const LINKEDIN_URL = "https://linkedin.com/in/mmchughtai";
export const GITHUB_URL = "https://github.com/Mauzis01";

// Floating picker for choosing the final colours and fonts. Set to false once a palette is picked.
export const SHOW_THEME_PICKER = false;

export const PRODUCTS_BELT = [
  { name: "Sequencer", what: "every channel, one plan" },
  { name: "Netrion Labs", what: "LinkedIn seats, one roof" },
  { name: "Newsletter", what: "118 organizations on graph8" },
  { name: "Qlu.ai search", what: "60M+ profiles in seconds" },
  { name: "Yoto.ai", what: "built solo, became the platform" },
  { name: "Yori.ai", what: "+400% signups" },
  { name: "Imagine SDKs", what: "1,000+ enterprise customers" },
];

// `icon` picks the drawing in components/StatIcon.tsx that shows what the number counts.
export const HEADLINE_STATS: { value: string; label: string; icon: StatKind }[] = [
  { value: "105M", label: "outreaches Sequencer sent in its peak month", icon: "outreaches" },
  { value: "118", label: "organizations on graph8 run on features I built", icon: "organizations" },
  { value: "60M+", label: "profiles searched in under a minute", icon: "profiles" },
  { value: "34M", label: "users on my feature-flag service", icon: "users" },
];

// How I build: the six steps on the wheel, clockwise. Each name has a drawing in components/how/BuildWheel.tsx.
export const BUILD_STEPS = [
  { name: "Listen", detail: "The problem, straight from the customer." },
  { name: "Imagine", detail: "The product, not the ticket." },
  { name: "Slice", detail: "The smallest version that proves it." },
  { name: "Ship", detail: "Full stack, end to end." },
  { name: "Observe", detail: "Traces, health, analytics." },
  { name: "Scale", detail: "Limits and safety built in." },
];

// Stack: every tool sits in one layer, and each product lists the tools it was built with.
// Every tool floats in the Stack cloud; picking a product reels in the tools it lists, so only add a tool to a product when it is true.
export const STACK_LAYERS = [
  { layer: "Languages", tools: ["TypeScript", "Python", "Go", "SQL"] },
  { layer: "Frontend", tools: ["Next.js", "React", "Redux / RTK", "Tailwind", "shadcn/ui", "SCSS", "Storybook", "Chrome extensions"] },
  { layer: "Backend", tools: ["Node / Express", "NestJS", "FastAPI", "Flask", "Go Chi / Fiber", "Prisma", "Zod"] },
  { layer: "Data & queues", tools: ["PostgreSQL", "DynamoDB", "Redis", "BullMQ", "Celery", "Temporal"] },
  { layer: "AI & voice", tools: ["LLM APIs", "LangChain", "Ollama", "FAISS", "Agentic workflows", "LiveKit", "Twilio"] },
  { layer: "Cloud & ops", tools: ["AWS", "Docker", "Kubernetes", "Grafana LGTM", "OpenTelemetry"] },
  { layer: "Integrations", tools: ["Stripe", "CleverTap", "Mixpanel", "Unipile"] },
] as const;

export type StackTool = (typeof STACK_LAYERS)[number]["tools"][number];
export type StackProduct = { name: string; company: string; tools: StackTool[] };

export const STACK_PRODUCTS: StackProduct[] = [
  { name: "Sequencer", company: "graph8", tools: ["TypeScript", "Python", "SQL", "Next.js", "React", "FastAPI", "PostgreSQL", "DynamoDB", "Redis", "Twilio", "Docker"] },
  { name: "Newsletter", company: "graph8", tools: ["TypeScript", "Python", "SQL", "Next.js", "React", "FastAPI", "PostgreSQL", "AWS", "Docker"] },
  { name: "Netrion Labs", company: "graph8", tools: ["TypeScript", "SQL", "Next.js", "React", "Tailwind", "shadcn/ui", "Node / Express", "Prisma", "PostgreSQL", "Redis", "BullMQ", "Docker"] },
  { name: "Qlu search", company: "Qlu.ai", tools: ["TypeScript", "SQL", "Next.js", "React", "SCSS", "Storybook", "Node / Express", "Zod", "PostgreSQL", "LLM APIs", "Docker"] },
  { name: "Yori extension", company: "Qlu.ai", tools: ["React", "Redux / RTK", "SCSS", "Chrome extensions", "Node / Express", "PostgreSQL", "LLM APIs"] },
  { name: "Imagine SDKs", company: "imagine.art", tools: ["TypeScript", "Python"] },
  { name: "Payments dashboard", company: "imagine.art", tools: ["Go", "Go Chi / Fiber", "Next.js", "React", "Docker"] },
  { name: "Imagine services", company: "imagine.art", tools: ["Node / Express", "OpenTelemetry", "Grafana LGTM", "Stripe", "CleverTap", "Mixpanel", "Docker"] },
  { name: "Private assistant", company: "Stealth", tools: ["Python", "Flask", "LangChain", "Ollama", "FAISS", "Next.js", "React", "Docker"] },
];

// Experience deck, newest first: one trading card per company. `brand` picks the card's colours, logo and hover effect.
type CareerMove = { did: string; number?: string; unit?: string; icon?: StatKind };
export type CareerCard = {
  brand: "graph8" | "vyro" | "qlu";
  company: string;
  when: string;
  industry: string;
  /** Oldest first; the last one is the role I left with. */
  roles: string[];
  moves: CareerMove[];
  location?: string;
  site: string;
};

export const CAREER: CareerCard[] = [
  {
    brand: "graph8",
    site: "https://graph8.com",
    company: "graph8",
    when: "Mar 2025 – now",
    industry: "Go-to-market & sales",
    roles: ["Full-stack engineer"],
    moves: [
      { did: "Built Sequencer: six outreach channels on one schedule", number: "100K+", unit: "events a week", icon: "events" },
      { did: "Shipped Newsletter end to end, editor to delivery", number: "118", unit: "organizations", icon: "organizations" },
      { did: "Built Netrion Labs: every Sales Navigator seat behind one API" },
      { did: "Built deliverability: double opt-in, mailbox health, opt-outs on every channel" },
    ],
    location: "Remote",
  },
  {
    brand: "vyro",
    site: "https://imagine.art",
    company: "imagine.art",
    when: "Jun 2024 – Feb 2025",
    industry: "Generative AI",
    roles: ["Full-stack engineer"],
    moves: [
      { did: "Built the payments and reconciliation dashboard in Go and Next.js", number: "4x", unit: "faster disputes", icon: "speed" },
      { did: "Built a feature-flag service that keeps user state in sync", number: "34M", unit: "users", icon: "users" },
      { did: "Reworked the TypeScript and Python SDKs, adding new commercial APIs", number: "1,000+", unit: "enterprise customers", icon: "customers" },
    ],
  },
  {
    brand: "qlu",
    site: "https://qlu.ai",
    company: "Qlu.ai",
    when: "Jun 2022 – Jun 2024",
    industry: "Recruitment",
    roles: ["QA engineer", "Full-stack engineer", "Founding engineer"],
    moves: [
      { did: "Built plain-English AI search with Node, Postgres and LLMs", number: "60M+", unit: "profiles", icon: "profiles" },
      { did: "Shipped Yori.ai, a Chrome extension with a referral loop", number: "+400%", unit: "signups", icon: "signups" },
      { did: "Built Yoto.ai solo; it became the AI search testbed" },
      { did: "Led the team from requirements to release", number: "3", unit: "engineers led", icon: "users" },
    ],
  },
];

