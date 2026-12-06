import { nextCaseStudyAfter, type CaseStudy } from "@/app/case-studies";
import ActionStepper from "./ActionStepper";
import HeroGraphic from "./HeroGraphic";
import StatIcon from "@/components/StatIcon";

// One case study in STAR order: hero, numbers, Situation beside Task, Action, Decisions beside Result and Built with, next product.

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
      <div>
        <h1 className="cs-title" id={titleId}>{study.name}</h1>
        <p className="cs-one-liner">{study.oneLiner}</p>
      </div>
      <div className="cs-hero-meta">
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
      </div>
    </header>
  );
}

function AtAGlance({ study }: { study: CaseStudy }) {
  return (
    <dl className="cs-glance on-surface" aria-label="At a glance">
      {study.atAGlance.map((stat) => (
        <div key={stat.label}>
          <dt>
            <StatIcon kind={stat.icon} isAnimated />
            {stat.value}
          </dt>
          <dd>{stat.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Situation({ study }: { study: CaseStudy }) {
  const { customer, pain, toolsTheyJuggled } = study.situation;
  return (
    <section className="card cs-brief">
      <h2 className="label">Situation</h2>
      <h3>{customer}</h3>
      <p>{pain}</p>
      {toolsTheyJuggled && (
        <>
          <p className="cs-kicker mono">The tools they juggled</p>
          <ul className="cs-tools">
            {toolsTheyJuggled.map((group) => (
              <li key={group.job}>
                <span className="cs-tools-job mono">{group.job}</span>
                <span className="chips">
                  {group.tools.map((tool) => (
                    <span key={tool.name} className="chip">
                      {tool.logo && <img src={tool.logo} alt="" width={18} height={18} loading="lazy" />}
                      {tool.name}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Task({ study }: { study: CaseStudy }) {
  return (
    <section className="card cs-brief">
      <h2 className="label">Task</h2>
      <h3>{study.task.whatIOwned}</h3>
      <p className="cs-kicker mono">Constraints</p>
      <ul className="cs-ticks">
        {study.task.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}
      </ul>
    </section>
  );
}

function Action({ study }: { study: CaseStudy }) {
  return (
    <section>
      <div className="cs-section-head">
        <h2 className="label">Action</h2>
        <p className="cs-section-title">How it works, step by step.</p>
        {study.actionNote && <p className="cs-note mono">{study.actionNote}</p>}
      </div>
      <ActionStepper steps={study.actionSteps} />
    </section>
  );
}

function Decisions({ study }: { study: CaseStudy }) {
  if (study.decisions.length === 0) return null;
  return (
    <section>
      <div className="cs-section-head">
        <h2 className="label">Decisions</h2>
        <p className="cs-section-title">The trade-offs I made.</p>
      </div>
      <div className="cs-decisions">
        {study.decisions.map((decision) => (
          <article key={decision.chose} className="card cs-decision">
            <h3>{decision.chose}</h3>
            <p className="cs-over"><span className="mono">over</span> {decision.over}</p>
            <p><span className="mono cs-because">because</span> {decision.because}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Result({ study }: { study: CaseStudy }) {
  const { beforeAfter, outcomes } = study.result;
  if (beforeAfter.length === 0 && outcomes.length === 0) return null;
  return (
    <section>
      <div className="cs-section-head">
        <h2 className="label">Result</h2>
        <p className="cs-section-title">Before and after.</p>
      </div>
      {beforeAfter.length > 0 && (
        <ul className="cs-before-after">
          {beforeAfter.map((change) => (
            <li key={change.before}>
              <span className="cs-before"><span className="mono">Before</span>{change.before}</span>
              <span className="cs-arrow" aria-hidden="true">→</span>
              <span className="cs-after"><span className="mono">After</span>{change.after}</span>
            </li>
          ))}
        </ul>
      )}
      {outcomes.length > 0 && (
        <ul className="cs-ticks cs-outcomes">
          {outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
        </ul>
      )}
    </section>
  );
}

function BuiltWith({ study }: { study: CaseStudy }) {
  return (
    <section className="cs-built-with">
      <h2 className="label">Built with</h2>
      <Chips items={study.builtWith} />
    </section>
  );
}

type NextProductProps = { study: CaseStudy; onClose: () => void; onShowStudy: (slug: string) => void };

function NextProduct({ study, onClose, onShowStudy }: NextProductProps) {
  const nextStudy = nextCaseStudyAfter(study.slug);
  return (
    <footer className="cs-next">
      <div>
        <h2 className="label">Next product</h2>
        <p className="cs-section-title">{nextStudy.name}</p>
        <p className="cs-next-one-liner">{nextStudy.oneLiner}</p>
      </div>
      <div className="cs-next-actions">
        <button type="button" className="btn" onClick={onClose}>← Back to all work</button>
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
      </div>
    </footer>
  );
}

type CaseStudyContentProps = NextProductProps & { titleId: string };

export default function CaseStudyContent({ study, titleId, onClose, onShowStudy }: CaseStudyContentProps) {
  return (
    <div className="cs-body">
      <Hero study={study} titleId={titleId} />
      <AtAGlance study={study} />
      <HeroGraphic slug={study.slug} />
      <div className="cs-pair">
        <Situation study={study} />
        <Task study={study} />
      </div>
      <Action study={study} />
      <div className="cs-pair">
        <Decisions study={study} />
        <div className="cs-outcome-column">
          <Result study={study} />
          <BuiltWith study={study} />
        </div>
      </div>
      <NextProduct study={study} onClose={onClose} onShowStudy={onShowStudy} />
    </div>
  );
}
