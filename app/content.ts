export const EMAIL = "mmchughtai9@gmail.com";
export const LINKEDIN_URL = "https://linkedin.com/in/mmchughtai";

// Floating picker for choosing the final colours and fonts. Set to false once a palette is picked.
export const SHOW_THEME_PICKER = true;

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
    company: "Graph8",
    points: ["Multi-channel sequencing", "Mailboxes, warm-up, deliverability", "LinkedIn & Sales Navigator", "Dialers and AI voice agents", "Suppression and compliance"],
  },
  {
    name: "Recruitment",
    company: "Qlu.ai",
    points: ["Executive search and sourcing", "Contact enrichment at scale", "AI profile analysis", "Recruiter collaboration", "Extensions as a growth channel"],
  },
  {
    name: "Consumer GenAI",
    company: "Vyro.ai",
    points: ["Commercial SDKs for AI APIs", "Payments and reconciliation", "Feature flags at 20M+ users", "Tracing across microservices", "Stripe, CleverTap, Mixpanel webhooks"],
  },
];

// Stack: every tool sits in one layer, and each product lists the tools it was built with.
// A tool that no product lists is shown under "Also use", so only add a tool to a product when it is true.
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
  { name: "Sequencer", company: "Graph8", tools: ["TypeScript", "Python", "SQL", "Next.js", "React", "FastAPI", "PostgreSQL", "DynamoDB", "Redis", "Twilio"] },
  { name: "Newsletter", company: "Graph8", tools: ["TypeScript", "Python", "SQL", "Next.js", "React", "FastAPI", "PostgreSQL", "AWS"] },
  { name: "Netrion Labs", company: "Graph8", tools: ["TypeScript", "SQL", "Next.js", "React", "Tailwind", "shadcn/ui", "Node / Express", "Prisma", "PostgreSQL", "Redis", "BullMQ"] },
  { name: "Qlu search", company: "Qlu.ai", tools: ["TypeScript", "SQL", "React", "Storybook", "Node / Express", "Zod", "PostgreSQL", "LLM APIs"] },
  { name: "Yori extension", company: "Qlu.ai", tools: ["React", "Chrome extensions", "LLM APIs"] },
  { name: "Imagine SDKs", company: "Vyro.ai", tools: ["TypeScript", "Python"] },
  { name: "Payments dashboard", company: "Vyro.ai", tools: ["Go", "Go Chi / Fiber", "Next.js", "React"] },
  { name: "Vyro services", company: "Vyro.ai", tools: ["Node / Express", "OpenTelemetry", "Grafana LGTM", "Stripe", "CleverTap", "Mixpanel"] },
  { name: "Private assistant", company: "Stealth", tools: ["Python", "Flask", "LangChain", "Ollama", "FAISS", "Next.js", "React"] },
];

// Career graph, newest first. A company is a branch off my own line; school and the stealth build sit on the line itself.
export type CareerStop = { name: string; headline: string; detail: string; number?: string };
export type CareerRole = { id: string; title?: string; when?: string; stops: CareerStop[] };
export type CareerBranch = {
  company: string;
  what: string;
  when: string;
  /** "own" stops sit on my own line; "company" stops sit on a branch in that colour. */
  lane: "own" | "company";
  colour: "brand" | "secondary" | "voice" | "neutral";
  isCurrent?: boolean;
  roles: CareerRole[];
};

