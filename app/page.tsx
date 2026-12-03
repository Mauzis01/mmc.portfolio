import "./page.css";
import Ambient from "@/components/Ambient";
import CopyEmailButton from "@/components/CopyEmailButton";
import LiveOutreachCounter from "@/components/LiveOutreachCounter";
import ImaginePanel from "@/components/panels/ImaginePanel";
import NetrionPanel from "@/components/panels/NetrionPanel";
import NewsletterPanel from "@/components/panels/NewsletterPanel";
import QluSearchPanel from "@/components/panels/QluSearchPanel";
import SequencerPanel from "@/components/panels/SequencerPanel";
import YoriPanel from "@/components/panels/YoriPanel";
import ThemePicker from "@/components/theme/ThemePicker";
import {
  BUILD_STEPS,
  DOMAINS,
  EMAIL,
  EXPERIENCE,
  HEADLINE_STATS,
  LINKEDIN_URL,
  PRODUCTS_BELT,
  SHOW_THEME_PICKER,
  STACK,
} from "./content";

const NAV_LINKS = [
  { href: "#graph8", label: "Graph8" },
  { href: "#qlu", label: "Qlu.ai" },
  { href: "#how", label: "How I build" },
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

// Two copies of the list side by side so the CSS loop is seamless; the copy is hidden from screen readers.
function ProductsMarquee() {
  return (
    <div className="marquee" aria-label="Products I've built">
      {[0, 1].map((copy) => (
        <ul key={copy} className="marquee-track" aria-hidden={copy === 1}>
          {PRODUCTS_BELT.map((product) => (
            <li key={product.name}>
              <b>{product.name}</b>
              <span>{product.what}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

function ChapterHeading({ id, number, company, title, intro }: { id: string; number: string; company: string; title: string; intro: string }) {
  return (
    <div className="chapter-head" id={id}>
      <p className="label">{number} / {company}</p>
      <h2 className="h2">{title}</h2>
      <p className="intro">{intro}</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#graph8">Skip to work</a>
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
              I&apos;m Musa, a <strong>product engineer</strong>. For five years I&apos;ve turned rough ideas from founders
              and customers into products people pay for: <strong>AI search that finds the right executive in under a
              minute</strong>, and an <strong>outreach engine</strong> that runs a sales team&apos;s email, LinkedIn and calls
              from one plan.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#graph8">See the work →</a>
              <a className="btn" href="/MMChughtai.pdf">Resume</a>
              <CopyEmailButton email={EMAIL} />
            </div>

            <div className="hero-live mono">
              <span className="pulse" aria-hidden="true" />
              <LiveOutreachCounter />
              <span className="muted">outreaches this month at Sequencer scale · ~38 every second</span>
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
          <ProductsMarquee />
        </header>

        <section>
          <div className="wrap chapter">
            <ChapterHeading
              id="graph8"
              number="01"
              company="Graph8"
              title="Everything a sales team needs to reach people, in one place."
              intro="Sales teams were paying for a different tool for every channel. At Graph8 I built the products that replace that stack: one plan for every channel, a newsletter any team can run, and every LinkedIn seat under one roof."
            />
            <SequencerPanel />
            <NewsletterPanel />
            <NetrionPanel />
          </div>
        </section>

        <section>
          <div className="wrap chapter">
            <ChapterHeading
              id="qlu"
              number="02"
              company="Qlu.ai"
              title="Recruiting research, from days to seconds."
              intro="I started at Qlu.ai in QA and became its founding engineer, leading a small team. I built the AI search recruiters use to find executives, and the growth loop that brought them in."
            />
            <QluSearchPanel />
            <YoriPanel />
          </div>
        </section>

        <section>
          <div className="wrap chapter">
            <ChapterHeading
              id="vyro"
              number="03"
              company="Vyro.ai"
              title="Taking a consumer AI app to enterprise."
              intro="Imagine had millions of users. I helped turn its AI into something businesses could buy, and made the platform easier to run."
            />
            <ImaginePanel />
          </div>
        </section>

        <section id="how">
          <div className="wrap">
            <div className="split">
              <div>
                <p className="label">04 / How I build</p>
                <h2 className="h2">From a sentence a customer said to a product that scales.</h2>
              </div>
              <p className="muted">
                Most of my projects started with a client describing a problem out loud. I talk to sales, PMs and
                customers directly, ship the smallest version that proves the idea, then build in the limits and
                visibility that let it grow.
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
            <p className="label">05 / Stack</p>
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
            <p className="label">06 / Experience</p>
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
            <p className="label">07 / Contact</p>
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
        <div className="wrap"><span>© 2026 Musa Chughtai</span><span className="mono">Next.js · static · ~0 runtime cost</span></div>
      </footer>
      {SHOW_THEME_PICKER && <ThemePicker />}
    </>
  );
}
