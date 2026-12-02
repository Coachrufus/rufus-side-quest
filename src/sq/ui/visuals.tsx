import type { Visual } from "../plan/types.ts";
import { Glyph } from "./icons.tsx";

export function CardVisual({ visual, accent }: { visual: Visual; accent: string }) {
  if (visual.type === "stat") {
    return (
      <div className="sq-visual sq-statbox">
        <div className="sq-stat-value sq-num" style={{ color: accent }}>
          {visual.value}
        </div>
        <div className="sq-stat-label">{visual.label}</div>
      </div>
    );
  }
  if (visual.type === "steps") {
    return (
      <div className="sq-visual sq-steps">
        {visual.items.map((item, i) => (
          <div key={`${item}-${i}`} className="sq-step-row">
            <span className="sq-chip sq-num-chip">{i + 1}</span>
            <span className="sq-step-label">{item}</span>
          </div>
        ))}
      </div>
    );
  }
  if (visual.type === "cycle") {
    const n = visual.items.length;
    return (
      <div className="sq-visual sq-cycle">
        <div className="sq-cycle-ring" style={{ borderColor: accent }} />
        {visual.items.map((item, i) => {
          const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
          const x = 50 + Math.cos(ang) * 38;
          const y = 50 + Math.sin(ang) * 38;
          return (
            <span key={`${item}-${i}`} className="sq-cycle-chip" style={{ left: `${x}%`, top: `${y}%` }}>
              {item}
            </span>
          );
        })}
      </div>
    );
  }
  if (visual.type === "compare") {
    return (
      <div className="sq-visual sq-compare">
        {[visual.left, visual.right].map((side, idx) => (
          <div key={side.label} className="sq-compare-col">
            <div className="sq-compare-label">{side.label}</div>
            {side.points.map((p) => (
              <div key={p} className="sq-compare-point">
                {p}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (visual.type === "parts") {
    return (
      <div className="sq-visual sq-parts">
        <div className="sq-parts-center">
          {visual.center}
        </div>
        <div className="sq-parts-list">
          {visual.parts.map((p) => (
            <div key={p} className="sq-parts-item">
              <span className="sq-spoke" style={{ background: accent }} />
              {p}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (visual.type === "timeline") {
    return (
      <div className="sq-visual sq-timeline">
        <div className="sq-time-line" style={{ background: accent }} />
        {visual.events.map((e) => (
          <div key={`${e.when}-${e.label}`} className="sq-time-event">
            <span className="sq-time-dot" style={{ background: accent }} />
            <span className="sq-num sq-time-when">{e.when}</span>
            <span>{e.label}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="sq-visual sq-emblem">
      <div className="sq-emblem-icon">
        <Glyph name={visual.icon} />
      </div>
      <div>{visual.caption}</div>
    </div>
  );
}
