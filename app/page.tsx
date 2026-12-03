import "./page.css";
import Ambient from "@/components/Ambient";
import CopyEmailButton from "@/components/CopyEmailButton";
import DeliverabilityLoop from "@/components/DeliverabilityLoop";
import LiveOutreachCounter from "@/components/LiveOutreachCounter";
import SeatBudgets from "@/components/SeatBudgets";
import SequencerViz from "@/components/sequencer/SequencerViz";
import { BUILD_STEPS, DOMAINS, EMAIL, EXPERIENCE, HEADLINE_STATS, LINKEDIN_URL, STACK } from "./content";

const NAV_LINKS = [
  { href: "#work", label: "Work" },
  { href: "#how", label: "How I build" },
  { href: "#domains", label: "Domains" },
  { href: "#stack", label: "Stack" },
  { href: "#experience", label: "Experience" },
];

function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((item) => <span key={item} className="chip">{item}</span>)}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <Ambient />

      <nav className="nav" aria-label="Main">
        <div className="wrap">
          <a href="#" className="nav-name">Musa Chughtai</a>
          <ul>{NAV_LINKS.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
          <a href={`mailto:${EMAIL}`} className="btn">Get in touch</a>
        </div>
      </nav>

      <main>
        <header className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="wrap">
            <span className="badge mono"><i />Open to product engineering roles · Remote</span>
            <h1 className="hero-title">
              I imagine products.<br />
              <span className="hero-accent">Then I ship them.</span>
            </h1>
            <p className="hero-lede">
              I&apos;m Musa, a <strong>product engineer</strong>. For five years I&apos;ve taken rough ideas from founders and
              customers and turned them into systems that sell: AI recruiting search, and a <strong>multi-channel
              outreach engine</strong> that sends across email, LinkedIn and phone at 100M a month.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#work">See the work →</a>
              <a className="btn" href="/MMChughtai.pdf">Resume</a>
              <CopyEmailButton email={EMAIL} />
            </div>

            <div className="hero-live mono">
              <span className="pulse" aria-hidden="true" />
              <LiveOutreachCounter />
              <span className="muted">outreaches this month at Sequencer scale · ~38 per second</span>
            </div>

            <dl className="stats">
              {HEADLINE_STATS.map((stat) => (
                <div key={stat.value} className="stat">
                  <dt>{stat.value}</dt>
                  <dd>{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section id="work">
          <div className="wrap">
            <p className="label">01 / Selected work</p>
            <h2 className="h2">One engine instead of a stack of subscriptions.</h2>
            <p className="intro">
              Sales teams pay for one tool per channel. I built the system that runs all of them from a single sequence,
              keeps every mailbox and LinkedIn seat safe, and closes the loop when someone replies.
            </p>

            <article className="card reveal flagship">
              <Chips items={["Python", "FastAPI", "Postgres", "DynamoDB", "Celery", "Temporal", "Redis"]} />
              <h3>Sequencer</h3>
              <p className="case-lede">
                Graph8&apos;s core product. An SDR builds one sequence; a worker picks the next contacts fairly across
                organizations, checks every channel&apos;s daily limit with a two-step look-ahead, and sends as much as it
                safely can across email, LinkedIn, AI voice and a human dialer.
              </p>
              <SequencerViz />
            </article>

            <div className="case-grid">
              <article className="card reveal">
                <Chips items={["Gmail API", "SMTP", "AWS SES", "Pub/Sub", "Redis"]} />
                <h3>Deliverability autopilot</h3>
                <p>
                  Google, Microsoft and SMTP mailboxes that warm up over 42 days, get a live health verdict from bounce
                  rate and inbox placement, and pause themselves before they burn a domain. Opt-outs hold on every channel.
                </p>
                <DeliverabilityLoop />
              </article>

              <article className="card reveal">
                <Chips items={["TypeScript", "Express", "Next.js", "Prisma", "BullMQ", "Kubernetes"]} />
                <h3>Sales Navigator, as a platform</h3>
                <p>
                  A multi-tenant SaaS that puts every Sales Navigator seat behind one API: connection requests, InMail,
                  search, likes, comments and publishing, each seat with its own safety caps. Wired into Sequencer as a
                  channel with signed webhooks.
                </p>
                <SeatBudgets />
              </article>
            </div>

            <div className="mini-grid">
              <article className="card reveal">
                <span className="label">Graph8</span>
                <h3>Newsletter product</h3>
                <p>Authoring, scheduling, sending and subscribers, with an HTML editor that has live preview and device emulation.</p>
                <p className="mini-number">900+ orgs</p>
              </article>
              <article className="card reveal">
                <span className="label">Qlu.ai</span>
                <h3>AI search over 60M people</h3>
                <p>Natural language plus custom filters plus LLMs, returning a ranked shortlist. Research went from days to seconds.</p>
                <p className="mini-number">&lt; 60 sec</p>
              </article>
              <article className="card reveal">
                <span className="label">Qlu.ai</span>
                <h3>Yori.ai extension</h3>
                <p>Summarizes any LinkedIn profile and funnels users into Qlu, growing through a referral loop I designed.</p>
                <p className="mini-number">+400% signups</p>
              </article>
            </div>
          </div>
        </section>

        <section id="how">
          <div className="wrap">
            <div className="split">
              <div>
                <p className="label">02 / How I build</p>
                <h2 className="h2">From a sentence a customer said to a system that scales.</h2>
              </div>
              <p className="muted">
                Most of my projects started as a client describing a problem out loud. I talk to sales, PMs and
                customers directly, ship the smallest version that proves the idea, then build in the limits and
                observability that let it grow.
              </p>
            </div>
            <ol className="steps card reveal">
              {BUILD_STEPS.map((step, index) => (
                <li key={step.name} style={{ animationDelay: `${index * 1.2}s` }}>
                  <span className="mono">0{index + 1}</span>
                  <b>{step.name}</b>
                  <span className="muted">{step.detail}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="domains">
          <div className="wrap">
            <p className="label">03 / Domains</p>
            <h2 className="h2">I learn the market, not just the codebase.</h2>
            <div className="mini-grid">
              {DOMAINS.map((domain) => (
                <article key={domain.name} className="card reveal">
                  <span className="label">{domain.company}</span>
                  <h3>{domain.name}</h3>
                  <ul className="domain-list">{domain.points.map((point) => <li key={point}>{point}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="stack">
          <div className="wrap">
            <p className="label">04 / Stack</p>
            <h2 className="h2">Tools I reach for.</h2>
            <dl className="stack">
              {STACK.map((row) => (
                <div key={row.group} className="stack-row reveal">
                  <dt>{row.group}</dt>
                  <dd><Chips items={row.tools} /></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="experience">
          <div className="wrap">
            <p className="label">05 / Experience</p>
            <h2 className="h2">Where I&apos;ve built.</h2>
            {EXPERIENCE.map((job) => (
              <div key={job.company} className="job reveal">
                <p className="mono muted">{job.when}<br />{job.where}</p>
                <div>
                  <h3>{job.company}</h3>
                  <p className="job-role">{job.role}</p>
                  <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
                </div>
              </div>
            ))}
            <div className="job reveal">
              <p className="mono muted">2018 – 2022</p>
              <div><h3>GIK Institute</h3><p className="job-role">BSc Mechanical Engineering</p></div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <p className="label">06 / Contact</p>
            <h2 className="h2">Have an idea? <span className="hero-accent">Let&apos;s build it.</span></h2>
            <p className="intro">I&apos;m looking for teams where engineers own the product. Remote, worldwide.</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={`mailto:${EMAIL}`}>Email me</a>
              <CopyEmailButton email={EMAIL} />
              <a className="btn" href={LINKEDIN_URL} rel="noopener" target="_blank">LinkedIn ↗</a>
              <a className="btn" href="/MMChughtai.pdf">Resume</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap"><span>© 2026 Musa Chughtai</span><span className="mono">built with Next.js · static · ~0 runtime</span></div>
      </footer>
    </>
  );
}
