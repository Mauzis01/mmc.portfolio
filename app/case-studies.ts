import type { StatKind } from "@/components/StatIcon";
// Every case study in the modal (#work/<slug>) is one entry here. Adding a product = adding one entry.
// Sections with nothing to show are left out; `todo` lists what is still unknown and is never rendered.

export type StepGraphicName =
  | "define-icp"
  | "build-plan"
  | "schedule"
  | "release-within-limits"
  | "send-on-channels"
  | "signals-return"
  | "classify-reply"
  | "qualified-to-deal"
  | "write-email"
  | "preview-on-devices"
  | "confirm-subscriber"
  | "verify-list"
  | "schedule-issue"
  | "send-through-ses"
  | "health-and-suppression";

export type CaseStudyStat = { value: string; label: string; icon: StatKind };
/** A tool without a logo file is shown by name only. */
export type ToolGroup = { job: string; tools: { name: string; logo?: string }[] };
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
const ILLUSTRATIVE_NOTE = "Names and numbers in the graphics are illustrative.";

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "sequencer",
    name: "Sequencer",
    oneLiner: "One plan that runs a sales team's email, LinkedIn, WhatsApp, SMS, AI calls and dialer, and stops the moment someone replies.",
    company: "graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://graph8.com",
    atAGlance: [
      { value: "105M", label: "outreaches in its peak month", icon: "outreaches" },
      { value: "100K+", label: "events handled every week", icon: "events" },
      { value: "6", label: "channels run from one plan", icon: "channels" },
    ],
    situation: {
      customer: "B2B sales teams doing outbound: a few reps, thousands of people to reach, every week.",
      pain: "They paid for a different tool per channel. No tool knew what the others had sent, so people who had already replied kept getting follow-ups, and inboxes that sent too much landed in spam.",
      toolsTheyJuggled: [
        {
          job: "Email",
          tools: [
            { name: "Instantly", logo: "/logos/instantly.png" },
            { name: "lemlist", logo: "/logos/lemlist.png" },
          ],
        },
        {
          job: "LinkedIn",
          tools: [{ name: "HeyReach", logo: "/logos/heyreach.png" }, { name: "Waalaxy", logo: "/logos/waalaxy.png" }],
        },
        { job: "SMS and WhatsApp", tools: [{ name: "Twilio", logo: "/logos/twilio.svg" }] },
        {
          job: "Calls",
          tools: [
            { name: "Aircall", logo: "/logos/aircall.png" },
            { name: "Orum", logo: "/logos/orum.png" },
          ],
        },
        {
          job: "Running the plan",
          tools: [
            { name: "Outreach", logo: "/logos/outreach.png" },
            { name: "Salesloft", logo: "/logos/salesloft.png" },
            { name: "Apollo", logo: "/logos/apollo.png" },
          ],
        },
        {
          job: "CRM",
          tools: [
            { name: "HubSpot", logo: "/logos/hubspot.png" },
            { name: "Salesforce", logo: "/logos/salesforce.svg" },
          ],
        },
      ],
    },
    task: {
      whatIOwned:
        "I built Sequencer, graph8's core product: the plan, the schedule, the worker that sends, and what happens when someone answers.",
      constraints: [
        "105M outreaches in its peak month, about 3.5M a day",
        "A daily limit for every inbox and seat",
        "New inboxes ramp up slowly",
        "Only inside the team's send windows",
        "One unsubscribe counts on every channel",
        "Many customers share one worker",
        "Never send the same step twice",
      ],
    },
    actionNote: ILLUSTRATIVE_NOTE,
    actionSteps: [
      {
        title: "Define the ICP",
        detail: "Filters like title, industry and company size become a list of real people to reach.",
        graphic: "define-icp",
      },
      {
        title: "Build the plan",
        detail: "Email, LinkedIn, WhatsApp, SMS and calls in any order, with waits in between. Written once, run for everyone.",
        graphic: "build-plan",
      },
      {
        title: "Schedule",
        detail: "Steps go out only inside the send window, in the schedule's time zone. Each person keeps their own minute.",
        graphic: "schedule",
      },
      {
        title: "The worker releases people within limits",
        detail: "It picks up whoever is due and checks their inbox or seat. Full for today? That person waits for the next working day.",
        graphic: "release-within-limits",
      },
      {
        title: "Send on each channel",
        detail: "Gmail and SMTP inboxes, LinkedIn through Netrion, WhatsApp and SMS through Twilio, an AI voice call, or a task in a rep's dialer.",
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
        { before: "A tool for every channel", after: "One plan for email, LinkedIn, WhatsApp, SMS, AI calls and dialer" },
        { before: "Daily limits tracked by hand", after: "Enforced for every inbox and seat" },
        { before: "Follow-ups after someone answered", after: "The plan stops on the reply" },
        { before: "Unsubscribes handled tool by tool", after: "One unsubscribe counts everywhere" },
      ],
      outcomes: ["graph8's core product", "105M outreaches in its peak month, about 3.5M a day", "100K+ events handled every week"],
    },
    builtWith: ["Python", "FastAPI", "DynamoDB", "PostgreSQL", "Redis", "Gmail API", "SMTP", "Twilio", "Next.js", "React"],
    todo: ["Real funnel numbers: reply rate, meetings booked, deals", "Exact months I worked on Sequencer"],
  },
  {
    slug: "newsletter",
    name: "Newsletter",
    oneLiner: "Your own digest. Visualize, write and edit or let agents do what you like: a complete newsletter product, built end to end.",
    company: "graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://graph8.com",
    atAGlance: [
      { value: "118", label: "organizations on graph8 send with it", icon: "organizations" },
      { value: "End to end", label: "editor, subscribers and sending, built by me", icon: "solo" },
      { value: "1", label: "suppression list shared with every channel", icon: "suppression" },
    ],
    situation: {
      customer: "Teams on graph8 who wanted to send a newsletter without buying another tool.",
      pain: "Writing, previewing, sending and list clean-up lived in a separate product, and that product never knew who had already unsubscribed from the team's sales email.",
      toolsTheyJuggled: [
        {
          job: "Newsletters",
          tools: [
            { name: "Mailchimp", logo: "/logos/mailchimp.png" },
            { name: "beehiiv", logo: "/logos/beehiiv.png" },
          ],
        },
      ],
    },
    task: {
      whatIOwned: "The whole product: the editor, the subscriber list, scheduling, sending through Amazon SES, and what happens after a bounce.",
      constraints: [
        "One Amazon SES account shared by every organization",
        "SES is for the newsletter only",
        "Subscribers confirm by email first",
        "Bad addresses are caught before the send",
        "An unsubscribe counts on every channel",
      ],
    },
    actionNote: ILLUSTRATIVE_NOTE,
    actionSteps: [
      {
        title: "Write",
        detail: "One HTML email editor. Edit visually or in the code view, and the preview updates as you type.",
        graphic: "write-email",
      },
      {
        title: "Preview on each device",
        detail: "Switch between desktop and phone before anyone receives it.",
        graphic: "preview-on-devices",
      },
      {
        title: "Subscribers confirm first",
        detail: "Double opt-in: a new subscriber clicks a link in a confirmation email before they are sent anything.",
        graphic: "confirm-subscriber",
      },
      {
        title: "Verify the list",
        detail: "Bulk verification runs in the background and flags the addresses that would bounce.",
        graphic: "verify-list",
      },
      {
        title: "Schedule",
        detail: "Pick a day and a time. The issue waits in a queue and sends itself.",
        graphic: "schedule-issue",
      },
      {
        title: "Send through Amazon SES",
        detail: "Every organization's sends share one pace, kept under the account's limit. A throttled email is retried, not dropped.",
        graphic: "send-through-ses",
      },
      {
        title: "Watch health, suppress everywhere",
        detail: "Bounces and complaints update mailbox health live. Anyone on the suppression list is skipped on every channel.",
        graphic: "health-and-suppression",
      },
    ],
    decisions: [
      {
        chose: "One sending pace shared by every organization",
        over: "each send going out as fast as it can",
        because:
          "Amazon SES gives the whole account one rate. A shared limiter paces every send at 80% of it, and a throttled email goes back in the queue to try again later.",
      },
      {
        chose: "Suppress a soft bounce only after three different issues",
        over: "suppressing on the first bounce, or never",
        because:
          "A full mailbox fixes itself, so one soft bounce means nothing. A mailbox that bounces issue after issue is dead and drags down delivery for everyone. A hard bounce is suppressed at once.",
      },
      {
        chose: "Ignore opens and clicks in the first 10 seconds",
        over: "counting every event Amazon SES reports",
        because:
          "Security scanners open every email and click every link the instant it lands. Counting them inflates the open rate and hides who really read it.",
      },
    ],
    result: {
      beforeAfter: [
        { before: "A separate newsletter tool", after: "Newsletters inside the platform the team already uses" },
        { before: "Unsubscribes tracked tool by tool", after: "One suppression list for every channel" },
        { before: "Bad addresses found after sending", after: "The list is verified before the send" },
      ],
      outcomes: ["Used by 118 organizations on graph8, built to scale with them", "Built end to end: editor, subscribers, scheduling and sending"],
    },
    builtWith: ["Amazon SES", "Python", "FastAPI", "PostgreSQL", "Redis", "Next.js", "React"],
    todo: ["Real send volume and open rates", "Keep or drop the graph8 link"],
  },
  {
    slug: "netrion",
    name: "Netrion Labs",
    oneLiner: "Your LinkedIn account, automate your activity or respond to who interacts with you.",
    company: "graph8",
    role: "Full-stack engineer",
    dates: GRAPH8_DATES,
    externalUrl: "https://netrionlabs.com",
    atAGlance: [
      { value: "7", label: "kinds of LinkedIn action per seat", icon: "actions" },
      { value: "4", label: "ways in: API keys, OAuth, webhooks and an MCP server", icon: "integrations" },
      { value: "Daily", label: "safety limits and a warm-up ramp on each seat", icon: "limits" },
    ],
    situation: {
      customer: "Sales teams paying for several LinkedIn Sales Navigator seats, and the tools they already run.",
      pain: "LinkedIn lived apart from everything else. Each rep worked their own account by hand, and no CRM, sequencer or AI agent could act on it safely.",
    },
    task: {
      whatIOwned: "I built Netrion: the service that runs every seat within safe limits and opens it to other systems, starting with Sequencer.",
      constraints: [
        "Daily budget per seat and per action",
        "New seats warm up slowly",
        "Conversations stay with the rep's own account",
        "An API key reaches only what it is scoped to",
        "Other systems hear about connects and replies right away",
      ],
    },
    actionSteps: [
      { title: "Connect a seat", detail: "A rep links their LinkedIn or Sales Navigator account once. Netrion is built on Unipile and acts as that rep." },
      { title: "Open it to any system", detail: "Scoped API keys and OAuth let a CRM, a sequencer or a script use a seat, and only what it was given." },
      { title: "Run playbooks", detail: "A playbook chains actions like connect, message and InMail. An LLM drafts each message for the person." },
      { title: "Stay within limits", detail: "Every seat has a daily budget for each action, and new seats ramp up slowly." },
      { title: "One inbox", detail: "Replies from every seat land in one unified inbox." },
      { title: "Tell other systems", detail: "Outbound webhooks report connects and replies as they happen. Its own MCP server lets AI agents use it directly." },
    ],
    decisions: [],
    result: {
      beforeAfter: [
        { before: "Each rep working LinkedIn by hand", after: "Every seat run from one place, within daily limits" },
        { before: "LinkedIn cut off from the team's other tools", after: "Any system can use it: API keys, OAuth, webhooks or MCP" },
      ],
      outcomes: ["Sequencer's LinkedIn steps run through Netrion"],
    },
    builtWith: ["TypeScript", "Node / Express", "BullMQ", "Prisma", "PostgreSQL", "Redis", "Unipile", "MCP", "Next.js", "shadcn/ui"],
    todo: ["Real numbers: seats, teams, actions a day", "Decisions (2-4)", "Step graphics", "Exact months"],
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
      { value: "60M+", label: "profiles searched in plain English", icon: "profiles" },
      { value: "< 60s", label: "to a ranked shortlist", icon: "time" },
      { value: "200", label: "top matches get contact details automatically", icon: "contacts" },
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
      { value: "+400%", label: "signups from the referral loop I designed and built", icon: "signups" },
      { value: "250", label: "users, funnelled into Qlu", icon: "users" },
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
    oneLiner: "Turning a consumer AI app with 34M users into something businesses can buy and build on.",
    company: "imagine.art",
    role: "Full-stack engineer",
    dates: "Jun 2024 – Feb 2025",
    atAGlance: [
      { value: "1,000+", label: "enterprise customers on the SDKs", icon: "customers" },
      { value: "4x", label: "faster dispute resolution", icon: "speed" },
      { value: "30%", label: "less time spent debugging", icon: "debugging" },
      { value: "34M", label: "users kept in sync by feature flags", icon: "users" },
    ],
    situation: {
      customer: "Companies that wanted Imagine's GenAI inside their own products, and the team running the platform.",
      pain: "The SDKs were not ready to sell, payment disputes were slow to resolve, and a failing request was hard to follow across services.",
    },
    task: {
      whatIOwned: "Reworking the TypeScript and Python SDKs, a payments dashboard, tracing across services and a feature-flag service.",
      constraints: ["1,000+ enterprise customers", "34M users", "Many microservices"],
    },
    actionSteps: [
      { title: "SDKs", detail: "Reworked the TypeScript and Python SDKs and added new features and commercial APIs they did not have before." },
      { title: "Payments", detail: "A payments dashboard that made resolving customer disputes four times faster." },
      { title: "Tracing", detail: "OpenTelemetry and Tempo follow a request across every service." },
      { title: "Feature flags", detail: "Per-user flag state stays in sync for 34M users." },
    ],
    decisions: [],
    result: {
      beforeAfter: [
        { before: "Slow payment disputes", after: "Resolved 4x faster" },
        { before: "Debugging across services by hand", after: "30% less time, with one trace per request" },
      ],
      outcomes: ["SDKs sold to 1,000+ enterprise customers", "Flags in sync for 34M users"],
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
