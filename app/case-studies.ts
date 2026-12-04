// Every case study at /work/<slug> is one entry here. Adding a product = adding one entry.
// Sections with nothing to show are left out of the page; `todo` lists what is still unknown and is never rendered.

export type StepGraphicName =
  | "define-icp"
  | "build-plan"
  | "schedule"
  | "release-within-limits"
  | "send-on-channels"
  | "signals-return"
  | "classify-reply"
  | "qualified-to-deal";

export type CaseStudyStat = { value: string; label: string };
export type ToolGroup = { job: string; tools: { name: string; logo: string }[] };
export type ActionStep = { title: string; detail: string; graphic?: StepGraphicName };
export type Decision = { chose: string; over: string; because: string };
export type BeforeAfter = { before: string; after: string };

export type CaseStudy = {
  slug: string;
  name: string;
  oneLiner: string;
  company: string;
  role: string;
  dates: string;
  externalUrl?: string;
  atAGlance: CaseStudyStat[];
  situation: { customer: string; pain: string; toolsTheyJuggled?: ToolGroup[] };
  task: { whatIOwned: string; constraints: string[] };
  /** Shown under the Action heading when the graphics use made-up numbers. */
  actionNote?: string;
  actionSteps: ActionStep[];
  decisions: Decision[];
  result: { beforeAfter: BeforeAfter[]; outcomes: string[] };
  builtWith: string[];
  todo: string[];
};

