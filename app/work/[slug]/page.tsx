import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Ambient from "@/components/Ambient";
import ActionStepper from "@/components/case-study/ActionStepper";
import HeroGraphic from "@/components/case-study/HeroGraphic";
import "@/components/case-study/case-study.css";
import ThemePicker from "@/components/theme/ThemePicker";
import { CASE_STUDIES, findCaseStudy, nextCaseStudyAfter, type CaseStudy } from "@/app/case-studies";
import { EMAIL, SHOW_THEME_PICKER } from "@/app/content";

type CaseStudyRoute = { params: Promise<{ slug: string }> };

// Static export: only the slugs listed here exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: CaseStudyRoute): Promise<Metadata> {
  const { slug } = await params;
  const study = findCaseStudy(slug);
  if (!study) return {};
  return { title: `${study.name} · Musa Chughtai`, description: study.oneLiner };
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((item) => <span key={item} className="chip">{item}</span>)}
    </div>
  );
}

function Hero({ study }: { study: CaseStudy }) {
  return (
    <header className="cs-hero">
      <div className="wrap">
        <p className="label">Case study / {study.company}</p>
        <h1 className="cs-title">{study.name}</h1>
        <p className="cs-one-liner">{study.oneLiner}</p>
        <dl className="cs-facts">
          <div><dt>Role</dt><dd>{study.role}</dd></div>
          <div><dt>Company</dt><dd>{study.company}</dd></div>
          <div><dt>When</dt><dd>{study.dates}</dd></div>
        </dl>
        {study.externalUrl && (
          <a className="btn" href={study.externalUrl} target="_blank" rel="noopener">
            Visit {new URL(study.externalUrl).hostname.replace("www.", "")} ↗
          </a>
        )}
        <HeroGraphic slug={study.slug} />
      </div>
    </header>
  );
}

function AtAGlance({ study }: { study: CaseStudy }) {
  return (
    <section aria-label="At a glance" className="cs-glance-section">
      <div className="wrap">
        <dl className="cs-glance on-surface">
          {study.atAGlance.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.value}</dt>
              <dd>{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Situation({ study }: { study: CaseStudy }) {
  const { customer, pain, toolsTheyJuggled } = study.situation;
  return (
    <section>
      <div className="wrap cs-two-columns">
        <div>
          <p className="label">Situation</p>
          <h2 className="h2">{customer}</h2>
          <p className="intro">{pain}</p>
        </div>
        {toolsTheyJuggled && (
          <ul className="card reveal cs-tools" aria-label="The tools they juggled">
            {toolsTheyJuggled.map((group) => (
              <li key={group.job}>
                <span className="cs-tools-job mono">{group.job}</span>
                <span className="chips">
                  {group.tools.map((tool) => (
                    <span key={tool.name} className="chip">
                      <img src={tool.logo} alt="" width={20} height={20} loading="lazy" />
                      {tool.name}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Task({ study }: { study: CaseStudy }) {
  return (
    <section>
      <div className="wrap">
        <p className="label">Task</p>
        <h2 className="h2 cs-statement">{study.task.whatIOwned}</h2>
        <p className="cs-kicker mono">Constraints</p>
        <Chips items={study.task.constraints} />
      </div>
    </section>
  );
}

function Action({ study }: { study: CaseStudy }) {
  return (
    <section>
      <div className="wrap">
        <p className="label">Action</p>
        <h2 className="h2">How it works, step by step.</h2>
        {study.actionNote && <p className="cs-note mono">{study.actionNote}</p>}
        <ActionStepper steps={study.actionSteps} />
      </div>
    </section>
  );
}

function Decisions({ study }: { study: CaseStudy }) {
  if (study.decisions.length === 0) return null;
  return (
    <section>
      <div className="wrap">
        <p className="label">Decisions</p>
        <h2 className="h2">The trade-offs I made.</h2>
        <div className="cs-decisions">
          {study.decisions.map((decision) => (
            <article key={decision.chose} className="card reveal cs-decision">
              <p className="cs-kicker mono">Chose</p>
              <h3>{decision.chose}</h3>
              <p className="cs-over"><span className="mono">over</span> {decision.over}</p>
              <p><span className="mono cs-because">because</span> {decision.because}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Result({ study }: { study: CaseStudy }) {
  const { beforeAfter, outcomes } = study.result;
  if (beforeAfter.length === 0 && outcomes.length === 0) return null;
  return (
    <section>
      <div className="wrap">
        <p className="label">Result</p>
        <h2 className="h2">Before and after.</h2>
        {beforeAfter.length > 0 && (
          <ul className="cs-before-after">
            {beforeAfter.map((change) => (
              <li key={change.before} className="reveal">
                <span className="cs-before"><span className="mono">Before</span>{change.before}</span>
                <span className="cs-arrow" aria-hidden="true">→</span>
                <span className="cs-after"><span className="mono">After</span>{change.after}</span>
              </li>
            ))}
          </ul>
        )}
        {outcomes.length > 0 && (
          <ul className="cs-outcomes">
            {outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

function BuiltWith({ study }: { study: CaseStudy }) {
  return (
    <section>
      <div className="wrap">
        <p className="label">Built with</p>
        <Chips items={study.builtWith} />
      </div>
    </section>
  );
}

function NextProduct({ study }: { study: CaseStudy }) {
  const nextStudy = nextCaseStudyAfter(study.slug);
  return (
    <section>
      <div className="wrap cs-next">
        <div>
          <p className="label">Next product</p>
          <h2 className="h2">{nextStudy.name}</h2>
          <p className="intro">{nextStudy.oneLiner}</p>
        </div>
        <div className="cs-next-actions">
          <Link className="btn btn-primary" href={`/work/${nextStudy.slug}`}>See how it works →</Link>
          <Link className="btn" href="/">← Back to all work</Link>
        </div>
      </div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: CaseStudyRoute) {
  const { slug } = await params;
  const study = findCaseStudy(slug);
  if (!study) notFound();

  return (
    <div className="cs-page">
      <a className="skip" href="#case-study">Skip to the case study</a>
      <Ambient />

      <nav className="nav" aria-label="Main">
        <div className="wrap">
          <Link href="/" className="nav-name">Musa Chughtai</Link>
          <ul>
            <li><Link href="/">← All work</Link></li>
          </ul>
          <a href={`mailto:${EMAIL}`} className="btn">Get in touch</a>
        </div>
      </nav>

      <main id="case-study">
        <Hero study={study} />
        <AtAGlance study={study} />
        <Situation study={study} />
        <Task study={study} />
        <Action study={study} />
        <Decisions study={study} />
        <Result study={study} />
        <BuiltWith study={study} />
        <NextProduct study={study} />
      </main>

      {SHOW_THEME_PICKER && <ThemePicker />}
    </div>
  );
}
