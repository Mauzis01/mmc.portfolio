import "./page.css";
import Ambient from "@/components/Ambient";
import ExperienceDeck from "@/components/experience/ExperienceDeck";
import BuildWheel from "@/components/how/BuildWheel";
import LiveOutreachCounter from "@/components/LiveOutreachCounter";
import NetrionPanel from "@/components/panels/NetrionPanel";
import NewsletterPanel from "@/components/panels/NewsletterPanel";
import OtherWorkRail from "@/components/panels/OtherWorkRail";
import SequencerPanel from "@/components/panels/SequencerPanel";
import StackReel from "@/components/stack/StackReel";
import ThemePicker from "@/components/theme/ThemePicker";
import CaseStudyModal from "@/components/case-study/CaseStudyModal";
import {
  EMAIL,
  GITHUB_URL,
  HEADLINE_STATS,
  LINKEDIN_URL,
  PRODUCTS_BELT,
  SHOW_THEME_PICKER,
} from "./content";

const NAV_LINKS = [
  { href: "#how", label: "How I build" },
  { href: "#work", label: "Work" },
  { href: "#stack", label: "Stack" },
  { href: "#experience", label: "Experience" },
];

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

export default function Home() {
  return (
    <>
      <a className="skip" href="#how">Skip to content</a>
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
            <div className="hero-top">
              <div className="hero-intro">
                <p className="label">Musa Chughtai · Product engineer</p>
                <h1 className="hero-title">
                  I turn rough ideas into <span className="mark">products people use.</span>
                </h1>
                <p className="hero-lede">
                  Hi, I am Musa. Let me tell you a little about myself. I am a <b>product engineer</b> who has spent my
                  whole career in <b>B2B SaaS</b>, and I love turning ideas into products that people use and rely on
                  for their daily work. I have worked with <b>recruitment executives, GTM engineers and SMB owners</b>,
                  learned how their days actually run, and built <b>AI products</b> around them that make their
                  workflows faster. The biggest one so far is <b>Sequencer</b>, which automated cold outreach at a huge
                  scale. Scroll down to take a look :)
                </p>
                <div className="hero-live mono">
                  <span className="pulse" aria-hidden="true" />
                  <LiveOutreachCounter />
                  <span className="muted">outreaches this month at Sequencer scale</span>
                </div>
              </div>
              <figure className="hero-photo">
                <img src="/musa-cutout.webp" width={880} height={1178} alt="Musa, smiling, hands in his jacket pockets" fetchPriority="high" />
              </figure>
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
          <a className="scroll-cue mono" href="#how">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 9l7 7 7-7" />
            </svg>
            Scroll to begin
          </a>
        </header>

        <section id="how">
          <div className="wrap">
            <div className="split">
              <div>
                <p className="label">01 / How I build</p>
                <h2 className="h2">From a sentence a customer said to a product that scales.</h2>
              </div>
              <p className="muted">The same six steps every time. What I learn at scale is the next thing I listen to.</p>
            </div>
            <BuildWheel />
          </div>
        </section>

        <section id="work">
          <div className="wrap chapter">
            <div className="chapter-head">
              <p className="label">02 / What I&apos;ve built</p>
              <h2 className="h2">I don&apos;t ship features. I build the whole product.</h2>
              <p className="intro">Three I took from a customer&apos;s problem to production. Each runs below as a simulation.</p>
            </div>
            <SequencerPanel />
            <NewsletterPanel />
            <NetrionPanel />
          </div>
        </section>

        <OtherWorkRail />

        <section id="stack">
          <div className="stack-pin">
            <div className="wrap">
              <p className="label">03 / Stack</p>
              <h2 className="h2">Every tool, tied to what it built.</h2>
              <p className="intro">Pick a product on the line to reel in the tools it was built with.</p>
            </div>
            <StackReel />
          </div>
        </section>

        <section id="experience">
          <div className="wrap">
            <p className="label">04 / Experience</p>
            <h2 className="h2">I imagine it, then I ship it.</h2>
            <p className="intro">Three companies, one card each: the role and what I shipped there.</p>
            <ExperienceDeck />
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <p className="label">05 / Contact</p>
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
