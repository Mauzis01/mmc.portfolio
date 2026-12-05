import "./page.css";
import Ambient from "@/components/Ambient";
import ExperienceDeck from "@/components/experience/ExperienceDeck";
import LiveOutreachCounter from "@/components/LiveOutreachCounter";
import ImaginePanel from "@/components/panels/ImaginePanel";
import NetrionPanel from "@/components/panels/NetrionPanel";
import NewsletterPanel from "@/components/panels/NewsletterPanel";
import QluSearchPanel from "@/components/panels/QluSearchPanel";
import SequencerPanel from "@/components/panels/SequencerPanel";
import StackReel from "@/components/stack/StackReel";
import YoriPanel from "@/components/panels/YoriPanel";
import ThemePicker from "@/components/theme/ThemePicker";
import CaseStudyModal from "@/components/case-study/CaseStudyModal";
import {
  BUILD_STEPS,
  DOMAINS,
  EMAIL,
  GITHUB_URL,
  HEADLINE_STATS,
  LINKEDIN_URL,
  PRODUCTS_BELT,
  SHOW_THEME_PICKER,
} from "./content";

const NAV_LINKS = [
  { href: "#graph8", label: "graph8" },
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
          <div className="hero-glow" aria-hidden="true" />
          {/* The name comes before the cut-out so he stands in front of it. */}
          <h1 className="hero-name">
            <span>Musa</span> <span>Chughtai</span>
          </h1>
          <img className="hero-cutout" src="/musa-cutout.webp" width={370} height={555} alt="Musa, smiling, hands in his jacket pockets" fetchPriority="high" />
          <div className="hero-copy">
            <p className="label">Product engineer</p>
            <p className="hero-punchline">
              I turn rough ideas into <span className="mark">products people use.</span>
            </p>
            <p className="hero-note">
              Mechanical engineer by training, product engineer by curiosity. I build sales tools, recruiting search
              and AI apps used by millions.
            </p>
          </div>
          <a className="scroll-cue mono" href="#graph8">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 9l7 7 7-7" />
            </svg>
            Scroll to begin
          </a>
        </header>

        <section id="about" className="about">
          <div className="wrap">
            <div className="split">
              <div>
                <p className="label">About</p>
                {/* Placeholder about-me: Musa will write his own. */}
                <p className="about-lede">
                  I&apos;m Musa, a product engineer. I trained as a mechanical engineer at GIKI, followed my
                  curiosity into software, and never looked back. Since then I&apos;ve built products for sales
                  teams and recruiters, and AI apps used by millions, from multi-channel outreach to AI search.
                  My favourite part is the start: finding the real problem and shaping it into something people
                  will pay for. The reward is watching it get built and seeing people use it.
                </p>
              </div>
              <div className="about-live mono">
                <span className="pulse" aria-hidden="true" />
                <LiveOutreachCounter />
                <span className="muted">outreaches this month at Sequencer scale</span>
              </div>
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
        </section>

        <section>
          <div className="wrap chapter">
            <ChapterHeading
              id="graph8"
              number="01"
              company="graph8"
              title="Everything a sales team needs to reach people, in one place."
              intro="The products that replace a sales team's stack of tools."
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
              intro="From QA to founding engineer: AI search, and the loop that grew it."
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
              company="imagine.art"
              title="Taking a consumer AI app to enterprise."
              intro="Millions of users already. I made it something businesses could buy."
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
                I talk to customers, ship the smallest proof, then build in the limits that let it grow.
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
                  <Chips items={domain.points} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="stack">
          <div className="wrap">
            <p className="label">05 / Stack</p>
            <h2 className="h2">Every tool, tied to what it built.</h2>
            <p className="intro">Pick a product on the line to reel in the tools it was built with.</p>
          </div>
          <StackReel />
        </section>

        <section id="experience">
          <div className="wrap">
            <p className="label">06 / Experience</p>
            <h2 className="h2">I imagine it, then I ship it.</h2>
            <p className="intro">Three companies, one card each: the role and what I shipped there.</p>
            <ExperienceDeck />
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <p className="label">07 / Contact</p>
            <h2 className="h2">Have an idea? <span className="mark">Let&apos;s build it.</span></h2>
            <p className="intro">I&apos;m looking for teams where engineers own the product. Remote, worldwide.</p>
            <a className="btn btn-primary" href={`mailto:${EMAIL}`}>Email me</a>
            <ul className="social" aria-label="Find me on">
              <li><a className="social-linkedin" href={LINKEDIN_URL} rel="noopener" target="_blank">LinkedIn</a></li>
              <li><a className="social-github" href={GITHUB_URL} rel="noopener" target="_blank">GitHub</a></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap"><span>© 2026 Musa Chughtai</span><span className="mono">Next.js · static · ~0 runtime cost</span></div>
      </footer>
      <CaseStudyModal />
      {SHOW_THEME_PICKER && <ThemePicker />}
    </>
  );
}
