import { useEffect, useState } from "react";
import type { RunRecord } from "../data/db.ts";
import { medalName, nextMedalGap } from "../../game/medals.ts";
import { ultName } from "../../game/hero/ults.ts";
import type { UltHero } from "../../game/hero/ults.ts";

export function UltButton({
  hero,
  charge,
  reduce,
  onFire,
}: {
  hero: UltHero;
  charge: number;
  reduce: boolean;
  onFire: () => void;
}) {
  const ready = charge >= 100;
  const name = ultName(hero);
  return (
    <button
      type="button"
      className={`sq-ult sq-press ${ready ? "ready" : ""} ${ready && !reduce ? "sq-pulse" : ""}`}
      data-qa="ult"
      aria-label={`${name}, ${Math.round(charge)} percent charged`}
      onClick={onFire}
    >
      <span className="sq-ult-ring" style={{ opacity: Math.max(0.25, charge / 100) }} />
      {name}
    </button>
  );
}

export function ResultsExtra({ run, reduce }: { run: RunRecord; reduce: boolean }) {
  const [shown, setShown] = useState(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) {
      setShown(1);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const t = Math.min(1, (now - start) / 600);
      setShown(t);
      if (t < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, run.run_id]);
  if (run.mode === "boss_raid" || run.mode === "pickem") return <p className="sq-kicker">Medals coming next update</p>;
  if (run.mode !== "drop_zone" && run.mode !== "hold_the_line") return null;
  const rank = run.medalRank ?? 0;
  const gap = nextMedalGap(run.mode, rank, {
    zone: run.zoneReached ?? run.waves,
    accuracy: run.accuracy,
    lives: run.lives,
    fullClear: !!run.fullClear,
  });
  return (
    <div className="sq-breakdown" data-qa="results-medal">
      <Stamp rank={rank} reduce={reduce} />
      {run.pbNew ? <p className="sq-ribbon">NEW PB</p> : null}
      <p className="sq-num">{Math.round(run.score * shown)}</p>
      {run.breakdown ? <p>{run.breakdown}</p> : null}
      <p>{gap}</p>
    </div>
  );
}

function Stamp({ rank, reduce }: { rank: number; reduce: boolean }) {
  const name = medalName(rank) || "No medal";
  const fill = rank >= 4 ? "var(--sq-yellow)" : rank === 3 ? "var(--sq-yellow)" : rank === 2 ? "var(--sq-secondary)" : rank === 1 ? "var(--sq-hot)" : "var(--sq-navy)";
  return (
    <svg className={reduce ? "sq-medal" : "sq-medal sq-pop"} viewBox="0 0 96 96" role="img" aria-label={name}>
      <circle cx="48" cy="48" r="36" fill={fill} stroke="var(--sq-ink)" strokeWidth="4" />
      <circle cx="48" cy="48" r="28" fill="none" stroke="var(--sq-ink)" strokeWidth="2" />
      <text x="48" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--sq-ink)">
        {name}
      </text>
    </svg>
  );
}
