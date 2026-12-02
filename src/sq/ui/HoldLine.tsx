import { useEffect, useRef, useState } from "react";
import type { Plan, Version } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import type { Scope } from "../engine/pools.ts";
import { findLevel, findUnit, pickFromPool, poolFor, waveBand } from "../engine/pools.ts";
import { mulberry32, noteMiss, serveCheck, type ServerState } from "../engine/serve.ts";
import { grade, type Response } from "../engine/grade.ts";
import type { HeroId, PerkId } from "../game/perks.ts";
import { fiftyUses, perkPower } from "../game/perks.ts";
import type { GearPiece } from "../game/loot.ts";
import {
  PADS,
  PATH,
  affordableBuilds,
  answerHold,
  applyHoldUlt,
  armEmp,
  beginWave,
  clampRadial,
  createHold,
  holdRewards,
  incomingLine,
  placeTower,
  pointOnPath,
  resolveEmp,
  sellTower,
  sendEarlyScrap,
  spendPip,
  tick,
  towerPrice,
  towerRange,
  upgradeTower,
  type HLState,
} from "../modes/holdline.ts";
import type { RunDraft } from "./DropZone.tsx";
import { QuestionPanel } from "./questions.tsx";
import { blip, buzz } from "../audio.ts";
import { startFrameLoop, feelFlags, HIT_STOP_MS } from "../../game/kit/feel.ts";
import { paceScript, routeTypes } from "../../game/kit/pace.ts";
import { batteryStart, chargeDelta, gearCharmBonus, gearCritChance, gearPlates, sageAssist, ultEffect } from "../../game/hero/ults.ts";
import type { UltHero } from "../../game/hero/ults.ts";
import { markCoach, pbChip, readCoach, readMedals } from "../../game/medals.ts";
import { UltButton } from "./combat.tsx";

function token(name: string): string {
  if (typeof document === "undefined") return "transparent";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "transparent";
}

