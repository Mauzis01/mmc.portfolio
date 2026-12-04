import { nextCaseStudyAfter, type CaseStudy } from "@/app/case-studies";
import ActionStepper from "./ActionStepper";
import HeroGraphic from "./HeroGraphic";

// One case study in STAR order: hero, numbers, Situation, Task, Action, Decisions, Result, Built with, next product.

function Chips({ items }: { items: string[] }) {
  return (
    <div className="chips">
      {items.map((item) => <span key={item} className="chip">{item}</span>)}
    </div>
  );
}

function Hero({ study, titleId }: { study: CaseStudy; titleId: string }) {
  return (
    <header className="cs-hero">
      <div className="wrap">
        <h1 className="cs-title" id={titleId}>{study.name}</h1>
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
                      {tool.logo && <img src={tool.logo} alt="" width={20} height={20} loading="lazy" />}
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

type NextProductProps = { study: CaseStudy; onClose: () => void; onShowStudy: (slug: string) => void };

function NextProduct({ study, onClose, onShowStudy }: NextProductProps) {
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
          <a
            className="btn btn-primary"
            href={`#work/${nextStudy.slug}`}
            onClick={(event) => {
              event.preventDefault();
              onShowStudy(nextStudy.slug);
            }}
          >
            See how {nextStudy.name} works →
          </a>
          <button type="button" className="btn" onClick={onClose}>← Back to all work</button>
        </div>
      </div>
    </section>
  );
}

type CaseStudyContentProps = NextProductProps & { titleId: string };

export default function CaseStudyContent({ study, titleId, onClose, onShowStudy }: CaseStudyContentProps) {
  return (
    <>
      <Hero study={study} titleId={titleId} />
      <AtAGlance study={study} />
      <Situation study={study} />
      <Task study={study} />
      <Action study={study} />
      <Decisions study={study} />
      <Result study={study} />
      <BuiltWith study={study} />
      <NextProduct study={study} onClose={onClose} onShowStudy={onShowStudy} />
    </>
  );
}
