export const EMAIL = "mmchughtai9@gmail.com";
export const LINKEDIN_URL = "https://linkedin.com/in/mmchughtai";

export const HEADLINE_STATS = [
  { value: "100M", label: "outreaches a month, the scale Sequencer was built for" },
  { value: "900+", label: "organizations on the newsletter product I built" },
  { value: "60M+", label: "profiles searchable in under 60 seconds" },
  { value: "20M+", label: "users behind a feature-flag service I wrote" },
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

export const STACK = [
  { group: "Languages", tools: ["TypeScript", "Python", "Go", "SQL"] },
  { group: "Backend", tools: ["FastAPI", "Node / Express", "NestJS", "Go Chi / Fiber", "Prisma", "SQLAlchemy", "Zod"] },
  { group: "Data & queues", tools: ["PostgreSQL", "DynamoDB", "Redis", "Celery", "BullMQ", "Temporal"] },
  { group: "AI & voice", tools: ["LLM APIs", "LangChain", "Ollama", "Agentic workflows", "LiveKit", "Twilio"] },
  { group: "Frontend", tools: ["Next.js", "React", "Redux", "Tailwind", "shadcn/ui", "Storybook", "Chrome extensions"] },
  { group: "Cloud & ops", tools: ["AWS (ECS, EC2, RDS, SES)", "Docker", "Kubernetes", "Grafana LGTM", "OpenTelemetry"] },
];

export const EXPERIENCE = [
  {
    company: "Graph8",
    role: "Full-Stack Engineer · GTM AI platform",
    when: "Mar 2025 – Present",
    where: "Remote",
    points: [
      "Built Sequencer, the company's core product: email, LinkedIn, AI voice and dialer from one schedule-driven workflow.",
      "Designed its capacity model: per-channel daily limits with a two-step look-ahead.",
      "Built the Sales Navigator platform and plugged it into Sequencer as a channel.",
      "Built the Newsletter product end to end for 900+ organizations.",
      "Built deliverability and suppression: double opt-in, bulk verification, mailbox health, cross-channel opt-out.",
    ],
  },
  {
    company: "Vyro.ai",
    role: "Full-Stack Engineer · Consumer GenAI",
    when: "Jun 2024 – Feb 2025",
    where: "Islamabad",
    points: [
      "Rebuilt the TypeScript and Python SDKs for commercial sale, for 1,000+ enterprise customers.",
      "Shipped a payments dashboard that made dispute resolution 4x faster.",
      "Added OpenTelemetry and Tempo tracing across services, cutting debugging time 30%.",
      "Built a feature-flag service syncing per-user state for 20M+ users.",
    ],
  },
  {
    company: "Qlu.ai",
    role: "QA → Full-Stack → Founding Engineer · AI recruitment",
    when: "Jun 2022 – Jun 2024",
    where: "Islamabad",
    points: [
      "As founding engineer, led a team of three and shipped Yoto.ai, the testbed for Qlu's AI search platform.",
      "Built natural-language search over 60M+ contacts and an enrichment engine on Apollo.io.",
      "Built the Yori.ai and ChatGPT-in-Google extensions, plus a referral loop that lifted signups 400%.",
      "Published the team's component library to npm with Storybook.",
    ],
  },
];
