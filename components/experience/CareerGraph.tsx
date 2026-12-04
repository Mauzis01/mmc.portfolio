import { CAREER, GROWTH_ARC, OFF_THE_CLOCK, type CareerBranch, type CareerStop } from "@/app/content";
import "./career-graph.css";

// Where a company branch leaves my own line (fork, drawn at the bottom) and where it comes back (merge, at the top).
const CURVE_PATHS = {
  fork: "M9 24 C9 10 33 14 33 0",
  merge: "M33 24 C33 10 9 14 9 0",
};

const NEWEST_STOP = CAREER[0].roles[0].stops[0];

function Curve({ joins }: { joins: "fork" | "merge" }) {
  return (
    <svg className="cg-curve" data-joins={joins} viewBox="0 0 42 24" width="42" height="24" aria-hidden="true">
      <path d={CURVE_PATHS[joins]} />
    </svg>
  );
}

// A native <details>: opens by click, Enter or Space, and still opens with JavaScript off.
function Stop({ stop }: { stop: CareerStop }) {
  return (
    <li>
      <details className="cg-stop" open={stop === NEWEST_STOP}>
        <summary>
          <b>{stop.name}</b>
          <span className="cg-headline">{stop.headline}</span>
          {stop.number && <span className="cg-number mono">{stop.number}</span>}
        </summary>
        <p className="cg-detail">{stop.detail}</p>
      </details>
    </li>
  );
}

function Branch({ branch }: { branch: CareerBranch }) {
  const isCompany = branch.lane === "company";
  return (
    <li className="cg-branch" data-lane={branch.lane} data-colour={branch.colour} data-current={branch.isCurrent}>
      {isCompany && !branch.isCurrent && <Curve joins="merge" />}
      <div className="cg-company">
        {branch.isCurrent && <span className="pulse cg-now" aria-hidden="true" />}
        <h3>{branch.company}</h3>
        <span className="cg-what">{branch.what}</span>
        <span className="cg-when mono">{branch.when}</span>
      </div>
      {branch.roles.map((role) => (
        <div key={role.id} id={`career-${role.id}`} className="cg-role">
          {role.title && (
            <p className="cg-role-tag">
              <span className="cg-role-title">{role.title}</span>
              {role.when && <span className="mono">{role.when}</span>}
            </p>
          )}
          <ol>{role.stops.map((stop) => <Stop key={stop.name} stop={stop} />)}</ol>
        </div>
      ))}
      {isCompany && <Curve joins="fork" />}
    </li>
  );
}

/** My career as a commit graph: companies branch off my own line, every product is a stop with a headline. */
export default function CareerGraph() {
  return (
    <div className="card reveal cg">
      <ol className="cg-arc mono" aria-label="How I grew, oldest first">
        {GROWTH_ARC.map((step) => (
          <li key={step.roleId}><a href={`#career-${step.roleId}`}>{step.label}</a></li>
        ))}
      </ol>
      <ol className="cg-graph">
        {CAREER.map((branch) => <Branch key={branch.company} branch={branch} />)}
      </ol>
      <p className="cg-off-clock mono">Off the clock: {OFF_THE_CLOCK.join(" · ")}</p>
    </div>
  );
}