export const CAREER: CareerBranch[] = [
  {
    company: "Graph8",
    what: "GTM AI platform · Remote",
    when: "Mar 2025 – now",
    lane: "company",
    colour: "brand",
    isCurrent: true,
    roles: [
      {
        id: "graph8",
        title: "Full-stack engineer",
        stops: [
          {
            name: "Sequencer",
            headline: "One plan for every channel.",
            detail: "Email, LinkedIn, WhatsApp, SMS, AI voice and dialer on one schedule. It looks two steps ahead, so it sends as much as it can and never passes a channel's daily limit.",
            number: "100K+ events a week",
          },
          {
            name: "Newsletter",
            headline: "A newsletter any team can run.",
            detail: "Built end to end: an email editor with live preview, device emulation and an editable code view.",
            number: "900+ organizations",
          },
          {
            name: "Deliverability",
            headline: "Mail that lands, opt-outs that stick.",
            detail: "Double opt-in, bulk address checks and live mailbox health. One opt-out is recorded with where it came from and enforced on every channel.",
          },
          {
            name: "Netrion Labs",
            headline: "LinkedIn, plugged into anything.",
            detail: "Every Sales Navigator seat under one roof, open to other systems through API keys, OAuth, webhooks and MCP. Sequencer runs on it.",
          },
          {
            name: "SDR workspace",
            headline: "Every channel on one desk.",
            detail: "One workspace where a sales rep works every channel without switching tools.",
          },
        ],
      },
    ],
  },
  {
    company: "Stealth AI startup",
    what: "Private knowledge base",
    when: "2025",
    lane: "own",
    colour: "neutral",
    roles: [
      {
        id: "stealth",
        stops: [
          {
            name: "Private assistant",
            headline: "Answers from your own documents.",
            detail: "A Flask service with LangChain and Ollama, FAISS search over private files, and a Next.js app with shared files and chat.",
          },
        ],
      },
    ],
  },
  {
    company: "Vyro.ai",
    what: "Consumer GenAI · Imagine, Photoshot",
    when: "Jun 2024 – Feb 2025",
    lane: "company",
    colour: "secondary",
    roles: [
      {
        id: "vyro",
        title: "Full-stack engineer",
        stops: [
          {
            name: "Imagine SDKs",
            headline: "AI images, ready to sell.",
            detail: "Commercial TypeScript and Python SDKs for Imagine's APIs.",
            number: "1,000+ enterprise customers",
          },
          {
            name: "Payments dashboard",
            headline: "Payment disputes, settled faster.",
            detail: "Payments and reconciliation in Go and Next.js, scoped with product, sales and data.",
            number: "4x faster disputes",
          },
          {
            name: "Tracing",
            headline: "Follow one request through every service.",
            detail: "OpenTelemetry and Tempo across the Node services.",
            number: "−30% debugging time",
          },
          {
            name: "Feature flags",
            headline: "Switch a feature on, user by user.",
            detail: "A flag service that keeps every user's state in sync.",
            number: "20M+ users",
          },
          {
            name: "Webhooks",
            headline: "One door for Stripe, CleverTap and Mixpanel.",
            detail: "A single service that receives their events and routes them.",
          },
        ],
      },
    ],
  },
  {
    company: "Qlu.ai",
    what: "AI recruitment",
    when: "Jun 2022 – Jun 2024",
    lane: "company",
    colour: "voice",
    roles: [
      {
        id: "founding-engineer",
        title: "Founding engineer",
        when: "May 2023 – Jun 2024",
        stops: [
          {
            name: "Yoto.ai",
            headline: "Built solo, became the testbed.",
            detail: "A streaming chat that analyses LinkedIn profiles with AI. Qlu's AI search was proven here first.",
          },
          {
            name: "AI search",
            headline: "Describe the hire, get the shortlist.",
            detail: "Plain-English search with Node, Postgres and LLMs, with contact details filled in from Apollo.io.",
            number: "60M+ profiles",
          },
          {
            name: "Assignments",
            headline: "Recruiters working one search together.",
            detail: "A team of recruiters shares and splits the work on one search.",
          },
          {
            name: "UI library",
            headline: "One set of parts for every screen.",
            detail: "The team's components, published to npm with Storybook.",
          },
          {
            name: "The team",
            headline: "From requirements to release.",
            detail: "Owned the whole cycle: requirements, acceptance testing with Sales, sprint planning.",
            number: "Led a team of 3",
          },
        ],
      },
      {
        id: "full-stack",
        title: "Full-stack engineer",
        when: "Nov 2022 – May 2023",
        stops: [
          {
            name: "Yori.ai",
            headline: "The extension that grew itself.",
            detail: "A Chrome extension that analyses LinkedIn profiles, with a referral loop built in.",
            number: "+400% signups",
          },
          {
            name: "ChatGPTinGoogle",
            headline: "Every Google search, answered by ChatGPT.",
            detail: "A Chrome extension that turns a search into a ChatGPT chat.",
          },
          {
            name: "Company financials",
            headline: "Company financials, pulled automatically.",
            detail: "Reverse-engineered Yahoo Finance to pull company financials.",
          },
          {
            name: "Onboarding",
            headline: "New engineers, shipping sooner.",
            detail: "Ran the MERN onboarding for new recruits.",
          },
        ],
      },
      {
        id: "qa",
        title: "QA engineer",
        when: "Jun – Nov 2022",
        stops: [
          {
            name: "Smoke tests",
            headline: "The signup funnel, tested by script.",
            detail: "Selenium runs through the whole conversion funnel.",
          },
          {
            name: "AI accuracy",
            headline: "A number for how right the AI is.",
            detail: "Scripts that measured the AI's accuracy.",
          },
        ],
      },
    ],
  },
  {
    company: "GIK Institute",
    what: "BSc Mechanical Engineering",
    when: "2018 – 2022",
    lane: "own",
    colour: "neutral",
    roles: [
      {
        id: "mechanical-engineer",
        title: "Mechanical engineer",
        stops: [
          {
            name: "Swab robot",
            headline: "A robot that takes the swab.",
            detail: "A swab-sampling robot, driven remotely over IoT with a Pi camera.",
          },
          {
            name: "Wind-tunnel plane",
            headline: "A model plane that holds itself level.",
            detail: "PID control designed in Simulink and flown in a wind tunnel.",
          },
        ],
      },
    ],
  },
];

// The growth arc, oldest first. Each roleId is a CareerRole id, so the arc links into the graph.
export const GROWTH_ARC = [
  { label: "Mechanical engineer", roleId: "mechanical-engineer" },
  { label: "QA", roleId: "qa" },
  { label: "Full-stack", roleId: "full-stack" },
  { label: "Founding engineer", roleId: "founding-engineer" },
  { label: "Graph8", roleId: "graph8" },
];

export const OFF_THE_CLOCK = ["Blade-smithing", "Metallurgy", "Whittling", "Cooking"];
