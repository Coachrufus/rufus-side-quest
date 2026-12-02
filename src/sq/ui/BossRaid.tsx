import { useEffect, useRef, useState } from "react";
import type { Plan } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import type { Scope } from "../engine/pools.ts";
import { mulberry32, serveCheck, type ServerState } from "../engine/serve.ts";
import { grade, type Response } from "../engine/grade.ts";
import type { HeroId, PerkId } from "../game/perks.ts";
import { fiftyUses, perkPower } from "../game/perks.ts";
import {
  applyRaidHit,
  bossChecks,
  bossMaxHp,
  classifyFuse,
  fuseSeconds,
  parryDamage,
  poolForPhase,
  raidOutcome,
  raidPhase,
  raidPlayerMax,
  type RaidVitals,
} from "../modes/bossraid.ts";
import { QuestionPanel } from "./questions.tsx";
import { blip, buzz } from "../audio.ts";
import type { RunDraft } from "./DropZone.tsx";
import { Glyph } from "./icons.tsx";

export function BossRaid({
  plan,
  scope,
  hero,
  main,
  backup,
  server,
  onServer,
  quitSignal,
  haptics,
  reduce,
  bonusHealth = 0,
  bonusSeconds = 0,
  forge = 0,
  booster = 0,
  onFinish,
  onShowCard,
}: {
  plan: Plan;
  scope: Scope;
  hero: HeroId;
  main: PerkId;
  backup: PerkId;
  server: ServerState;
  onServer: (s: ServerState) => void;
  quitSignal: number;
  haptics: boolean;
  reduce: boolean;
  bonusHealth?: number;
  bonusSeconds?: number;
  forge?: number;
  booster?: number;
  onFinish: (draft: RunDraft) => void;
  onShowCard: (cardId: string, levelId: string) => void;
}) {
  const unitIndex = Math.max(0, plan.units.findIndex((u) => u.unit_id === scope.unitId));
  const unit = plan.units[unitIndex];
  const bossMax = bossMaxHp(unitIndex + 1);
  const playerMax = raidPlayerMax(hero) + bonusHealth;
  const vitals = useRef<RaidVitals>({
    bossHp: bossMax,
    bossMax,
    health: playerMax,
    comboStreak: 0,
    bestCombo: 0,
    damage: 0,
    parries: 0,
    answered: 0,
    correct: 0,
  });
  const rng = useRef(mulberry32((Date.now() ^ 0x51de) >>> 0));
  const finished = useRef(false);
  const started = useRef(performance.now());
  const fuseLeft = useRef(8);
  const fuseBudget = useRef(8);
  const qStarted = useRef(performance.now());
  const attempts = useRef<RunDraft["attempts"]>([]);
  const missed = useRef<RunDraft["missed"]>([]);
  const fastest = useRef(0);
  const packs = bossChecks(plan, scope.unitId);
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [cinematic, setCinematic] = useState("");
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState(0);
  const [q, setQ] = useState<{ checkId: string; levelId: string; cardId: string; versionId: string } | null>(null);
  const current = useRef<ReturnType<typeof pull> | null>(null);

  function pull(nextPhase: 1 | 2 | 3) {
    const pool = poolForPhase(packs.linked, packs.own, nextPhase);
    const check = pool[Math.floor(rng.current() * Math.max(1, pool.length))] ?? pool[0];
    if (!check || !unit) return null;
    const version = serveCheck(check, server, rng.current, { includeExplain: false });
    onServer(server);
    const level = unit.levels.find((l) => l.checks.some((c) => c.check_id === check.check_id));
    const fuse = fuseSeconds(nextPhase) + bonusSeconds + 3 * perkPower("more_time", main, backup);
    fuseBudget.current = fuse;
    fuseLeft.current = fuse;
    qStarted.current = performance.now();
    return { check, version, levelId: level?.level_id ?? "", cardId: check.card_ids[0] ?? "" };
  }

  function finish(result: "win" | "loss" | "quit") {
    if (finished.current) return;
    finished.current = true;
    const s = vitals.current;
    const seconds = Math.round((performance.now() - started.current) / 1000);
    onFinish({
      result,
      score: Math.round(s.damage),
      accuracy: s.answered ? s.correct / s.answered : 0,
      best_combo: s.bestCombo,
      damage: Math.round(s.damage),
      fastest_ms: fastest.current,
      duration_s: seconds,
      waves: raidPhase(s.bossHp, s.bossMax),
      timeline: [],
      missed: missed.current,
      lives: s.health,
      towers: 0,
      overdrives: s.parries,
      leaks: 0,
      score_per_wave: [],
      answered: s.answered,
      correct: s.correct,
      waves_cleared: result === "win" ? 3 : raidPhase(s.bossHp, s.bossMax) - 1,
      xp: result === "win" ? 40 : 12,
      coins: result === "win" ? 20 : 4,
      attempts: attempts.current,
      parries: s.parries,
    });
  }

  useEffect(() => {
    if (quitSignal > 0) finish("quit");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quitSignal]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVis);
    const first = pull(1);
    current.current = first;
    if (first) setQ({ checkId: first.check.check_id, levelId: first.levelId, cardId: first.cardId, versionId: first.version.version_id });
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!paused && !finished.current && !cinematic) {
        fuseLeft.current -= dt;
        if (fuseLeft.current <= 0) resolve(null, true);
      }
      setView((n) => (n + 1) % 100000);
      if (!paused) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, cinematic, q?.versionId]);

  function resolve(response: Response | null, timeout: boolean) {
    const cur = current.current;
    if (!cur || finished.current || cinematic) return;
    const elapsed = performance.now() - qStarted.current;
    const correct = !timeout && response ? grade(cur.version, response).correct : false;
    const kind = classifyFuse(elapsed, fuseBudget.current * 1000, correct);
    const hit = kind === "parry" ? parryDamage({ consecutive: vitals.current.comboStreak + 1, hero, main, backup, forge, booster }) : undefined;
    vitals.current = applyRaidHit(vitals.current, kind, hit);
    if (correct && fastest.current === 0) fastest.current = elapsed;
    else if (correct) fastest.current = Math.min(fastest.current, elapsed);
    attempts.current.push({
      unit_id: unit?.unit_id ?? "",
      level_id: cur.levelId,
      check_id: cur.check.check_id,
      version_id: cur.version.version_id,
      qtype: cur.version.type,
      correct,
      ms: Math.round(elapsed),
      hint_used: false,
    });
    if (!correct) {
      missed.current.push({ check_id: cur.check.check_id, version_id: cur.version.version_id, why: cur.version.why, card_id: cur.cardId, level_id: cur.levelId });
    }
    blip(correct ? "ok" : "bad");
    buzz(correct ? 12 : 20, haptics);
    const outcome = raidOutcome(vitals.current);
    if (outcome !== "playing") {
      finish(outcome);
      return;
    }
    const nextPhase = raidPhase(vitals.current.bossHp, vitals.current.bossMax);
    const changed = nextPhase !== phase;
    const next = pull(nextPhase);
    current.current = next;
    if (next) setQ({ checkId: next.check.check_id, levelId: next.levelId, cardId: next.cardId, versionId: next.version.version_id });
    if (changed) {
      setPhase(nextPhase);
      setCinematic(nextPhase === 3 ? "Phase 3" : "Phase 2");
      window.setTimeout(() => setCinematic(""), reduce ? 200 : 700);
    }
  }

  const s = vitals.current;
  const accent = accentOf(plan);
  const cur = current.current;
  return (
    <div className={`sq-play ${cinematic && !reduce ? "sq-shake" : ""}`} data-tick={view}>
      <header className="sq-hud">
        <div className="sq-boss-stage">
          <Glyph name="crown" />
          <strong>{unit?.boss.name}</strong>
          <p>{unit?.boss.intro_line}</p>
        </div>
        <div className="sq-health">
          <span style={{ width: `${(s.bossHp / s.bossMax) * 100}%`, background: accent }} />
        </div>
        <div className="sq-hud-row">
          <span className="sq-num">{Math.round(s.bossHp)} boss</span>
          <span className="sq-num">Phase {phase}</span>
          <span className="sq-num">{Math.round(s.health)} hp</span>
        </div>
        <div className="sq-health sq-fuse">
          <span style={{ width: `${Math.max(0, (fuseLeft.current / fuseBudget.current) * 100)}%` }} />
        </div>
      </header>
      <div className="sq-qwrap">
        {cur ? (
          <QuestionPanel version={cur.version} accent={accent} onAnswer={(response) => resolve(response, false)} />
        ) : (
          <p>The boss has nothing left to ask.</p>
        )}
        {fiftyUses(main, backup) > 0 ? <p className="sq-kicker">Perks are live.</p> : null}
        <button className="sq-mini sq-press" onClick={() => cur && onShowCard(cur.cardId, cur.levelId)}>
          Show card
        </button>
      </div>
      {cinematic ? (
        <div className="sq-modal">
          <div className="sq-card">
            <h2>{cinematic}</h2>
            <p>{phase === 3 ? unit?.boss.name + " drops the easy questions." : "The fight gets harder."}</p>
          </div>
        </div>
      ) : null}
      {paused ? (
        <div className="sq-modal">
          <div className="sq-card">
            <h2>Paused</h2>
            <button className="sq-gold sq-press" onClick={() => setPaused(false)}>
              Resume
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