const GRAPH8_DATES = "Mar 2025 – Present";
const QLU_DATES = "Jun 2022 – Jun 2024";

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "sequencer",
    name: "Sequencer",
    oneLiner: "One plan that runs a sales team's email, LinkedIn, AI calls and dialer, and stops the moment someone replies.",
    company: "Graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://graph8.com",
    atAGlance: [
      { value: "100M", label: "outreaches a month it is built for" },
      { value: "100K+", label: "events handled every week" },
      { value: "4", label: "channels run from one plan" },
      { value: "17 → 1", label: "tools pulled into one plan" },
    ],
    situation: {
      customer: "B2B sales teams doing outbound: a few reps, thousands of people to reach, every week.",
      pain: "They paid for a different tool per channel. No tool knew what the others had sent, so people who had already replied kept getting follow-ups, and inboxes that sent too much landed in spam.",
      toolsTheyJuggled: [
        {
          job: "Email",
          tools: [
            { name: "Smartlead", logo: "/logos/smartlead.png" },
            { name: "Instantly", logo: "/logos/instantly.png" },
            { name: "lemlist", logo: "/logos/lemlist.png" },
          ],
        },
        {
          job: "LinkedIn",
          tools: [
            { name: "HeyReach", logo: "/logos/heyreach.png" },
            { name: "Expandi", logo: "/logos/expandi.png" },
          ],
        },
        {
          job: "Calls",
          tools: [
            { name: "Orum", logo: "/logos/orum.png" },
            { name: "Aircall", logo: "/logos/aircall.png" },
          ],
        },
        {
          job: "Running the plan",
          tools: [
            { name: "Outreach", logo: "/logos/outreach.png" },
            { name: "Apollo", logo: "/logos/apollo.png" },
          ],
        },
      ],
    },
    task: {
      whatIOwned:
        "I built Sequencer, Graph8's core product: the plan, the schedule, the worker that sends, and what happens when someone answers.",
      constraints: [
        "Built for 100M outreaches a month",
        "A daily limit for every inbox and seat",
        "New inboxes ramp up slowly",
        "Only inside the team's send windows",
        "One unsubscribe counts on every channel",
        "Many customers share one worker",
        "Never send the same step twice",
      ],
    },
    actionNote: "Names and numbers in the graphics are illustrative.",
    actionSteps: [
      {
        title: "Define the ICP",
        detail: "Filters like title, industry and company size become a list of real people to reach.",
        graphic: "define-icp",
      },
      {
        title: "Build the plan",
        detail: "Email, then LinkedIn, then a call, with waits in between. Written once, run for everyone on the list.",
        graphic: "build-plan",
      },
      {
        title: "Schedule",
        detail: "Steps go out only inside the send window, in the schedule's time zone. Each person keeps their own minute, so nothing fires all at once.",
        graphic: "schedule",
      },
      {
        title: "The worker releases people within limits",
        detail: "It picks up whoever is due and checks their inbox or seat. Full for today? That person waits for the next working day.",
        graphic: "release-within-limits",
      },
      {
        title: "Send on each channel",
        detail: "Email from Gmail and SMTP inboxes, LinkedIn through Netrion, an AI voice call, or a call task in a rep's dialer.",
        graphic: "send-on-channels",
      },
      {
        title: "Signals come back",
        detail: "Opened, accepted, replied, call outcome. Every signal lands on the same person's timeline.",
        graphic: "signals-return",
      },
      {
        title: "Classify the reply and stop",
        detail: "Each reply is read as positive or negative, and the plan stops either way. An unsubscribe counts on every channel.",
        graphic: "classify-reply",
      },
      {
        title: "Qualified → meeting → deal",
        detail: "A positive reply becomes a qualified lead, then a booked meeting, then a deal in the CRM.",
        graphic: "qualified-to-deal",
      },
    ],
    decisions: [
      {
        chose: "Check the limit again at the moment of sending",
        over: "checking only when people join the plan",
        because:
          "Later steps pile up past what was planned. Each send reserves a slot on its inbox across every plan, and anyone over the limit waits for the next working day. It never sends over the limit.",
      },
      {
        chose: "A fair share for every customer in each sweep",
        over: "first come, first served",
        because:
          "One customer with thousands of people due could hold everyone else up for an hour, and a late follow-up can go out before a reply is seen.",
      },
      {
        chose: "A send minute that belongs to each person",
        over: "sending when the window opens",
        because:
          "Everyone landing on 9:00 makes a spike that inboxes get punished for. A gap of a few minutes is set once and kept through every step and every delay.",
      },
      {
        chose: "A claim on each person that the worker keeps renewing",
        over: "a lock that simply times out",
        because:
          "Writing an email with AI can outlast a timeout, and a second worker would send the same step again. A worker that loses its claim stops before anything goes out.",
      },
    ],
    result: {
      beforeAfter: [
        { before: "A tool for every channel", after: "One plan for email, LinkedIn, AI calls and dialer" },
        { before: "Daily limits tracked by hand", after: "Enforced for every inbox and seat" },
        { before: "Follow-ups after someone answered", after: "The plan stops on the reply" },
        { before: "Unsubscribes handled tool by tool", after: "One unsubscribe counts everywhere" },
      ],
      outcomes: ["Graph8's core product", "Built for 100M outreaches a month", "100K+ events handled every week"],
    },
    builtWith: ["Python", "FastAPI", "DynamoDB", "PostgreSQL", "Redis", "Gmail API", "SMTP", "Twilio", "Next.js", "React"],
    todo: ["Real funnel numbers: reply rate, meetings booked, deals", "Exact months I worked on Sequencer"],
  },
  {
    slug: "newsletter",
    name: "Newsletter",
    oneLiner: "Write it, check it, send it to everyone: a complete newsletter product, built end to end.",
    company: "Graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://graph8.com",
    atAGlance: [
      { value: "900+", label: "organizations send with it" },
      { value: "End to end", label: "editor, sending and subscribers, built by me" },
    ],
    situation: {
      customer: "Teams on Graph8 who wanted to send a newsletter without buying another tool.",
      pain: "Writing, previewing, sending and keeping a clean subscriber list usually live in separate places.",
    },
    task: {
      whatIOwned: "The whole product: the editor, scheduling, sending at scale and the subscriber list.",
      constraints: ["Sending at scale through Amazon SES", "Subscribers confirm by email first", "Every version is kept"],
    },
    actionSteps: [
      { title: "Write", detail: "Write visually or straight in HTML. The preview updates as you type." },
      { title: "Preview", detail: "See how it looks on a desktop and on a phone before anyone receives it." },
      { title: "Edit with AI", detail: "Ask for a change in plain words, or let AI rewrite a section. Every version is kept." },
      { title: "Schedule", detail: "Pick a time and it goes out to the whole list through Amazon SES." },
      { title: "Subscribers", detail: "New subscribers confirm by email first, so the list stays clean." },
    ],
    decisions: [],
    result: { beforeAfter: [], outcomes: ["Used by 900+ organizations"] },
    builtWith: ["Amazon SES", "Next.js", "React", "Python", "FastAPI", "PostgreSQL"],
    todo: ["Situation: who asked for it and why", "Decisions (2-4)", "Before → after numbers", "Step graphics", "Confirm the stack chips", "Keep or drop the Graph8 link"],
  },
  {
    slug: "netrion",
    name: "Netrion Labs",
    oneLiner: "Every Sales Navigator seat a team pays for, run from one place and plugged into Sequencer.",
    company: "Graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://netrionlabs.com",
    atAGlance: [
      { value: "7", label: "kinds of LinkedIn action per seat" },
      { value: "1", label: "place to run every seat" },
      { value: "Daily", label: "safety limits and a warm-up ramp on each seat" },
    ],
    situation: {
      customer: "Sales teams paying for several LinkedIn Sales Navigator seats.",
      pain: "Each rep ran their own account by hand, and an account that does too much in a day gets restricted.",
    },
    task: {
      whatIOwned: "I built Netrion and plugged it into Sequencer, so a LinkedIn step is just another step in the plan.",
      constraints: ["Daily budget per seat and per action", "New seats warm up slowly", "Conversations stay with the rep's own account", "Sequencer hears about connects and replies right away"],
    },
    actionSteps: [
      { title: "Connect", detail: "Connection requests go out with a personal note, never more than the seat's budget for the day." },
      { title: "Message and InMail", detail: "Sent from the rep's own account, so every conversation stays with them." },
      { title: "Engage", detail: "Likes, comments and posts keep each account active between messages." },
      { title: "Find warm leads", detail: "Everyone who engaged with a post, or a search exported as a list. The warmest people come first." },
      { title: "Sync with Sequencer", detail: "When someone connects or replies, Sequencer knows and takes the right next step." },
    ],
    decisions: [],
    result: { beforeAfter: [], outcomes: [] },
    builtWith: ["TypeScript", "Node / Express", "BullMQ", "Prisma", "PostgreSQL", "Redis", "Next.js", "shadcn/ui"],
    todo: ["Real numbers: seats, teams, actions a day", "Decisions (2-4)", "Before → after and outcomes", "Step graphics", "Exact months"],
  },
  {
    slug: "qlu-search",
    name: "Qlu.ai search",
    oneLiner: "Describe the person you need. Get a ranked shortlist in under a minute.",
    company: "Qlu.ai",
    role: "Founding engineer, led a team of 3",
    dates: QLU_DATES,
    externalUrl: "https://www.qlu.ai",
    atAGlance: [
      { value: "60M+", label: "profiles searched in plain English" },
      { value: "< 60s", label: "to a ranked shortlist" },
      { value: "200", label: "top matches get contact details automatically" },
    ],
    situation: {
      customer: "Recruiters running executive searches.",
      pain: "Finding the right people meant days of research and hand-written boolean search strings.",
    },
    task: {
      whatIOwned: "Natural-language search over 60M+ profiles and the enrichment engine behind it. I built the Yoto.ai prototype solo; it became the proving ground for Qlu's platform.",
      constraints: ["60M+ profiles", "A shortlist in under 60 seconds", "Filters a recruiter can adjust"],
    },
    actionSteps: [
      { title: "Ask", detail: "Type it the way you would say it: \"VP Engineering, fintech, New York, ex-Stripe\"." },
      { title: "Filter", detail: "The request becomes precise filters a recruiter can adjust. No boolean strings." },
      { title: "Rank", detail: "LLMs score every match and the best people rise to the top." },
      { title: "Enrich", detail: "The top 200 matches get contact details automatically, 100 more whenever the filters change." },
      { title: "Collaborate", detail: "Save the shortlist as an Assignment and work through it as a team." },
    ],
    decisions: [],
    result: {
      beforeAfter: [{ before: "Days of recruiter research", after: "A ranked shortlist in under 60 seconds" }],
      outcomes: ["Contact enrichment on Apollo.io", "Company financials from Yahoo Finance", "Component library published to npm with Storybook"],
    },
    builtWith: ["LLM APIs", "Apollo.io", "React", "Storybook"],
    todo: ["Decisions (2-4)", "Step graphics", "Confirm the stack chips (backend, search store)", "Recruiter or customer counts"],
  },
  {
    slug: "yori",
    name: "Yori.ai",
    oneLiner: "A browser extension that summarizes a LinkedIn profile in one click, with a referral loop that grew itself.",
    company: "Qlu.ai",
    role: "Full-stack engineer",
    dates: QLU_DATES,
    atAGlance: [
      { value: "+400%", label: "signups from the referral loop I designed and built" },
      { value: "250", label: "users, funnelled into Qlu" },
    ],
    situation: {
      customer: "Recruiters reading long LinkedIn profiles all day.",
      pain: "Qlu needed a cheap way to bring recruiters in; signups were flat.",
    },
    task: {
      whatIOwned: "The extension and the referral loop, from design to launch.",
      constraints: ["Lives inside the browser", "Every user should bring the next one"],
    },
    actionSteps: [
      { title: "Summarize", detail: "One click turns a long LinkedIn profile into a summary you can read at a glance." },
      { title: "Share", detail: "Summaries are easy to pass along, so each one introduces Yori to someone new." },
      { title: "Refer", detail: "Every new user gets their own invite link as part of onboarding." },
      { title: "Reward", detail: "Each friend who joins unlocks a reward, which is a reason to keep inviting." },
      { title: "Grow", detail: "Signups rose 400% and Yori reached 250 users, each one a step away from Qlu." },
    ],
    decisions: [],
    result: {
      beforeAfter: [{ before: "Flat weekly signups", after: "+400% after the referral loop" }],
      outcomes: ["Also built ChatGPT-in-Google, a second extension that turns a Google search into a ChatGPT conversation"],
    },
    builtWith: ["Chrome extensions", "React", "LLM APIs"],
    todo: ["Exact months", "Decisions (2-4)", "Step graphics", "Confirm the stack chips", "What the reward was"],
  },
  {
    slug: "imagine",
    name: "Imagine SDKs",
    oneLiner: "Turning a consumer AI app with millions of users into something businesses can buy and build on.",
    company: "Vyro.ai",
    role: "Full-stack engineer",
    dates: "Jun 2024 – Feb 2025",
    atAGlance: [
      { value: "1,000+", label: "enterprise customers on the SDKs" },
      { value: "4x", label: "faster dispute resolution" },
      { value: "30%", label: "less time spent debugging" },
      { value: "20M+", label: "users kept in sync by feature flags" },
    ],
    situation: {
      customer: "Companies that wanted Imagine's GenAI inside their own products, and the team running the platform.",
      pain: "The SDKs were not ready to sell, payment disputes were slow to resolve, and a failing request was hard to follow across services.",
    },
    task: {
      whatIOwned: "The TypeScript and Python SDKs, a payments dashboard, tracing across services and a feature-flag service.",
      constraints: ["1,000+ enterprise customers", "20M+ users", "Many microservices"],
    },
    actionSteps: [
      { title: "SDKs", detail: "Rebuilt the TypeScript and Python SDKs so companies could buy and build on Imagine's GenAI." },
      { title: "Payments", detail: "A payments dashboard that made resolving customer disputes four times faster." },
      { title: "Tracing", detail: "OpenTelemetry and Tempo follow a request across every service." },
      { title: "Feature flags", detail: "Per-user flag state stays in sync for 20M+ users." },
    ],
    decisions: [],
    result: {
      beforeAfter: [
        { before: "Slow payment disputes", after: "Resolved 4x faster" },
        { before: "Debugging across services by hand", after: "30% less time, with one trace per request" },
      ],
      outcomes: ["SDKs sold to 1,000+ enterprise customers", "Flags in sync for 20M+ users"],
    },
    builtWith: ["TypeScript", "Python", "OpenTelemetry", "Grafana Tempo", "Stripe", "CleverTap", "Mixpanel"],
    todo: ["Decisions (2-4)", "Step graphics", "Situation detail from the team"],
  },
];

export function findCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

/** The study after this one, wrapping round to the first. */
export function nextCaseStudyAfter(slug: string): CaseStudy {
  const position = CASE_STUDIES.findIndex((study) => study.slug === slug);
  return CASE_STUDIES[(position + 1) % CASE_STUDIES.length];
}
