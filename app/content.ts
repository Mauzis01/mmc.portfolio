export const EMAIL = "mmchughtai9@gmail.com";
export const LINKEDIN_URL = "https://linkedin.com/in/mmchughtai";
export const GITHUB_URL = "https://github.com/Mauzis01";

// Floating picker for choosing the final colours and fonts. Set to false once a palette is picked.
export const SHOW_THEME_PICKER = false;

export const PRODUCTS_BELT = [
  { name: "Sequencer", what: "every channel, one plan" },
  { name: "Netrion Labs", what: "LinkedIn seats, one roof" },
  { name: "Newsletter", what: "900+ organizations" },
  { name: "Qlu.ai search", what: "60M+ profiles in seconds" },
  { name: "Yoto.ai", what: "built solo, became the platform" },
  { name: "Yori.ai", what: "+400% signups" },
  { name: "Imagine SDKs", what: "1,000+ enterprise customers" },
];

export const HEADLINE_STATS = [
  { value: "100M", label: "outreaches a month Sequencer is built for" },
  { value: "900+", label: "organizations on my newsletter product" },
  { value: "60M+", label: "profiles searched in under a minute" },
  { value: "20M+", label: "users on my feature-flag service" },
];

export const BUILD_STEPS = [
  { name: "Listen", detail: "Problem straight from the customer" },
  { name: "Imagine", detail: "The product, not the ticket" },
  { name: "Slice", detail: "Smallest version that proves it" },
  { name: "Ship", detail: "Full stack, end to end" },
  { name: "Observe", detail: "Traces, health, analytics" },
  { name: "Scale", detail: "Limits and safety built in" },
];

export const DOMAINS = [
  {
    name: "Go-to-market & sales",
    company: "graph8",
    points: ["Multi-channel sequencing", "Mailboxes, warm-up, deliverability", "LinkedIn & Sales Navigator", "Dialers and AI voice agents", "Suppression and compliance"],
  },
  {
    name: "Recruitment",
    company: "Qlu.ai",
    points: ["Executive search and sourcing", "Contact enrichment at scale", "AI profile analysis", "Recruiter collaboration", "Extensions as a growth channel"],
  },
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
  { name: "Imagine SDKs", company: "Vyro.ai", tools: ["TypeScript", "Python"] },
  { name: "Payments dashboard", company: "Vyro.ai", tools: ["Go", "Go Chi / Fiber", "Next.js", "React", "Docker"] },
  { name: "Vyro services", company: "Vyro.ai", tools: ["Node / Express", "OpenTelemetry", "Grafana LGTM", "Stripe", "CleverTap", "Mixpanel", "Docker"] },
  { name: "Private assistant", company: "Stealth", tools: ["Python", "Flask", "LangChain", "Ollama", "FAISS", "Next.js", "React", "Docker"] },
];

// Experience deck, newest first: one trading card per company. `brand` picks the card's colours, logo and hover effect.
type CareerMove = { did: string; number?: string; unit?: string };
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
    industry: "GTM AI · sales platform",
    roles: ["Full-stack engineer"],
    moves: [
      { did: "Built Sequencer: six outreach channels on one schedule", number: "100K+", unit: "events a week" },
      { did: "Shipped Newsletter end to end, editor to delivery", number: "900+", unit: "organizations" },
      { did: "Built Netrion Labs: every Sales Navigator seat behind one API" },
      { did: "Built deliverability: double opt-in, mailbox health, opt-outs on every channel" },
    ],
    location: "Remote",
  },
  {
    brand: "vyro",
    site: "https://vyro.ai",
    company: "Vyro.ai",
    when: "Jun 2024 – Feb 2025",
    industry: "Generative AI",
    roles: ["Full-stack engineer"],
    moves: [
      { did: "Built the payments and reconciliation dashboard in Go and Next.js", number: "4x", unit: "faster disputes" },
      { did: "Built a feature-flag service that keeps user state in sync", number: "20M+", unit: "users" },
      { did: "Reworked the TypeScript and Python SDKs, adding new commercial APIs", number: "1,000+", unit: "enterprise customers" },
    ],
  },
  {
    brand: "qlu",
    site: "https://qlu.ai",
    company: "Qlu.ai",
    when: "Jun 2022 – Jun 2024",
    industry: "AI recruitment",
    roles: ["QA engineer", "Full-stack engineer", "Founding engineer"],
    moves: [
      { did: "Built plain-English AI search with Node, Postgres and LLMs", number: "60M+", unit: "profiles" },
      { did: "Shipped Yori.ai, a Chrome extension with a referral loop", number: "+400%", unit: "signups" },
      { did: "Built Yoto.ai solo; it became the AI search testbed" },
      { did: "Led the team from requirements to release", number: "3", unit: "engineers led" },
    ],
  },
];

// The small title block under the deck. It is the only place mechanical engineering appears.
export const TITLE_BLOCK = [
  { label: "Trained as", value: "BSc Mechanical Engineering · GIK Institute 2018–22" },
  { label: "Also built", value: "Private-document AI assistant · stealth startup, 2025" },
  { label: "Off the clock", value: "Blade-smithing · Metallurgy · Whittling · Cooking" },
];
