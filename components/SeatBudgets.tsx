// Per-seat LinkedIn daily budgets. Bars refill on a CSS loop, so it ships zero JavaScript.
const BUDGETS = [
  { action: "Connection requests", cap: 25, fill: 0.72, seconds: 9 },
  { action: "Messages & InMail", cap: 25, fill: 0.44, seconds: 11 },
  { action: "Profile views", cap: 60, fill: 0.7, seconds: 7 },
  { action: "Likes & comments", cap: 45, fill: 0.2, seconds: 13 },
];

const EVENTS = ["lead.connected", "lead.message_received", "account.status_changed"];

export default function SeatBudgets() {
  return (
    <div className="panel seats">
      <div className="panel-head"><span>seat · Sarah K. · Sales Navigator</span><span>today&apos;s budget</span></div>
      {BUDGETS.map((budget) => (
        <div key={budget.action} className="seat-row">
          <div className="seat-label"><span>{budget.action}</span><span className="muted">cap {budget.cap}/day</span></div>
          <div className="seat-meter">
            <i style={{ "--fill": budget.fill, animationDuration: `${budget.seconds}s` } as React.CSSProperties} />
          </div>
        </div>
      ))}
      <div className="seat-events">
        {EVENTS.map((event, index) => (
          <span key={event} style={{ animationDelay: `${index * 2}s` }}>→ webhook · {event} <b>signed</b></span>
        ))}
      </div>
      <div className="panel-foot"><span>warm-up ramp 20% → 100%</span><span>illustrative</span></div>
    </div>
  );
}
