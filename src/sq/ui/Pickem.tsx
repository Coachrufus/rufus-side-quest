import { useEffect, useMemo, useRef, useState } from "react";
import type { Plan, Version } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import type { Scope } from "../engine/pools.ts";
import { poolFor } from "../engine/pools.ts";
import { mulberry32, serveCheck, type ServerState } from "../engine/serve.ts";
import { grade } from "../engine/grade.ts";
import type { Confidence } from "../modes/pickem.ts";
import { calibration, settleSlip } from "../modes/pickem.ts";
import { QuestionPanel } from "./questions.tsx";
import { blip } from "../audio.ts";
import type { RunDraft } from "./DropZone.tsx";

export function Pickem({
  plan,
  scope,
  coins,
  quitSignal = 0,
  server,
  onServer,
  onFinish,
}: {
  plan: Plan;
  scope: Scope;
  coins: number;
  quitSignal?: number;
  server: ServerState;
  onServer: (s: ServerState) => void;
  onFinish: (draft: RunDraft) => void;
}) {
  const rng = useRef(mulberry32((Date.now() ^ 0x71c3) >>> 0));
  const slip = useMemo(() => drawSlip(plan, scope, server, rng.current, onServer), [plan, scope, server, onServer]);
  const [index, setIndex] = useState(0);
  const [confidence, setConfidence] = useState<Confidence | 0>(0);
  const [legs, setLegs] = useState<{ correct: boolean; confidence: Confidence; why: string; statement: string }[]>([]);
  const [reveal, setReveal] = useState(0);
  const [done, setDone] = useState(false);
  const accent = accentOf(plan);
  const practice = coins < 30;
  const current = slip[index];
  const finished = useRef(false);

  useEffect(() => {
    if (!quitSignal || finished.current) return;
    finished.current = true;
    onFinish({
      result: "quit",
      score: 0,
      accuracy: legs.length ? legs.filter((leg) => leg.correct).length / legs.length : 0,
      best_combo: 0,
      damage: 0,
      fastest_ms: 0,
      duration_s: 0,
      waves: legs.length,
      timeline: [],
      missed: [],
      lives: 0,
      towers: 0,
      overdrives: 0,
      leaks: 0,
      score_per_wave: [],
      answered: legs.length,
      correct: legs.filter((leg) => leg.correct).length,
      waves_cleared: 0,
      xp: 0,
      coins: 0,
      attempts: legs.map((leg, i) => ({
        unit_id: slip[i]?.unitId ?? "",
        level_id: slip[i]?.levelId ?? "",
        check_id: slip[i]?.checkId ?? "",
        version_id: slip[i]?.version.version_id ?? "",
        qtype: "tf",
        correct: leg.correct,
        ms: 0,
        hint_used: false,
        confidence: leg.confidence,
      })),
    });
  }, [quitSignal, legs, onFinish, slip]);

  function lock(answer: boolean) {
    if (!current || !confidence) return;
    const correct = grade(current.version, { type: "tf", value: answer }).correct;
    const next = [...legs, { correct, confidence, why: current.version.why, statement: current.version.statement ?? "" }];
    setLegs(next);
    blip(correct ? "ok" : "bad");
    setConfidence(0);
    if (next.length >= slip.length) {
      setDone(true);
      setReveal(1);
    } else {
      setIndex(next.length);
    }
  }

  if (done) {
    const settled = settleSlip(legs, coins);
    const shown = legs.slice(0, reveal);
    return (
      <div className="sq-play">
        <header className="sq-hud">
          <div className="sq-kicker">{settled.parlay ? "Parlay" : "Slip settled"}</div>
          <div className="sq-num">{practice ? "Practice chips" : `${settled.profit >= 0 ? "+" : ""}${settled.profit} coins`}</div>
        </header>
        <div className="sq-qwrap">
          {shown.map((leg, i) => (
            <article key={leg.statement + i} className={`sq-why ${leg.correct ? "ok" : "bad"}`}>
              <p>{leg.statement}</p>
              <p>{leg.correct ? "Hit" : leg.why}</p>
            </article>
          ))}
          {reveal < legs.length ? (
            <button className="sq-gold sq-press" onClick={() => setReveal((n) => n + 1)}>
              Flip next
            </button>
          ) : (
            <>
              <p>{calibration(legs).line}</p>
              <button
                className="sq-gold sq-press"
                onClick={() => {
                  const settled = settleSlip(legs, coins);
                  const cal = calibration(legs);
                  onFinish({
                    result: "done",
                    score: settled.score,
                    accuracy: legs.length ? legs.filter((l) => l.correct).length / legs.length : 0,
                    best_combo: legs.filter((l) => l.correct).length,
                    damage: 0,
                    fastest_ms: 0,
                    duration_s: 0,
                    waves: legs.length,
                    timeline: [],
                    missed: legs.flatMap((l, i) =>
                      l.correct
                        ? []
                        : [{ check_id: slip[i]?.checkId ?? "", version_id: slip[i]?.version.version_id ?? "", why: l.why, card_id: "", level_id: slip[i]?.levelId ?? "" }],
                    ),
                    lives: 0,
                    towers: 0,
                    overdrives: 0,
                    leaks: 0,
                    score_per_wave: [],
                    answered: legs.length,
                    correct: legs.filter((l) => l.correct).length,
                    waves_cleared: legs.length,
                    xp: 8,
                    coins: settled.profit,
                    attempts: legs.map((l, i) => ({
                      unit_id: slip[i]?.unitId ?? "",
                      level_id: slip[i]?.levelId ?? "",
                      check_id: slip[i]?.checkId ?? "",
                      version_id: slip[i]?.version.version_id ?? "",
                      qtype: "tf",
                      correct: l.correct,
                      ms: 0,
                      hint_used: false,
                      confidence: l.confidence,
                    })),
                    hit_rate: legs.length ? legs.filter((l) => l.correct).length / legs.length : 0,
                    note: cal.line,
                    picks: legs.map((l) => ({ confidence: l.confidence, correct: l.correct })),
                  });
                }}
              >
                Done
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="sq-play">
      <header className="sq-hud">
        <div className="sq-kicker">Pick {index + 1} / {slip.length}</div>
        {practice ? <div className="sq-chip">Practice chips</div> : <div className="sq-num">{coins} coins</div>}
      </header>
      <div className="sq-qwrap">
        {current ? null : <p>No true or false props in this scope.</p>}
        <div className="sq-qtools sq-pick-row">
          {([1, 2, 3] as Confidence[]).map((n) => (
            <button key={n} className={`sq-mini sq-press ${confidence === n ? "is-picked" : ""}`} onClick={() => setConfidence(n)}>
              {n === 1 ? "Lean" : n === 2 ? "Solid" : "Lock"}
            </button>
          ))}
        </div>
        {current && confidence ? (
          <QuestionPanel version={current.version} accent={accent} onAnswer={(response) => response.type === "tf" && lock(response.value)} />
        ) : current ? (
          <QuestionPanel version={current.version} accent={accent} disabled onAnswer={() => {}} />
        ) : null}
      </div>
    </div>
  );
}

function drawSlip(plan: Plan, scope: Scope, server: ServerState, rng: () => number, onServer: (s: ServerState) => void) {
  const items = poolFor(plan, scope).filter((item) => item.check.versions.some((v) => v.type === "tf"));
  const slip: { version: Version; checkId: string; levelId: string; unitId: string }[] = [];
  let guard = 0;
  while (slip.length < 5 && items.length && guard < 40) {
    const item = items[Math.floor(rng() * items.length)]!;
    const version = serveCheck(item.check, server, rng, { includeExplain: false });
    guard += 1;
    if (version.type !== "tf") continue;
    slip.push({ version, checkId: item.check.check_id, levelId: item.level?.level_id ?? "", unitId: item.unit.unit_id });
  }
  onServer(server);
  return slip;
}