export function HoldLine({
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
  onFinish,
  onShowCard,
  gear = null,
  player = "local",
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
  onFinish: (draft: RunDraft) => void;
  onShowCard: (cardId: string, levelId: string) => void;
  gear?: GearPiece | null;
  player?: string;
}) {
  const unit = scope.unitId ? findUnit(plan, scope.unitId) : scope.levelId ? findLevel(plan, scope.levelId)?.unit : plan.units[0];
  const sim = useRef<HLState>(
    createHold(1, {
      hero,
      main,
      backup,
      names: plan.theme.enemy_names,
      bossName: unit?.boss.name ?? "Boss",
      bossLine: unit?.boss.intro_line ?? "",
    }),
  );
  const plated = useRef(false);
  if (gear?.id === "plating" && !plated.current) {
    plated.current = true;
    const extra = gearPlates(gear.rarity);
    sim.current.lives += extra;
    sim.current.maxLives += extra;
  }
  const charm = gear?.id === "charm" ? gearCharmBonus(gear.rarity) : 0;
  const critChance = gear?.id === "booster" ? gearCritChance(gear.rarity) : 0;
  const feel = feelFlags(reduce);
  const rng = useRef(mulberry32((Date.now() ^ 0x51a5) >>> 0));
  const finished = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const script = useRef(paceScript("hold_the_line"));
  const [hud, setHud] = useState(0);
  const [paused, setPaused] = useState(false);
  const [version, setVersion] = useState<Version | null>(null);
  const [radial, setRadial] = useState<{ pad: number } | null>(null);
  const pausedRef = useRef(false);
  const started = useRef(performance.now());
  const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|hold_the_line`;
  const medalBook = readMedals(player)[slot];
  const accent = accentOf(plan);
  const run = useRef({
    phase: "boot" as "boot" | "ask" | "wrong" | "beat",
    bucket: "g" as "q" | "g",
    paceMark: performance.now(),
    pace: { qMs: 0, gameMs: 0, bursts: 0, beats: 0 },
    step: 0,
    qLeftInBurst: 0,
    qLeft: 12,
    qBudget: 12,
    beatLeft: 4.5,
    buildLeft: 12,
    item: null as null | { item: ReturnType<typeof pickFromPool>; version: Version },
    why: "",
    whyUntil: 0,
    cardId: "",
    levelId: "",
    hintUsed: false,
    assist: false,
    hidden: [] as number[],
    hints: hero === "sage" ? 1 : 0,
    fifty: fiftyUses(main, backup),
    fastest: 0,
    attempts: [] as RunDraft["attempts"],
    missed: [] as RunDraft["missed"],
    charge: gear?.id === "battery" ? batteryStart(gear.rarity) * 100 : 0,
    ultLeft: 0,
    bossSeconds: 0,
    bossAt: 0,
    empArmed: false,
    scrapAt2: 0,
    sawWave2: false,
    timeline: [] as { t: number; score: number }[],
    elapsed: 0,
    shakeUntil: 0,
    hitUntil: 0,
    hudAt: 0,
    banner: "",
    bannerUntil: 0,
    prevPhase: "build" as HLState["phase"],
    focus: -1,
  });
  const api = useRef({ tick: (_dt: number, _now: number) => {} });

  function bump() {
    setHud((n) => n + 1);
  }

  function setBucket(next: "q" | "g") {
    const r = run.current;
    const now = performance.now();
    const dt = Math.max(0, now - r.paceMark);
    r.paceMark = now;
    if (r.bucket === "q") r.pace.qMs += dt;
    else r.pace.gameMs += Math.min(10000, dt);
    r.bucket = next;
  }

  function pullQ(calm: boolean) {
    const poolScope: Scope = unit ? { kind: "unit", unitId: unit.unit_id, levelId: "" } : scope;
    const wave = Math.max(1, sim.current.wave || 1);
    const [min, max] = waveBand(wave);
    let pool = poolFor(plan, poolScope, "hold_the_line");
    if (!pool.length) pool = poolFor(plan, poolScope);
    const types = [...new Set(pool.flatMap((item) => item.check.versions.map((v) => v.type)))];
    const route = routeTypes(types, calm);
    const narrowed = pool.filter((item) => item.check.versions.some((v) => route.types.includes(v.type)));
    const item = pickFromPool(narrowed.length ? narrowed : pool, rng.current, min, max);
    let versionNow = serveCheck(item.check, server, rng.current, { includeExplain: false });
    onServer(server);
    if (!calm && (versionNow.type === "order" || versionNow.type === "match")) {
      const fast = item.check.versions.find((v) => v.type === "tf" || v.type === "mc" || v.type === "fill");
      if (fast) versionNow = fast;
    }
    const scale = versionNow.type === "order" || versionNow.type === "match" ? 1.6 : 1;
    const budget = (12 + 3 * perkPower("more_time", main, backup)) * scale;
    run.current.qBudget = budget;
    run.current.qLeft = budget;
    run.current.hintUsed = false;
    run.current.assist = false;
    run.current.hidden = [];
    run.current.item = { item, version: versionNow };
    setVersion(versionNow);
  }

  function launchWave() {
    if (sim.current.phase !== "build") return;
    sim.current = beginWave(sim.current);
    if (sim.current.wave === 2 && !run.current.sawWave2) {
      run.current.sawWave2 = true;
      run.current.scrapAt2 = sim.current.scrap;
    }
    run.current.buildLeft = 12;
  }

  function enterStep() {
    const r = run.current;
    if (sim.current.phase === "won" || sim.current.phase === "lost") {
      finish(sim.current.phase === "won" ? "win" : "loss");
      return;
    }
    if (r.step >= script.current.length) {
      setBucket("g");
      r.phase = "beat";
      r.beatLeft = 6;
      bump();
      return;
    }
    const step = script.current[r.step]!;
    if (step.kind === "burst") {
      const first = r.pace.bursts === 0 && sim.current.wave === 0 && sim.current.phase === "build";
      if (!first && sim.current.phase === "build") launchWave();
      r.pace.bursts += 1;
      r.qLeftInBurst = Math.max(1, step.questions);
      setBucket("q");
      r.phase = "ask";
      pullQ(false);
      bump();
      return;
    }
    if (sim.current.phase === "build") launchWave();
    setBucket("g");
    r.phase = "beat";
    r.pace.beats += 1;
    r.beatLeft = Math.max(5, step.beatMs / 1000);
    bump();
  }

  function afterHoldQuestion() {
    const r = run.current;
    r.qLeftInBurst = Math.max(0, r.qLeftInBurst - 1);
    if (r.qLeftInBurst > 0) {
      setBucket("q");
      r.phase = "ask";
      pullQ(false);
      bump();
      return;
    }
    r.step += 1;
    enterStep();
  }

  function finish(result: "win" | "loss" | "quit") {
    if (finished.current) return;
    finished.current = true;
    setBucket(run.current.bucket);
    const s = sim.current;
    const r = run.current;
    const rewards = result === "quit" ? { xp: 0, coins: 0 } : holdRewards(s.score, result === "win");
    onFinish({
      result,
      score: Math.round(s.score),
      accuracy: s.answered ? s.correct / s.answered : 0,
      best_combo: s.bestCombo,
      damage: Math.round(s.score),
      fastest_ms: r.fastest,
      duration_s: Math.round((performance.now() - started.current) / 1000),
      waves: result === "win" ? 8 : Math.max(0, s.wave - (s.phase === "wave" ? 1 : 0)),
      timeline: r.timeline,
      missed: r.missed,
      lives: s.lives,
      towers: s.towers.length,
      overdrives: s.overdrives,
      leaks: s.leaks,
      score_per_wave: s.scorePerWave,
      answered: s.answered,
      correct: s.correct,
      waves_cleared: result === "win" ? 8 : Math.max(0, s.wave - 1),
      xp: rewards.xp,
      coins: rewards.coins,
      attempts: r.attempts,
      note: result === "win" ? "Line held" : result === "loss" ? "Line broken" : "Left early",
      pace: { ...r.pace },
      breakdown: `Waves ${s.wave} · Lives ${s.lives} · Leaks ${s.leaks} · Towers ${s.towers.length}`,
      bossSeconds: r.bossSeconds,
      maxLives: s.maxLives,
      zoneReached: s.wave,
    });
  }

  function answer(response: Response | null, timedOut: boolean) {
    const r = run.current;
    const cur = r.item;
    if (!cur || r.phase !== "ask") return;
    const correct = !timedOut && response ? grade(cur.version, response).correct : false;
    const ms = Math.round((r.qBudget - Math.max(0, r.qLeft)) * 1000);
    if (correct && (r.fastest === 0 || ms < r.fastest)) r.fastest = ms;
    if (!correct) noteMiss(server, cur.item.check.check_id);
    onServer(server);
    r.attempts.push({
      unit_id: cur.item.unit.unit_id,
      level_id: cur.item.level?.level_id ?? "",
      check_id: cur.item.check.check_id,
      version_id: cur.version.version_id,
      qtype: cur.version.type,
      correct,
      ms,
      hint_used: r.hintUsed,
    });
    if (!correct) {
      r.missed.push({
        check_id: cur.item.check.check_id,
        version_id: cur.version.version_id,
        why: cur.version.why,
        card_id: cur.item.check.card_ids[0] ?? "",
        level_id: cur.item.level?.level_id ?? "",
      });
    }
    const during = sim.current.phase === "wave";
    sim.current = answerHold(sim.current, correct, during);
    if (correct && rng.current() < critChance) {
      sim.current.score += 5;
      if (feel.hitStop) r.hitUntil = performance.now() + HIT_STOP_MS;
    }
    if (correct) r.charge = Math.min(100, r.charge + chargeDelta("correct") + (ms < r.qBudget * 400 ? chargeDelta("fast") : 0));
    if (correct && sim.current.empPads.length && sim.current.timeInWave <= sim.current.empUntil) {
      sim.current = resolveEmp(sim.current, true);
    }
    blip(correct ? "ok" : "bad");
    buzz(correct ? 12 : 20, haptics);
    if (!correct && feel.shake) r.shakeUntil = performance.now() + 150;
    r.why = cur.version.why;
    r.cardId = cur.item.check.card_ids[0] ?? "";
    r.levelId = cur.item.level?.level_id ?? "";
    if (!correct) {
      r.phase = "wrong";
      bump();
      return;
    }
    r.whyUntil = performance.now() + 1200;
    afterHoldQuestion();
  }

  function fireUlt() {
    const r = run.current;
    if (r.charge < 100) return;
    r.charge = 0;
    sim.current = applyHoldUlt(sim.current, hero as UltHero);
    const effect = ultEffect(hero as UltHero, "hold_the_line");
    r.ultLeft = effect.seconds || 2;
    if (hero === "sage") {
      r.assist = true;
      r.hintUsed = true;
      const cur = r.item;
      if (cur) sageAssist(cur.version.type === "explain" ? "mc" : cur.version.type);
      if (cur?.version.type === "tf") r.qLeft += 3;
    }
    blip("go");
    bump();
  }

  function sendWave() {
    if (sim.current.phase !== "build") return;
    const bonus = sendEarlyScrap(run.current.buildLeft);
    sim.current.scrap += bonus;
    sim.current.score += bonus;
    launchWave();
    blip("go");
    bump();
  }

  api.current.tick = (dt, now) => {
    const r = run.current;
    if (finished.current) return;
    if (r.phase === "boot") {
      r.phase = "beat";
      enterStep();
    }
    if (pausedRef.current || now < r.hitUntil) {
      paint();
      return;
    }
    if (r.ultLeft > 0) r.ultLeft = Math.max(0, r.ultLeft - dt);
    const before = sim.current.phase;
    const beforeWave = sim.current.wave;
    if (r.phase !== "wrong" && sim.current.phase === "wave") sim.current = tick(sim.current, dt);
    if (before === "wave" && sim.current.phase === "build") {
      const clear = 20 + 5 * beforeWave;
      sim.current.scrap += Math.round(clear * charm);
      if (beforeWave >= 8 && r.bossSeconds === 0) r.bossSeconds = sim.current.timeInWave || r.bossAt;
    }
    if (sim.current.bossShown && r.bossAt === 0) r.bossAt = sim.current.timeInWave;
    if (r.bossAt > 0 && r.bossSeconds === 0 && sim.current.bossShown && !sim.current.enemies.some((e) => e.kind === "boss" && e.hp > 0)) {
      r.bossSeconds = Math.max(1, sim.current.timeInWave - r.bossAt);
    }
    if (sim.current.bossShown && !r.empArmed) {
      sim.current = armEmp(sim.current);
      r.empArmed = true;
    }
    if (r.empArmed && sim.current.empPads.length && sim.current.timeInWave > sim.current.empUntil) {
      sim.current = resolveEmp(sim.current, false);
    }
    if (sim.current.banner && sim.current.banner !== r.banner) {
      r.banner = sim.current.banner;
      r.bannerUntil = now + 1500;
    }
    r.elapsed += r.phase === "wrong" ? 0 : dt;
    const mark = Math.floor(r.elapsed / 5) * 5;
    if (!r.timeline.length || r.timeline[r.timeline.length - 1]!.t !== mark) r.timeline.push({ t: mark, score: Math.round(sim.current.score) });
    if (sim.current.phase === "won") {
      if (r.bossSeconds === 0) r.bossSeconds = Math.max(1, sim.current.timeInWave);
      finish("win");
      return;
    }
    if (sim.current.phase === "lost") {
      finish("loss");
      return;
    }
    if (sim.current.phase === "build" && r.phase !== "wrong") {
      r.buildLeft -= dt;
      if (r.buildLeft <= 0) launchWave();
    }
    if (r.phase === "ask") {
      r.qLeft -= dt;
      if (r.qLeft <= 0) answer(null, true);
    } else if (r.phase === "beat") {
      r.beatLeft -= dt;
      if (r.beatLeft <= 0) {
        r.step += 1;
        enterStep();
      }
    }
    r.prevPhase = sim.current.phase;
    if (now - r.hudAt > 250) {
      r.hudAt = now;
      bump();
    }
    paint();
  };

  function paint() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const box = canvas.parentElement?.getBoundingClientRect();
    const w = box?.width ?? 360;
    const h = box?.height ?? 280;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shake = feel.shake && performance.now() < run.current.shakeUntil ? 4 : 0;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = token("--sq-navy");
    ctx.fillRect(0, 0, w, h);
    const sx = w / 360;
    const sy = h / 480;
    ctx.strokeStyle = token("--sq-edge");
    ctx.lineWidth = 10;
    ctx.beginPath();
    PATH.forEach((p, i) => {
      const x = p.x * sx;
      const y = p.y * sy;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    const state = sim.current;
    if (state.barricade > 0) {
      ctx.fillStyle = token("--sq-yellow");
      ctx.fillRect(150 * sx, 220 * sy, 60 * sx, 10);
    }
    if (state.novaFreeze > 0) {
      ctx.fillStyle = "rgba(120,180,220,0.28)";
      ctx.fillRect(0, 0, w, h);
    }
    if (state.chain > 0) {
      ctx.strokeStyle = token("--sq-hot");
      ctx.globalAlpha = 0.7;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.globalAlpha = 1;
    }
    PADS.forEach((pad, i) => {
      const tower = state.towers.find((t) => t.pad === i);
      ctx.beginPath();
      ctx.arc(pad.x * sx, pad.y * sy, 14, 0, Math.PI * 2);
      ctx.fillStyle = tower ? accent : token("--sq-edge");
      ctx.fill();
      ctx.lineWidth = (state.boostUntil[i] ?? 0) > state.timeInWave ? 4 : 2;
      ctx.strokeStyle = token("--sq-yellow");
      ctx.stroke();
      if (tower) {
        ctx.fillStyle = token("--sq-ink");
        for (let b = 0; b < tower.level; b++) ctx.fillRect(pad.x * sx - 6 + b * 5, pad.y * sy - 18, 3, 10);
      }
      if (state.jamPad === i && state.timeInWave < state.jamUntil) {
        ctx.fillStyle = "rgba(180,180,180,0.8)";
        ctx.beginPath();
        ctx.arc(pad.x * sx, pad.y * sy, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      if ((state.offlineUntil[i] ?? 0) > state.timeInWave) {
        ctx.strokeStyle = token("--sq-hot");
        ctx.beginPath();
        ctx.moveTo(pad.x * sx - 8, pad.y * sy - 8);
        ctx.lineTo(pad.x * sx + 8, pad.y * sy + 8);
        ctx.stroke();
      }
      if (tower && radial?.pad === i) {
        ctx.beginPath();
        ctx.arc(pad.x * sx, pad.y * sy, towerRange(tower.kind, tower.level) * sx * 0.2, 0, Math.PI * 2);
        ctx.strokeStyle = token("--sq-yellow");
        ctx.stroke();
      }
    });
    for (const enemy of state.enemies) {
      const pt = pointOnPath(enemy.pathT);
      const x = pt.x * sx;
      const y = pt.y * sy;
      const frac = Math.max(0, enemy.hp / Math.max(1, enemy.maxHp));
      ctx.save();
      ctx.translate(x, y);
      const bar = (bx: number, by: number, bw: number) => {
        ctx.fillStyle = token("--sq-ink");
        ctx.fillRect(bx, by, bw, 3);
        ctx.fillStyle = token("--sq-green");
        ctx.fillRect(bx, by, bw * frac, 3);
      };
      if (enemy.kind === "fast") {
        ctx.fillStyle = token("--sq-cyan");
        ctx.beginPath();
        ctx.arc(0, -18, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-4, -14, 8, 12);
        ctx.strokeStyle = token("--sq-white");
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.lineTo(-12, 16);
        ctx.moveTo(2, -2);
        ctx.lineTo(11, 8);
        ctx.moveTo(-6, -8);
        ctx.lineTo(-12, -2);
        ctx.moveTo(6, -8);
        ctx.lineTo(12, -14);
        ctx.stroke();
        bar(-10, -28, 20);
      } else if (enemy.kind === "tank") {
        ctx.fillStyle = token("--sq-cyan");
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = token("--sq-yellow");
        ctx.lineWidth = 3;
        const plates = frac > 0.66 ? 3 : frac > 0.33 ? 2 : frac > 0.08 ? 1 : 0;
        for (let p = 0; p < 3; p++) {
          if (p < plates) {
            ctx.strokeRect(-12 + p * 8, -8, 6, 12);
          } else {
            ctx.save();
            ctx.translate(14 + p * 5, -16 - p * 4);
            ctx.rotate(0.5 + p * 0.2);
            ctx.strokeRect(0, 0, 6, 4);
            ctx.restore();
          }
        }
        bar(-14, -22, 28);
      } else if (enemy.kind === "swarm") {
        ctx.fillStyle = token("--sq-cyan");
        const hops = [
          [-12, 4],
          [0, -8],
          [12, 4],
        ];
        hops.forEach(([hx, hy], i) => {
          ctx.beginPath();
          ctx.ellipse(hx, hy, 5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = token("--sq-white");
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hx - 2, hy + 3);
          ctx.lineTo(hx - 5, hy + 9 + (i % 2) * 2);
          ctx.moveTo(hx + 2, hy + 3);
          ctx.lineTo(hx + 5, hy + 8);
          ctx.stroke();
          ctx.fillStyle = token("--sq-ink");
          ctx.fillRect(hx - 5, hy - 10, 10, 2);
          ctx.fillStyle = token("--sq-green");
          ctx.fillRect(hx - 5, hy - 10, 10 * frac, 2);
          ctx.fillStyle = token("--sq-cyan");
        });
      } else {
        ctx.fillStyle = token("--sq-hot");
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = token("--sq-yellow");
        ctx.lineWidth = 3;
        ctx.stroke();
        bar(-12, -24, 24);
      }
      ctx.restore();
    }
    if (state.lives < state.maxLives) {
      ctx.strokeStyle = token("--sq-hot");
      ctx.strokeRect(w * 0.4, h - 18, w * 0.2, 8);
    }
    ctx.restore();
  }

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const stop = startFrameLoop((dt, now) => api.current.tick(dt, now));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRadial(null);
    };
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("keydown", onKey);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (quitSignal > 0) finish("quit");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quitSignal]);

  const s = sim.current;
  const r = run.current;
  const jammed = s.jamPad >= 0 && s.timeInWave < s.jamUntil;
  const boosted = Object.values(s.boostUntil).some((t) => t > s.timeInWave);
  const chip = pbChip(Math.round(s.score), r.elapsed, medalBook?.pbTimeline);
  const offers = affordableBuilds(s.scrap);
  const coach = !readCoach(player).overdrive && s.towers.length > 0;
  const beat = r.phase === "beat";
  void hud;

  function padPoint(i: number) {
    const pad = PADS[i] ?? PADS[0]!;
    const board = canvasRef.current?.parentElement?.getBoundingClientRect();
    const spot = clampRadial(board?.width || 360, board?.height || 280, pad.x, pad.y);
    return { left: `${spot.left}px`, top: `${spot.top}px` };
  }

  return (
    <section className={`sq-play sq-hold ${beat ? "is-beat" : ""}`} data-qa="hold-line" data-scrap={s.scrap} data-wave={s.wave} data-bursts={r.pace.bursts} data-beats={r.pace.beats}>
      <div className="sq-board-wrap sq-arena">
        <canvas
          ref={canvasRef}
          className="sq-board"
          onClick={() => setRadial(null)}
        />
        <div className="sq-hud-in">
          <span className="sq-num">Wave {Math.max(1, s.wave || 1)} / 8</span>
          <span className="sq-num">{s.lives} lives</span>
          <span className="sq-num">{s.scrap} scrap</span>
          <span className="sq-num" aria-label="Overdrive pips">{s.pips}/3</span>
          <span className="sq-num">{Math.round(s.score)}</span>
          <span className={`sq-num sq-pb ${chip.tone}`}>{chip.text}</span>
        </div>
        {s.phase === "build" ? (
          <div className="sq-incoming" data-qa="incoming">
            {incomingLine(Math.max(1, s.wave + 1))}
          </div>
        ) : null}
        {r.banner && performance.now() < r.bannerUntil ? <div className="sq-name-banner">{r.banner}</div> : null}
        {jammed ? <div className="sq-jam" data-qa="jam">JAM</div> : null}
        {boosted ? <div className="sq-overdrive" data-qa="overdrive">Overdrive</div> : null}
        {s.empPads.length ? <div className="sq-incoming" data-qa="emp">EMP warning</div> : null}
        {PADS.map((pad, i) => (
          <button
            key={`${pad.x}-${pad.y}`}
            className="sq-pad-on"
            style={{ left: `${(pad.x / 360) * 100}%`, top: `${(pad.y / 480) * 100}%` }}
            aria-label={`Pad ${i + 1}`}
            onClick={(e) => {
              e.stopPropagation();
              const tower = sim.current.towers.find((t) => t.pad === i);
              if (tower && sim.current.pips > 0 && (run.current.phase === "beat" || sim.current.phase === "build")) {
                sim.current = spendPip(sim.current, i);
              }
              setRadial({ pad: i });
              bump();
            }}
          />
        ))}
        {radial ? (
          <div className="sq-radial" style={padPoint(radial.pad)} data-qa="radial" onClick={(e) => e.stopPropagation()}>
            {sim.current.towers.some((t) => t.pad === radial.pad)
              ? (() => {
                  const tower = sim.current.towers.find((t) => t.pad === radial.pad)!;
                  const cost = towerPrice(tower.kind, tower.level + 1);
                  return (
                    <>
                      <button className="sq-bubble sq-press" disabled={sim.current.pips <= 0} onClick={() => { sim.current = spendPip(sim.current, radial.pad); bump(); }}>
                        Overdrive
                      </button>
                      <button
                        className="sq-bubble sq-press"
                        disabled={tower.level >= 3 || sim.current.scrap < cost}
                        onClick={() => {
                          sim.current = upgradeTower(sim.current, radial.pad);
                          setRadial(null);
                          bump();
                        }}
                      >
                        Upgrade {cost}
                      </button>
                      <button
                        className="sq-bubble sq-press"
                        onClick={() => {
                          sim.current = sellTower(sim.current, radial.pad);
                          setRadial(null);
                          bump();
                        }}
                      >
                        Sell 60%
                      </button>
                    </>
                  );
                })()
              : offers.map((offer) => (
                  <button
                    key={offer.kind}
                    className="sq-bubble sq-press"
                    disabled={!offer.on}
                    onClick={() => {
                      if (!offer.on) return;
                      sim.current = placeTower(sim.current, radial.pad, offer.kind);
                      setRadial(null);
                      bump();
                    }}
                  >
                    <span className="sq-tower-label">
                      <span>{offer.kind === "blaster" ? "Blaster" : offer.kind === "mortar" ? "Mortar" : "Frost"}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="sq-num">{offer.cost}</span>
                    </span>
                  </button>
                ))}
          </div>
        ) : null}
        {coach ? (
          <button
            className="sq-coach"
            onClick={() => {
              markCoach(player, "overdrive");
              bump();
            }}
          >
            Tap a tower to Overdrive it
          </button>
        ) : null}
        <UltButton hero={hero as UltHero} charge={r.charge} reduce={reduce} onFire={fireUlt} />
      </div>
      <div className="sq-qwrap">
        <div className="sq-qscroll">
          {r.phase === "ask" && version ? (
            <>
              <div className="sq-qbar">
                <span style={{ width: `${Math.max(0, (r.qLeft / r.qBudget) * 100)}%`, background: accent }} />
                {gear?.id === "scope" ? <i className="sq-scope-tick" style={{ left: "40%" }} /> : null}
              </div>
              <QuestionPanel version={version} accent={accent} hiddenChoices={r.hidden} assist={r.assist} onAnswer={(response) => answer(response, false)} />
              {r.hintUsed ? <p className="sq-hint">{version.hint}</p> : null}
            </>
          ) : null}
          {r.phase === "wrong" ? (
            <div className="sq-why bad">
              <p>{r.why}</p>
              <button className="sq-mini sq-press" onClick={() => onShowCard(r.cardId, r.levelId)}>
                Show card
              </button>
              <button
                className="sq-gold sq-press"
                onClick={() => {
                  afterHoldQuestion();
                }}
              >
                Continue
              </button>
            </div>
          ) : null}
          {r.phase === "beat" ? (
            <div className="sq-command" data-qa="command">
              {performance.now() < r.whyUntil ? <p className="sq-why-strip">{r.why}</p> : null}
              <p className="sq-kicker">{s.phase === "build" ? `Build ${Math.max(0, Math.ceil(r.buildLeft))}s` : "Command window"}</p>
              <button
                className="sq-mini sq-press"
                data-qa="call-in"
                onClick={() => {
                  run.current.step += 1;
                  enterStep();
                }}
              >
                Call in
              </button>
            </div>
          ) : null}
        </div>
        {s.phase === "build" ? (
          <button className="sq-gold sq-press sq-send" data-qa="send-wave" onClick={sendWave}>
            Send Wave
          </button>
        ) : null}
      </div>
      {paused ? (
        <button className="sq-gold sq-press" onClick={() => setPaused(false)}>
          Resume
        </button>
      ) : null}
    </section>
  );
}
