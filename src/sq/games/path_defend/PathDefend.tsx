import { useEffect, useRef, useState } from "react";
import type { Plan } from "../../plan/types.ts";
import { accentHex, COLORS } from "../../../ui/theme.ts";
import { grade, type Response } from "../../engine/grade.ts";
import { mulberry32 } from "../../engine/serve.ts";
import { createQuestionService, loadBundledPlans, rememberCard, type ServedCard } from "../../content/questions.ts";
import { QuestionPanel } from "../../ui/questions.tsx";
import { startFrameLoop } from "../../../game/kit/feel.ts";
import { medalName } from "../../../game/medals.ts";
import { cue, feel } from "../../audio.ts";
import { capBits, clearPathRun, cycleWalkMul, forgetBootPathRun, grantUpgrade, heartsAfterMiss, inkFromAnswer, juiceCount, nextChain, nextWavePreview, pathJuice, pathMedal, popScore, readBestScore, readBootPathRun, runContinues, scoreLabel, shakePx, speedLabel, streakFloat, towerDamageLabel, towerRangeLabel, upgradeOffers, walkMs, writeBestScore, writePathRun, writeWalkMul, type PathRunSave, type UpgradeId } from "./logic.ts";

export interface DefendSummary {
  mission: number;
  result: "win" | "loss" | "quit" | "done";
  score: number;
  hearts: number;
  asked: number;
  correct: number;
  leaks: number;
  waves: number;
  accuracy: number;
  pace: { qMs: number; gameMs: number; bursts: number; beats: number };
  attempts: { card: ServedCard; correct: boolean; ms: number }[];
  medal: number;
}

interface Enemy {
  id: number;
  t: number;
}

interface Sim {
  mission: number;
  tutorial: boolean;
  phase: "place" | "pop" | "walk" | "ask" | "slip" | "hit" | "why" | "stamp" | "upgrade" | "gap" | "results";
  hearts: number;
  score: number;
  wave: number;
  wavesCleared: number;
  enemies: Enemy[];
  tower: boolean;
  popLeft: number;
  popMax: number;
  walkLeft: number;
  hitLeft: number;
  slipLeft: number;
  stampLeft: number;
  stampFresh: boolean;
  chain: number;
  chainFloor: number;
  doubleLeft: number;
  ink: number;
  inkStep: number;
  inkPop: number;
  inkPopLeft: number;
  supportLeft: number;
  sign: "idle" | "tick" | "droop" | "clear";
  signLeft: number;
  walkMul: 1 | 1.5 | 2.3;
  hint: boolean;
  whyLeft: number;
  gapLeft: number;
  placeAge: number;
  idleHint: boolean;
  asked: number;
  correct: number;
  leaks: number;
  qMs: number;
  gameMs: number;
  bursts: number;
  beats: number;
  card: ServedCard | null;
  why: string;
  askStarted: number;
  attempts: { card: ServedCard; correct: boolean; ms: number }[];
  settled: boolean;
  result: DefendSummary["result"];
}

const SLOT = { x: 0.28, y: 0.48 };
const SPEED = 1 / 16;

function spawnWave(at = 0): Enemy[] {
  return [
    { id: at + 1, t: 0.08 },
    { id: at + 2, t: 0.2 },
    { id: at + 3, t: 0.32 },
  ];
}

function snapshotOf(sim: Sim): PathRunSave {
  const phase = sim.phase === "upgrade" || sim.phase === "gap" || sim.phase === "pop" || sim.phase === "place" || sim.phase === "walk" ? sim.phase : sim.tower ? "walk" : "place";
  return {
    version: 1,
    mission: sim.mission,
    tutorial: sim.tutorial,
    phase,
    hearts: sim.hearts,
    score: sim.score,
    wave: sim.wave,
    wavesCleared: sim.wavesCleared,
    enemies: sim.enemies.map((enemy) => ({ id: enemy.id, t: enemy.t })),
    tower: sim.tower,
    walkLeft: sim.walkLeft,
    chain: sim.chain,
    chainFloor: sim.chainFloor,
    doubleLeft: sim.doubleLeft,
    ink: sim.ink,
    inkStep: sim.inkStep,
    supportLeft: sim.supportLeft,
    walkMul: sim.walkMul,
    asked: sim.asked,
    correct: sim.correct,
    leaks: sim.leaks,
    qMs: sim.qMs,
    gameMs: sim.gameMs,
    bursts: sim.bursts,
    beats: sim.beats,
  };
}

function createSim(mission: number, walkMul: 1 | 1.5 | 2.3 = 1, saved: PathRunSave | null = null): Sim {
  const tutorial = mission <= 0;
  const base: Sim = {
    mission,
    tutorial,
    phase: tutorial ? "place" : "walk",
    hearts: 3,
    score: 0,
    wave: 1,
    wavesCleared: 0,
    enemies: tutorial ? [] : spawnWave(),
    tower: !tutorial,
    popLeft: 0,
    popMax: pathJuice.placeMs / 1000,
    walkLeft: walkMs(walkMul, tutorial) / 1000,
    hitLeft: 0,
    slipLeft: 0,
    stampLeft: 0,
    stampFresh: false,
    chain: 0,
    chainFloor: 1,
    doubleLeft: 0,
    ink: 0,
    inkStep: 0,
    inkPop: 0,
    inkPopLeft: 0,
    supportLeft: 0,
    sign: "idle",
    signLeft: 0,
    walkMul,
    hint: false,
    whyLeft: 0,
    gapLeft: 0,
    placeAge: 0,
    idleHint: false,
    asked: 0,
    correct: 0,
    leaks: 0,
    qMs: 0,
    gameMs: 0,
    bursts: 0,
    beats: tutorial ? 0 : 1,
    card: null,
    why: "",
    askStarted: 0,
    attempts: [],
    settled: false,
    result: "win",
  };
  if (!saved || saved.mission !== mission) return base;
  const phase = saved.phase;
  return {
    ...base,
    tutorial: saved.tutorial,
    phase,
    hearts: saved.hearts,
    score: saved.score,
    wave: saved.wave,
    wavesCleared: saved.wavesCleared,
    enemies: saved.enemies.length ? saved.enemies.map((enemy) => ({ id: enemy.id, t: enemy.t })) : phase === "walk" && saved.tower ? spawnWave(saved.wave * 10) : [],
    tower: saved.tower,
    walkLeft: saved.walkLeft,
    chain: saved.chain,
    chainFloor: saved.chainFloor,
    doubleLeft: saved.doubleLeft,
    ink: saved.ink,
    inkStep: saved.inkStep,
    supportLeft: saved.supportLeft,
    walkMul: saved.walkMul,
    asked: saved.asked,
    correct: saved.correct,
    leaks: saved.leaks,
    qMs: saved.qMs,
    gameMs: saved.gameMs,
    bursts: saved.bursts,
    beats: saved.beats,
    popLeft: phase === "pop" ? pathJuice.placeMs / 1000 : 0,
    gapLeft: phase === "gap" ? 0.2 : 0,
  };
}

function summaryOf(sim: Sim): DefendSummary {
  const accuracy = sim.asked ? sim.correct / sim.asked : 0;
  const result = sim.result;
  return {
    mission: sim.mission,
    result,
    score: sim.score,
    hearts: sim.hearts,
    asked: sim.asked,
    correct: sim.correct,
    leaks: sim.leaks,
    waves: sim.wavesCleared,
    accuracy,
    pace: { qMs: sim.qMs, gameMs: sim.gameMs, bursts: sim.bursts, beats: sim.beats },
    attempts: sim.attempts,
    medal: pathMedal(result, sim.hearts, sim.asked, sim.correct),
  };
}

function finish(sim: Sim) {
  if (sim.phase === "results") return;
  if (sim.hearts <= 0) sim.result = "loss";
  else if (sim.tutorial) sim.result = "done";
  else sim.result = "win";
  sim.phase = "results";
}

function openQuestion(sim: Sim, pull: () => ServedCard | null) {
  const card = pull();
  sim.card = card;
  sim.phase = card ? "ask" : "gap";
  sim.askStarted = performance.now();
  if (card) sim.bursts += 1;
  else {
    sim.gapLeft = 0.2;
  }
}

function beginStamp(sim: Sim) {
  for (const enemy of sim.enemies) sim.score += 100;
  sim.enemies = [];
  sim.wavesCleared += 1;
  sim.phase = "stamp";
  sim.stampLeft = pathJuice.waveMs / 1000;
  sim.stampFresh = true;
  sim.sign = "clear";
  sim.signLeft = pathJuice.waveMs / 1000;
  if (sim.supportLeft > 0) sim.supportLeft -= 1;
}

function afterStamp(sim: Sim) {
  if (!runContinues(sim.tutorial, sim.wave, sim.hearts)) {
    finish(sim);
    return;
  }
  sim.phase = "upgrade";
}

function startWalk(sim: Sim) {
  sim.wave += 1;
  sim.enemies = spawnWave(sim.wave * 10);
  sim.walkLeft = walkMs(sim.walkMul, false) / 1000;
  sim.beats += 1;
  sim.phase = "walk";
}

function clearRest(sim: Sim) {
  for (const enemy of sim.enemies) sim.score += 100;
  sim.enemies = [];
  sim.wavesCleared += 1;
  if (sim.hearts <= 0 || sim.tutorial || sim.wave >= 3) {
    finish(sim);
    return;
  }
  startWalk(sim);
}

function answer(sim: Sim, correct: boolean, calm: boolean): { poppedT: number | null; leaked: boolean } {
  if (sim.phase !== "ask" || !sim.card) return { poppedT: null, leaked: false };
  sim.asked += 1;
  if (correct) sim.correct += 1;
  const ms = Math.max(0, performance.now() - sim.askStarted);
  sim.attempts.push({ card: sim.card, correct, ms });
  const front = sim.enemies.shift() ?? null;
  sim.why = sim.card.why;
  const firstTry = sim.chain === 0;
  if (!correct) {
    sim.leaks += 1;
    sim.hearts = heartsAfterMiss(sim.hearts, sim.tutorial, sim.asked);
    sim.chain = nextChain(sim.chain, sim.chainFloor, false);
    sim.inkPop = 0;
    sim.sign = "droop";
    sim.signLeft = 0.7;
    sim.phase = "slip";
    sim.slipLeft = (calm ? pathJuice.leakReduceMs : pathJuice.leakSlipMs) / 1000;
  } else {
    const gained = inkFromAnswer(true, firstTry);
    sim.ink += gained;
    sim.inkPop = gained;
    sim.inkPopLeft = 0.6;
    sim.sign = "tick";
    sim.signLeft = 0.55;
    sim.chain = nextChain(sim.chain, sim.chainFloor, true);
    if (front) {
      const pay = popScore(sim.chain, sim.doubleLeft);
      sim.doubleLeft = pay.doubleLeft;
      sim.score += pay.gain;
    }
    sim.phase = "hit";
    const beam = calm ? pathJuice.beamReduceMs : pathJuice.beamMs;
    const punch = calm ? pathJuice.reducePunchMs : pathJuice.hitMs;
    sim.hitLeft = (beam + punch) / 1000;
  }
  return { poppedT: front ? front.t : null, leaked: !correct };
}

function tick(sim: Sim, dt: number, pull: () => ServedCard | null): boolean {
  if (sim.phase === "results" || sim.phase === "upgrade") return false;
  let changed = false;
  if (sim.signLeft > 0) {
    sim.signLeft = Math.max(0, sim.signLeft - dt);
    if (sim.signLeft === 0) {
      sim.sign = "idle";
      changed = true;
    }
  }
  if (sim.inkPopLeft > 0) {
    sim.inkPopLeft = Math.max(0, sim.inkPopLeft - dt);
    if (sim.inkPopLeft === 0) {
      sim.inkPop = 0;
      changed = true;
    }
  }
  if (sim.phase === "place") {
    sim.placeAge += dt;
    if (!sim.hint && sim.placeAge >= 0.45) {
      sim.hint = true;
      changed = true;
    }
    if (!sim.idleHint && sim.placeAge >= 10) {
      sim.idleHint = true;
      changed = true;
    }
    return changed;
  }
  if (sim.phase === "pop") {
    sim.popLeft -= dt;
    sim.gameMs += dt * 1000;
    if (sim.popLeft <= 0) {
      sim.phase = "walk";
      sim.walkLeft = walkMs(sim.walkMul, sim.tutorial) / 1000;
      sim.enemies = spawnWave();
      sim.beats += 1;
      changed = true;
    }
    return changed;
  }
  if (sim.phase === "walk") {
    sim.gameMs += dt * 1000;
    sim.walkLeft -= dt;
    const scale = sim.tutorial ? 1 : sim.walkMul;
    for (const enemy of sim.enemies) enemy.t += dt * SPEED * scale;
    if (sim.walkLeft <= 0) {
      openQuestion(sim, pull);
      changed = true;
    }
    return changed;
  }
  if (sim.phase === "ask" || sim.phase === "why") sim.qMs += dt * 1000;
  if (sim.phase === "slip") {
    sim.gameMs += dt * 1000;
    sim.slipLeft -= dt;
    if (sim.slipLeft <= 0) {
      sim.phase = "why";
      changed = true;
    }
  }
  if (sim.phase === "hit") {
    sim.gameMs += dt * 1000;
    sim.hitLeft -= dt;
    if (sim.hitLeft <= 0) {
      beginStamp(sim);
      changed = true;
    }
  }
  if (sim.phase === "stamp") {
    sim.gameMs += dt * 1000;
    sim.stampLeft -= dt;
    if (sim.stampLeft <= 0) {
      afterStamp(sim);
      changed = true;
    }
  }
  if (sim.phase === "gap") {
    sim.gameMs += dt * 1000;
    sim.gapLeft -= dt;
    if (sim.gapLeft <= 0) {
      clearRest(sim);
      changed = true;
    }
  }
  return changed;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  r: number;
  drip?: boolean;
}

interface Pop {
  id: number;
  t: number;
  life: number;
  max: number;
}

interface Beam {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  life: number;
  max: number;
}

interface FlashAt {
  x: number;
  y: number;
  life: number;
  max: number;
}

interface Shot {
  id: number;
  t: number;
  delay: number;
  life: number;
  started: boolean;
}

interface Slip {
  id: number;
  t0: number;
  life: number;
  max: number;
  calm: boolean;
}

interface Juice {
  bits: Bit[];
  pops: Pop[];
  shakeLeft: number;
  tiltLeft: number;
  flash: "" | "right" | "wrong";
  flashLeft: number;
  heartLeft: number;
  towerPunch: number;
  towerMax: number;
  cardOut: number;
  beam: Beam | null;
  flashAt: FlashAt | null;
  shot: Shot | null;
  slips: Slip[];
  crackLeft: number;
  crackMax: number;
  waveLeft: number;
  waveMax: number;
  growLeft: number;
  growMax: number;
  dripAcc: number;
}

function markJuice(name: string, ms: number, n: number) {
  const host = window as unknown as { __sqJuice?: { name: string; ms: number; n: number }[] };
  const prev = host.__sqJuice ?? [];
  host.__sqJuice = [...prev, { name, ms, n }].slice(-24);
}

function freshJuice(): Juice {
  return {
    bits: [],
    pops: [],
    shakeLeft: 0,
    tiltLeft: 0,
    flash: "",
    flashLeft: 0,
    heartLeft: 0,
    towerPunch: 0,
    towerMax: pathJuice.hitMs / 1000,
    cardOut: 0,
    beam: null,
    flashAt: null,
    shot: null,
    slips: [],
    crackLeft: 0,
    crackMax: 0,
    waveLeft: 0,
    waveMax: 0,
    growLeft: 0,
    growMax: 0,
    dripAcc: 0,
  };
}

function pathEnds(height: number): { top: number; bot: number } {
  const top = Math.min(Math.max(height * 0.28, 168), height * 0.42);
  const bot = Math.max(top + 80, height - 150);
  return { top, bot };
}

function laneX(width: number, y: number): number {
  return width * 0.62 + Math.sin(y * 0.045) * 8 + Math.sin(y * 0.11) * 3;
}

function enemyPoint(width: number, height: number, t: number): { x: number; y: number } {
  const ends = pathEnds(height);
  const y = ends.top + 18 + t * (ends.bot - ends.top - 36);
  return { x: laneX(width, y), y };
}

function finishPoint(width: number, height: number): { x: number; y: number } {
  const ends = pathEnds(height);
  return { x: laneX(width, ends.bot), y: ends.bot };
}

const TOWER_LEAN = -0.18;

function towerMuzzle(x: number, y: number): { x: number; y: number } {
  const localY = -34;
  const c = Math.cos(TOWER_LEAN);
  const s = Math.sin(TOWER_LEAN);
  return { x: x - localY * s, y: y + localY * c };
}

function roadside(width: number, height: number): { x: number; y: number; kind: number }[] {
  const ends = pathEnds(height);
  return [0.2, 0.46, 0.68].map((u, i) => {
    const y = ends.top + u * (ends.bot - ends.top);
    const side = i === 1 ? 1 : -1;
    return { x: laneX(width, y) + side * (i === 2 ? 56 : 48), y, kind: i };
  });
}

function traceLane(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const ends = pathEnds(height);
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const y = ends.top + (i / 28) * (ends.bot - ends.top);
    const x = laneX(width, y);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function punchScale(left: number, max: number): number {
  if (max <= 0 || left <= 0) return 1;
  const u = 1 - left / max;
  const up = u < 0.45 ? u / 0.45 : 1 - (u - 0.45) / 0.55;
  return 1 + 0.18 * Math.max(0, Math.min(1, up));
}

function spawnBits(juice: Juice, x: number, y: number, count: number, life: number, color: string, speed: number, reduce: boolean) {
  const want = capBits(juice.bits.length, juiceCount(count, reduce));
  for (let i = 0; i < want; i++) {
    const a = (Math.PI * 2 * i) / Math.max(1, want) + 0.4;
    juice.bits.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 8,
      life,
      max: life,
      color,
      r: 3.5,
    });
  }
}

function stepJuice(juice: Juice, dt: number): boolean {
  let changed = false;
  if (juice.flashLeft > 0) {
    juice.flashLeft -= dt;
    if (juice.flashLeft <= 0) {
      juice.flash = "";
      juice.flashLeft = 0;
      changed = true;
    }
  }
  if (juice.heartLeft > 0) {
    juice.heartLeft -= dt;
    if (juice.heartLeft <= 0) {
      juice.heartLeft = 0;
      changed = true;
    }
  }
  if (juice.shakeLeft > 0) {
    juice.shakeLeft = Math.max(0, juice.shakeLeft - dt);
    if (juice.shakeLeft === 0) changed = true;
  }
  if (juice.tiltLeft > 0) {
    juice.tiltLeft = Math.max(0, juice.tiltLeft - dt);
    if (juice.tiltLeft === 0) changed = true;
  }
  if (juice.cardOut > 0) {
    juice.cardOut = Math.max(0, juice.cardOut - dt);
    if (juice.cardOut === 0) changed = true;
  }
  if (juice.towerPunch > 0) juice.towerPunch = Math.max(0, juice.towerPunch - dt);
  if (juice.beam) {
    juice.beam.life -= dt;
    if (juice.beam.life <= 0) {
      juice.beam = null;
      changed = true;
    }
  }
  if (juice.flashAt) {
    juice.flashAt.life -= dt;
    if (juice.flashAt.life <= 0) {
      juice.flashAt = null;
      changed = true;
    }
  }
  if (juice.crackLeft > 0) {
    juice.crackLeft = Math.max(0, juice.crackLeft - dt);
    if (juice.crackLeft === 0) changed = true;
  }
  if (juice.waveLeft > 0) {
    juice.waveLeft = Math.max(0, juice.waveLeft - dt);
    if (juice.waveLeft === 0) changed = true;
  }
  if (juice.growLeft > 0) juice.growLeft = Math.max(0, juice.growLeft - dt);
  if (juice.slips.length) {
    for (const slip of juice.slips) slip.life -= dt;
    const before = juice.slips.length;
    juice.slips = juice.slips.filter((slip) => slip.life > 0);
    if (juice.slips.length !== before) changed = true;
  }
  if (juice.shot?.started) {
    juice.shot.life -= dt;
    if (juice.shot.life <= 0) {
      juice.shot = null;
      changed = true;
    }
  }
  for (const pop of juice.pops) pop.life -= dt;
  if (juice.pops.some((pop) => pop.life <= 0)) {
    juice.pops = juice.pops.filter((pop) => pop.life > 0);
  }
  for (const bit of juice.bits) {
    bit.life -= dt;
    const k = Math.max(0, bit.life / bit.max);
    bit.x += bit.vx * dt * (0.35 + k);
    bit.y += bit.vy * dt * (0.35 + k);
  }
  if (juice.bits.some((bit) => bit.life <= 0)) juice.bits = juice.bits.filter((bit) => bit.life > 0);
  if (juice.bits.length > pathJuice.particleCap) juice.bits.splice(0, juice.bits.length - pathJuice.particleCap);
  const host = window as unknown as { __sqPeak?: number };
  host.__sqPeak = Math.max(host.__sqPeak ?? 0, juice.bits.length);
  return changed;
}

function inkEnemy(ctx: CanvasRenderingContext2D, x: number, y: number, id: number, scale: number) {
  const coral = COLORS.coral;
  const ink = COLORS.ink;
  const cream = COLORS.cream;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.fillStyle = coral;
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const kind = Math.abs(id) % 3;
  if (kind === 0) {
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(1, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 1) {
    ctx.fillStyle = COLORS.sand;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(0, -20);
    ctx.lineTo(12, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 6, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTower(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, crack: number, step = 0) {
  const teal = accentHex("teal");
  const ink = COLORS.ink;
  const cream = COLORS.cream;
  const weight = 3 + step * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = teal;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.ellipse(0, 22, 26 + step * 4, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = weight;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = ink;
  ctx.fillStyle = teal;
  ctx.beginPath();
  ctx.moveTo(-18 - step * 2, 22);
  ctx.lineTo(-13 - step, 2);
  ctx.lineTo(13 + step, 2);
  ctx.lineTo(18 + step * 2, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.rotate(TOWER_LEAN);
  ctx.fillStyle = teal;
  ctx.beginPath();
  ctx.roundRect(-7 - step, -28 - step * 4, 14 + step * 2, 34 + step * 4, 5);
  ctx.fill();
  ctx.stroke();
  if (step >= 1) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(-12 - step, 8);
    ctx.lineTo(12 + step, 8);
    ctx.moveTo(-8, 14);
    ctx.lineTo(8, 14);
    ctx.stroke();
  }
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.roundRect(-8, -36 - step * 4, 16, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  if (step >= 1) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.lineTo(16, 6);
    ctx.stroke();
  }
  if (step >= 2) {
    ctx.fillStyle = COLORS.coral;
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(20, -12);
    ctx.lineTo(16, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (crack > 0) {
    ctx.globalAlpha = Math.max(0.35, Math.min(1, crack / 0.24));
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(-1, 2);
    ctx.lineTo(6, 14);
    ctx.moveTo(2, 6);
    ctx.lineTo(9, 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPost(ctx: CanvasRenderingContext2D, x: number, y: number, flash: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = COLORS.ink;
  ctx.fillStyle = COLORS.sand;
  ctx.beginPath();
  ctx.roundRect(-6, -34, 12, 40, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = flash ? COLORS.yellow : COLORS.cream;
  ctx.beginPath();
  ctx.moveTo(6, -30);
  ctx.lineTo(30, -18);
  ctx.lineTo(6, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawDecor(ctx: CanvasRenderingContext2D, x: number, y: number, kind: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = COLORS.ink;
  if (kind === 0) {
    ctx.fillStyle = COLORS.sand;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-10, 4, 7, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 1) {
    ctx.strokeStyle = COLORS.cream;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(-10, -6, -4, -12);
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(1, -8, 0, -16);
    ctx.moveTo(8, 8);
    ctx.quadraticCurveTo(10, -4, 6, -12);
    ctx.stroke();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.fillStyle = COLORS.sand;
    ctx.fillRect(-2, -2, 5, 18);
    ctx.strokeRect(-2, -2, 5, 18);
    ctx.fillStyle = COLORS.yellow;
    ctx.beginPath();
    ctx.roundRect(-16, -22, 28, 16, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function paint(canvas: HTMLCanvasElement, sim: Sim, juice: Juice, reduce: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const navy = COLORS.navy;
  const sand = COLORS.sand;
  const cream = COLORS.cream;
  const ink = COLORS.ink;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const width = rect.width;
  const height = rect.height;
  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = COLORS.panel;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(width * 0.2, height * 0.78, 90, 36, 0, 0, Math.PI * 2);
  ctx.ellipse(width * 0.82, height * 0.7, 70, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = sand;
  for (let i = 0; i < 18; i++) {
    const sx = (Math.sin(i * 12.3) * 0.5 + 0.5) * width;
    const sy = (Math.cos(i * 4.7) * 0.5 + 0.5) * height;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 2 + (i % 3), 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  traceLane(ctx, width, height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 34;
  ctx.stroke();
  ctx.strokeStyle = sand;
  ctx.lineWidth = 28;
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = cream;
  const ends = pathEnds(height);
  for (let i = 2; i < 12; i++) {
    const y = ends.top + (i / 12) * (ends.bot - ends.top);
    const x = laneX(width, y);
    ctx.beginPath();
    ctx.ellipse(x + (i % 2 === 0 ? 16 : -16), y, 2.4, 1.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const spot of roadside(width, height)) drawDecor(ctx, spot.x, spot.y, spot.kind);
  const post = finishPoint(width, height);
  drawPost(ctx, post.x, post.y, juice.waveLeft > 0 && !reduce);
  if (sim.supportLeft > 0) {
    ctx.save();
    ctx.translate(post.x - 52, post.y - 28);
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink;
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.roundRect(-14, -10, 28, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(-1, 4);
    ctx.lineTo(8, -6);
    ctx.stroke();
    ctx.restore();
  }
  if (sim.tower) {
    const x = width * SLOT.x;
    const y = height * SLOT.y;
    const placeScale = sim.phase === "pop" ? 0.6 + 0.4 * (1 - Math.max(0, sim.popLeft) / Math.max(0.001, sim.popMax)) : 1;
    const hit = punchScale(juice.towerPunch, juice.towerMax);
    const scale = placeScale * hit;
    const crack = juice.crackLeft;
    drawTower(ctx, x, y, scale, crack, sim.inkStep);
  }
  const drawOne = (id: number, t: number, scale: number) => {
    if (t < -0.05 || t > 1.05) return;
    const p = enemyPoint(width, height, t);
    inkEnemy(ctx, p.x, p.y, id, scale);
  };
  for (const enemy of sim.enemies) drawOne(enemy.id, enemy.t, 1);
  for (const pop of juice.pops) drawOne(pop.id, pop.t, punchScale(pop.life, pop.max));
  const shown = reduce ? juice.bits.slice(0, 6) : juice.bits;
  for (const bit of shown) {
    const k = Math.max(0, bit.life / bit.max);
    ctx.globalAlpha = k;
    ctx.fillStyle = bit.color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bit.x, bit.y, bit.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function fitCanvas(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; width: number; height: number } | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  return { ctx, width: rect.width, height: rect.height };
}

function paintFx(canvas: HTMLCanvasElement, sim: Sim, juice: Juice) {
  const cover = sim.phase === "ask" || sim.phase === "why" || juice.cardOut > 0;
  const moment = !!(juice.beam || juice.flashAt || juice.slips.length || juice.crackLeft > 0 || juice.shot || juice.pops.length);
  const live = moment || (cover && juice.bits.length > 0);
  if (!live || !sim.tower) {
    if (canvas.dataset.hot === "1") {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      canvas.dataset.hot = "0";
    }
    return;
  }
  const fitted = fitCanvas(canvas);
  if (!fitted) return;
  canvas.dataset.hot = "1";
  const { ctx, width, height } = fitted;
  const teal = accentHex("teal");
  const ink = COLORS.ink;
  const x = width * SLOT.x;
  const y = height * SLOT.y;
  if (moment) {
    drawTower(ctx, x, y, punchScale(juice.towerPunch, juice.towerMax), juice.crackLeft, sim.inkStep);
    if (juice.shot && !juice.shot.started) {
      const p = enemyPoint(width, height, juice.shot.t);
      inkEnemy(ctx, p.x, p.y, juice.shot.id, 1);
    }
    for (const pop of juice.pops) {
      const p = enemyPoint(width, height, pop.t);
      inkEnemy(ctx, p.x, p.y, pop.id, punchScale(pop.life, pop.max));
    }
    for (const slip of juice.slips) {
      const u = 1 - slip.life / Math.max(0.001, slip.max);
      if (slip.calm) {
        const p = enemyPoint(width, height, slip.t0);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - u);
        inkEnemy(ctx, p.x, p.y, slip.id, 1);
        ctx.restore();
      } else {
        const start = enemyPoint(width, height, slip.t0);
        const post = finishPoint(width, height);
        const eased = u * u;
        const px = start.x + (post.x - start.x) * Math.min(1, eased * 1.15);
        const py = start.y + (height + 40 - start.y) * eased;
        inkEnemy(ctx, px, py, slip.id, 1);
      }
    }
    if (juice.beam && juice.beam.life > 0) {
      const p = 1 - juice.beam.life / juice.beam.max;
      const e = 1 - (1 - p) * (1 - p);
      const x1 = juice.beam.x0 + (juice.beam.x1 - juice.beam.x0) * e;
      const y1 = juice.beam.y0 + (juice.beam.y1 - juice.beam.y0) * e;
      ctx.lineCap = "round";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(juice.beam.x0, juice.beam.y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = teal;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(juice.beam.x0, juice.beam.y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    if (juice.flashAt && juice.flashAt.life > 0) {
      ctx.globalAlpha = Math.max(0, juice.flashAt.life / juice.flashAt.max);
      ctx.strokeStyle = teal;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(juice.flashAt.x, juice.flashAt.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  for (const bit of juice.bits) {
    const k = Math.max(0, bit.life / bit.max);
    ctx.globalAlpha = k;
    ctx.fillStyle = bit.color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bit.x, bit.y, bit.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function PathDefend({
  mission,
  plans,
  haptics,
  reduce,
  walkMul,
  onWalk,
  onSettled,
  onNext,
  onAgain,
  onQuit,
  onMap,
  paused = false,
}: {
  mission: number;
  plans: Plan[];
  haptics: boolean;
  reduce: boolean;
  walkMul: 1 | 1.5 | 2.3;
  onWalk: (mul: 1 | 1.5 | 2.3) => void;
  onSettled: (summary: DefendSummary) => void;
  onNext: (summary: DefendSummary) => void;
  onAgain: () => void;
  onQuit: () => void;
  onMap: () => void;
  paused?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const walkRef = useRef(walkMul);
  walkRef.current = walkMul;
  const simRef = useRef<Sim>(createSim(mission, walkMul, (() => {
    const saved = readBootPathRun();
    return saved && saved.mission === mission ? saved : null;
  })()));
  const juiceRef = useRef<Juice>(freshJuice());
  const hapticsRef = useRef(haptics);
  hapticsRef.current = haptics;
  const serviceRef = useRef(createQuestionService(plans.length ? plans : loadBundledPlans(), mulberry32((Date.now() ^ (mission + 1) * 997) >>> 0)));
  const [tickN, setTick] = useState(0);
  const [more, setMore] = useState(false);
  const [guideOpen, setGuideOpen] = useState(() => {
    const saved = readBootPathRun();
    return !!(saved && saved.mission === mission);
  });
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [floatText, setFloatText] = useState("");
  const floatAt = useRef(0);
  const floatTextRef = useRef("");
  const floatTimer = useRef(0);
  const reported = useRef(false);
  const celebrated = useRef(false);
  const calm = reduce || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const calmRef = useRef(calm);
  calmRef.current = calm;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const saved = readBootPathRun();
    const resume = saved && saved.mission === mission ? saved : null;
    simRef.current = createSim(mission, walkRef.current, resume);
    juiceRef.current = freshJuice();
    reported.current = false;
    celebrated.current = false;
    setMore(false);
    setGuideOpen(!!resume);
    setBestScore(readBestScore());
    setFloatText("");
    serviceRef.current = createQuestionService(plans.length ? plans : loadBundledPlans(), mulberry32((Date.now() ^ (mission + 1) * 997) >>> 0));
    setTick((n) => n + 1);
  }, [mission, reduce]);

  const frozen = paused || guideOpen;

  useEffect(() => {
    if (frozen) return;
    const pull = () => {
      const card = serviceRef.current.next("mc") ?? serviceRef.current.next("any");
      if (card) rememberCard(card);
      return card;
    };
    const stop = startFrameLoop((dt) => {
      const sim = simRef.current;
      const juice = juiceRef.current;
      const changed = tick(sim, dt, pull);
      let beatOn = false;
      if (sim.phase === "stamp" && sim.stampFresh) {
        sim.stampFresh = false;
        beatOn = true;
        const calmNow = calmRef.current;
        if (!calmNow) juice.tiltLeft = 0.42;
        const beat = pathJuice.waveMs / 1000;
        juice.waveLeft = beat;
        juice.waveMax = beat;
        const board = canvasRef.current;
        if (board) {
          const rect = board.getBoundingClientRect();
          const post = finishPoint(rect.width, rect.height);
          spawnBits(juice, post.x, post.y - 10, pathJuice.waveParticles, beat, accentHex("teal"), 80, calmNow);
        }
        cue("wave");
        feel(calmNow ? 8 : [12, 20, 16], hapticsRef.current, "wave");
        markJuice("wave", pathJuice.waveMs, juiceCount(pathJuice.waveParticles, calmNow));
      }
      if (juice.shot && !juice.shot.started) {
        juice.shot.delay -= dt;
        if (juice.shot.delay <= 0) {
          juice.shot.started = true;
          const calmNow = calmRef.current;
          const hitMs = calmNow ? pathJuice.reducePunchMs : pathJuice.hitMs;
          juice.shot.life = hitMs / 1000;
          juice.towerPunch = hitMs / 1000;
          juice.towerMax = hitMs / 1000;
          juice.pops.push({ id: juice.shot.id, t: juice.shot.t, life: hitMs / 1000, max: hitMs / 1000 });
          const board = canvasRef.current;
          if (board) {
            const rect = board.getBoundingClientRect();
            const point = enemyPoint(rect.width, rect.height, juice.shot.t);
            spawnBits(juice, point.x, point.y, pathJuice.hitParticles, pathJuice.hitLifeMs / 1000, COLORS.coral, 70, calmNow);
          }
          markJuice("hit", hitMs, juiceCount(pathJuice.hitParticles, calmNow));
        }
      }
      if (!calmRef.current && sim.tower && (sim.phase === "walk" || sim.phase === "pop")) {
        juice.dripAcc += dt;
        if (juice.dripAcc >= 0.9) {
          juice.dripAcc = 0;
          const drips = juice.bits.reduce((n, bit) => n + (bit.drip ? 1 : 0), 0);
          const board = canvasRef.current;
          if (drips < 2 && board && capBits(juice.bits.length, 1) > 0) {
            const rect = board.getBoundingClientRect();
            juice.bits.push({
              x: rect.width * SLOT.x + 6,
              y: rect.height * SLOT.y - 6,
              vx: 0,
              vy: 26,
              life: 0.8,
              max: 0.8,
              color: accentHex("teal"),
              r: 2,
              drip: true,
            });
          }
        }
      } else juice.dripAcc = 0;
      const juiceChanged = stepJuice(juice, dt);
      if (dt > 0 && (sim.phase === "walk" || sim.phase === "pop")) {
        const host = window as unknown as { __sqFrames?: number[] };
        const list = host.__sqFrames ?? [];
        list.push(Math.round(dt * 1000 * 10) / 10);
        if (list.length > 240) list.splice(0, list.length - 240);
        host.__sqFrames = list;
      }
      const canvas = canvasRef.current;
      if (canvas && sim.phase !== "results") paint(canvas, sim, juice, calmRef.current);
      const fx = fxRef.current;
      if (fx && sim.phase !== "results") paintFx(fx, sim, juice);
      if (changed || juiceChanged || beatOn) setTick((n) => n + 1);
    });
    return stop;
  }, [frozen, mission, reduce]);

  useEffect(() => {
    const sim = simRef.current;
    if (sim.phase === "results") {
      clearPathRun();
      forgetBootPathRun();
      setBestScore(writeBestScore(sim.score));
      return;
    }
    writePathRun(snapshotOf(sim));
  }, [tickN, mission, guideOpen]);

  useEffect(() => {
    const flush = () => {
      const sim = simRef.current;
      if (sim.phase === "results") return;
      writePathRun(snapshotOf(sim));
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [mission]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "p" && event.key !== "P") return;
      if (pausedRef.current || simRef.current.phase === "results") return;
      event.preventDefault();
      setGuideOpen((open) => !open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sim = simRef.current;
  const juice = juiceRef.current;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && sim.phase !== "results") paint(canvas, sim, juice, calmRef.current);
  }, [tickN, frozen, mission, sim, juice]);
  useEffect(() => {
    if (sim.phase === "results" && !reported.current) {
      reported.current = true;
      onSettled(summaryOf(sim));
    }
  }, [tickN, sim, onSettled]);

  useEffect(() => {
    if (sim.phase !== "results" || celebrated.current) return;
    celebrated.current = true;
    const view = summaryOf(sim);
    if (view.result === "loss") {
      cue("lose");
      feel(26, haptics, "lose");
      markJuice("lose", 400, 0);
    } else {
      cue("win");
      cue("chime");
      feel([12, 28, 20, 28, 46], haptics, "win");
      markJuice("medal", calmRef.current ? pathJuice.reducePunchMs : pathJuice.medalMs, calmRef.current ? 0 : pathJuice.confetti + pathJuice.coinParticles);
      markJuice("float", pathJuice.floatMs, pathJuice.coinParticles);
    }
  }, [tickN, sim, haptics]);

  const label =
    sim.phase === "place"
      ? sim.idleHint
        ? "Tap the glowing spot"
        : "Tap to place your first tower."
      : sim.phase === "walk" && sim.tutorial
        ? "Answer to power it."
        : "";

  function place() {
    const live = simRef.current;
    if (live.phase !== "place") return;
    const ms = calmRef.current ? pathJuice.reducePunchMs : pathJuice.placeMs;
    live.tower = true;
    live.hint = false;
    live.phase = "pop";
    live.popLeft = ms / 1000;
    live.popMax = ms / 1000;
    feel(18, haptics, "place");
    cue("place");
    markJuice("place", ms, 0);
    setTick((n) => n + 1);
  }

  function onAnswer(response: Response) {
    const live = simRef.current;
    if (!live.card || live.phase !== "ask") return;
    const front = live.enemies[0];
    const calmNow = calmRef.current;
    const ok = grade(live.card.version, response).correct;
    if (!ok) serviceRef.current.noteMiss(live.card.checkId);
    answer(live, ok, calmNow);
    if (ok && live.chain >= 2) {
      const text = streakFloat(live.chain);
      const now = performance.now();
      const merged = now - floatAt.current < 120 && floatTextRef.current ? floatTextRef.current : text;
      floatAt.current = now;
      floatTextRef.current = merged;
      setFloatText(merged);
      window.clearTimeout(floatTimer.current);
      floatTimer.current = window.setTimeout(() => {
        floatTextRef.current = "";
        setFloatText("");
      }, calmNow ? pathJuice.reducePunchMs : 500);
      cue("streak");
      feel(calmNow ? 8 : [10, 18], haptics, "streak");
      markJuice("streak", calmNow ? pathJuice.reducePunchMs : 500, live.chain);
    }
    const fx = juiceRef.current;
    if (ok) {
      fx.flash = "right";
      fx.flashLeft = pathJuice.sparkLifeMs / 1000;
      const board = canvasRef.current;
      const rect = board?.getBoundingClientRect();
      if (front && rect) {
        const origin = towerMuzzle(rect.width * SLOT.x, rect.height * SLOT.y);
        const point = enemyPoint(rect.width, rect.height, front.t);
        if (calmNow) {
          fx.flashAt = { x: point.x, y: point.y, life: pathJuice.beamReduceMs / 1000, max: pathJuice.beamReduceMs / 1000 };
          fx.shot = { id: front.id, t: front.t, delay: pathJuice.beamReduceMs / 1000, life: 0, started: false };
          markJuice("beam", pathJuice.beamReduceMs, 0);
        } else {
          fx.beam = { x0: origin.x, y0: origin.y, x1: point.x, y1: point.y, life: pathJuice.beamMs / 1000, max: pathJuice.beamMs / 1000 };
          fx.shot = { id: front.id, t: front.t, delay: pathJuice.beamMs / 1000, life: 0, started: false };
          spawnBits(fx, origin.x, origin.y, 2, pathJuice.beamMs / 1000, accentHex("teal"), 36, false);
          markJuice("beam", pathJuice.beamMs, 1);
        }
        cue("shot");
        feel(calmNow ? 8 : [10, 16, 12], haptics, "beam");
      } else {
        const hitMs = calmNow ? pathJuice.reducePunchMs : pathJuice.hitMs;
        fx.towerPunch = hitMs / 1000;
        fx.towerMax = hitMs / 1000;
        markJuice("hit", hitMs, juiceCount(pathJuice.hitParticles, calmNow));
      }
      cue("thock");
      cue("rise");
      cue("ink");
      feel([12, 30, 10, 36, 18, 36, 10], haptics, "correct");
      feel(calmNow ? 8 : 10, haptics, "ink");
      markJuice("correct", pathJuice.correctMs, juiceCount(pathJuice.sparks, calmNow));
      markJuice("ink", calmNow ? pathJuice.reducePunchMs : pathJuice.spendMs, live.inkPop);
      if (live.supportLeft > 0 && rect) {
        spawnBits(fx, rect.width * 0.18, rect.height * 0.34, 2, 0.4, COLORS.sand, 24, calmNow);
      }
    } else {
      fx.flash = "wrong";
      fx.flashLeft = pathJuice.wrongMs / 1000;
      fx.heartLeft = (calmNow ? pathJuice.reducePunchMs : pathJuice.heartMs) / 1000;
      if (!calmNow) fx.shakeLeft = pathJuice.shakeMs / 1000;
      const slipMs = calmNow ? pathJuice.leakReduceMs : pathJuice.leakSlipMs;
      const crackMs = calmNow ? pathJuice.leakReduceMs : pathJuice.crackMs;
      if (front) fx.slips.push({ id: front.id, t0: front.t, life: slipMs / 1000, max: slipMs / 1000, calm: calmNow });
      fx.crackLeft = crackMs / 1000;
      fx.crackMax = crackMs / 1000;
      const board = canvasRef.current;
      if (!calmNow && board) {
        const rect = board.getBoundingClientRect();
        spawnBits(fx, rect.width * SLOT.x, rect.height * SLOT.y, 4, crackMs / 1000, COLORS.sand, 48, false);
      }
      cue("buzz");
      cue("slip");
      feel([14, 24, 48], haptics, "leak");
      markJuice("wrong", pathJuice.wrongMs, shakePx(pathJuice.wrongPx));
      markJuice("leak", calmNow ? pathJuice.reducePunchMs : pathJuice.heartMs, calmNow ? 0 : shakePx(pathJuice.shakePx));
      markJuice("slip", slipMs, calmNow ? 0 : 1);
      markJuice("crack", crackMs, calmNow ? 0 : juiceCount(4, false));
    }
    setTick((n) => n + 1);
  }

  function skip() {
    const live = simRef.current;
    if (!live.tower || live.phase === "ask" || live.phase === "why" || live.phase === "slip" || live.phase === "hit" || live.phase === "stamp" || live.phase === "upgrade" || live.phase === "results") return;
    live.result = "done";
    live.phase = "results";
    setTick((n) => n + 1);
  }

  function onContinue() {
    const live = simRef.current;
    if (live.phase !== "why") return;
    cue("go");
    feel(calmRef.current ? 8 : 16, haptics, "continue");
    markJuice("continue", calmRef.current ? pathJuice.reducePunchMs : 160, 0);
    if (!runContinues(live.tutorial, live.wave, live.hearts)) finish(live);
    else beginStamp(live);
    setTick((n) => n + 1);
  }

  function onPick(id: UpgradeId) {
    const live = simRef.current;
    if (live.phase !== "upgrade") return;
    const next = grantUpgrade(id, live.hearts, live.chainFloor, live.doubleLeft, live.ink, live.inkStep, live.supportLeft);
    if (!next.ok) return;
    const grew = next.step > live.inkStep;
    live.hearts = next.hearts;
    live.chainFloor = next.floor;
    live.doubleLeft = next.doubleLeft;
    live.ink = next.ink;
    live.inkStep = next.step;
    live.supportLeft = next.support;
    const calmNow = calmRef.current;
    const ms = calmNow ? pathJuice.reducePunchMs : grew ? pathJuice.inkGrowMs : pathJuice.spendMs;
    const fx = juiceRef.current;
    fx.towerPunch = ms / 1000;
    fx.towerMax = ms / 1000;
    if (grew) {
      fx.growLeft = ms / 1000;
      fx.growMax = ms / 1000;
      cue("ink");
      feel(calmNow ? 8 : [10, 16], haptics, "ink");
      markJuice("inkGrow", ms, live.inkStep);
    } else {
      cue("spend");
      feel(calmNow ? 8 : [12, 18], haptics, "spend");
      markJuice("spend", ms, 0);
    }
    cue("pick");
    feel(calmNow ? 8 : [12, 20], haptics, "pick");
    markJuice("pick", calmNow ? pathJuice.reducePunchMs : 200, 0);
    const board = canvasRef.current;
    if (board) paint(board, live, fx, calmNow);
    startWalk(live);
    setTick((n) => n + 1);
  }

  function onBank() {
    const live = simRef.current;
    if (live.phase !== "upgrade") return;
    const calmNow = calmRef.current;
    cue("spend");
    feel(calmNow ? 8 : 12, haptics, "spend");
    markJuice("spend", calmNow ? pathJuice.reducePunchMs : pathJuice.spendMs, 0);
    startWalk(live);
    setTick((n) => n + 1);
  }

  function onSpeed() {
    const live = simRef.current;
    if (live.phase === "why" || live.phase === "upgrade") return;
    const next = cycleWalkMul(live.walkMul);
    if (!live.tutorial && live.phase === "walk" && live.walkMul > 0) live.walkLeft = live.walkLeft * (live.walkMul / next);
    live.walkMul = next;
    writeWalkMul(next);
    onWalk(next);
    cue("speed");
    feel(calmRef.current ? 8 : 12, haptics, "speed");
    setTick((n) => n + 1);
  }

  function nudgeHint() {
    const live = simRef.current;
    if (live.phase !== "place") return;
    live.hint = true;
    setTick((n) => n + 1);
  }

  if (sim.phase === "results") {
    const view = summaryOf(sim);
    const medal = view.medal > 0 ? medalName(view.medal) : "None";
    const celebrate = !calm && view.medal > 0 && view.result !== "loss";
    const bits = celebrate ? pathJuice.confetti + pathJuice.coinParticles : 0;
    return (
      <section className={`sq-pd-results ${calm ? "is-still" : ""} ${view.result === "loss" ? "is-loss" : ""}`} data-qa="pd-results">
        <div className="sq-pd-reward" data-qa="pd-reward" aria-hidden="true">
          <svg className="sq-pd-still" data-qa="pd-still" viewBox="0 0 120 168">
            <rect width="120" height="168" fill="var(--sq-navy)" />
            <path d="M78 8c6 18-4 28 4 46s-6 30 2 48  -4 36 4 58" fill="none" stroke="var(--sq-ink)" strokeWidth="16" strokeLinecap="round" />
            <path d="M78 8c6 18-4 28 4 46s-6 30 2 48  -4 36 4 58" fill="none" stroke="var(--sq-sand)" strokeWidth="10" strokeLinecap="round" />
            <rect x="22" y="78" width="22" height="28" rx="4" fill="var(--sq-teal)" stroke="var(--sq-ink)" strokeWidth="3" />
            <rect x="40" y="84" width="16" height="8" rx="2" fill="var(--sq-cream)" stroke="var(--sq-ink)" strokeWidth="3" />
            <rect x="70" y="132" width="8" height="28" rx="2" fill="var(--sq-sand)" stroke="var(--sq-ink)" strokeWidth="3" />
            <path d="M78 136h22l-8 10h-14z" fill="var(--sq-yellow)" stroke="var(--sq-ink)" strokeWidth="3" />
          </svg>
          {bits > 0 ? (
            <div className="sq-pd-confetti" data-qa="pd-confetti" data-count={bits} aria-hidden="true">
              {Array.from({ length: bits }, (_, i) => (
                <i key={i} className={i < pathJuice.coinParticles ? "is-coin" : ""} style={{ ["--i" as string]: String(i) }} />
              ))}
            </div>
          ) : null}
        </div>
        <div className="sq-pd-copy">
          <h1 className="sq-sr">Side Quest</h1>
          <p className="sq-kicker">Score</p>
          <p className="sq-pd-hero" data-qa="pd-hero">{view.score}</p>
          <p data-qa="pd-hearts-left">Hearts {view.hearts} left</p>
          <p data-qa="pd-wave-cleared">Wave {Math.max(1, view.waves)} cleared</p>
          <p className="sq-num" data-qa="pd-best">Best {Math.max(bestScore, view.score)}</p>
          <p className="sq-pd-seal" data-qa="pd-medal" data-stamp={calm ? "fade" : "flip"}>{medal}</p>
          <p className="sq-pd-gain" data-qa="pd-gain" data-float={calm ? "fade" : "up"}>{view.result === "win" ? "+8 coins · +12 xp" : "+2 coins · +4 xp"}</p>
          {more ? (
            <div className="sq-pd-morebox" data-qa="pd-morebox">
              <p>Stopped enemies score 100. A wrong answer lets one through.</p>
              <button type="button" className="sq-mini sq-press" onClick={onMap}>Map</button>
              <button type="button" className="sq-mini sq-press" data-qa="pd-again" onClick={onAgain}>Run it back</button>
            </div>
          ) : (
            <button type="button" className="sq-textlink" data-qa="pd-more" onClick={() => setMore(true)}>More</button>
          )}
        </div>
        <button type="button" className="sq-gold sq-press sq-pd-next" data-qa="pd-next" onClick={() => onNext(view)}>
          {view.mission <= 0 || view.result === "win" || view.result === "done" ? "Next" : "Play"}
        </button>
      </section>
    );
  }

  const showSlot = sim.phase === "place";
  const showCard = sim.phase === "ask" && !!sim.card;
  const showSkip = sim.tutorial && sim.tower && sim.phase === "walk";
  const showSpeed = sim.phase !== "why" && sim.phase !== "upgrade" && sim.phase !== "ask";
  const sparkN = juice.flash === "right" ? juiceCount(pathJuice.sparks, calm) : 0;
  const offers = upgradeOffers(sim.hearts, sim.inkStep);

  return (
    <section
      className={`sq-pd ${calm ? "is-still" : ""} ${juice.shakeLeft > 0 && !calm ? "is-shake" : ""} ${juice.tiltLeft > 0 && !calm ? "is-tilt" : ""}`}
      data-qa="pd-field"
      data-phase={sim.phase}
      data-place-ms={calm ? pathJuice.reducePunchMs : pathJuice.placeMs}
      data-hit-ms={calm ? pathJuice.reducePunchMs : pathJuice.hitMs}
      data-walk-ms={walkMs(sim.walkMul, sim.tutorial)}
      data-beam={juice.beam ? "travel" : juice.flashAt ? "flash" : ""}
      data-slip={juice.slips.length ? (calm ? "fade" : "slide") : ""}
      data-ink={sim.ink}
      data-tower-step={sim.inkStep}
      onPointerDown={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("[data-qa=pd-slot]")) return;
        nudgeHint();
      }}
    >
      <div className="sq-pd-board" data-qa="pd-tower-step" data-step={sim.inkStep}>
        <canvas ref={canvasRef} data-qa="pd-canvas" />
      </div>
      <div className="sq-pd-dress" aria-hidden="true">
        <svg className="sq-pd-rock" viewBox="0 0 48 28">
          <ellipse cx="30" cy="16" rx="16" ry="9" fill="#E4C07A" stroke="#05070F" strokeWidth="3" />
          <ellipse cx="14" cy="18" rx="10" ry="7" fill="#C9A66B" stroke="#05070F" strokeWidth="3" />
        </svg>
        <svg className="sq-pd-tuft a" viewBox="0 0 36 28">
          <path d="M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18" fill="none" stroke="#FFF4DE" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg className="sq-pd-tuft b" viewBox="0 0 36 28">
          <path d="M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18" fill="none" stroke="#FFF4DE" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg className="sq-pd-tuft c" viewBox="0 0 36 28">
          <path d="M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18" fill="none" stroke="#E4C07A" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg className={`sq-pd-sign is-${sim.sign}`} data-qa="pd-sign" data-mood={sim.sign} viewBox="0 0 64 48">
          <rect x="30" y="18" width="6" height="26" rx="2" fill="#E4C07A" stroke="#05070F" strokeWidth="3" />
          <path d="M8 8h40l-6 14H14z" fill="#FFF4DE" stroke="#05070F" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </div>
      <canvas ref={fxRef} className="sq-pd-fx" data-qa="pd-fx" />
      {juice.waveLeft > 0 && sim.phase === "stamp" ? <p className="sq-pd-wave" data-qa="pd-wave-clear">Wave clear</p> : null}
      <h1 className="sq-sr">Side Quest</h1>
      <div className="sq-pd-hud" data-qa="pd-hud">
        <span data-qa="pd-hearts" className={juice.heartLeft > 0 ? "sq-pd-heart is-hit" : "sq-pd-heart"}>Hearts {sim.hearts}</span>
        <span data-qa="pd-wave">Wave {sim.wave}/3</span>
        <span data-qa="pd-score">{scoreLabel(sim.score)}</span>
      </div>
      <i className={`sq-pd-ink ${sim.inkPop > 0 ? "is-pop" : ""}`} data-qa="pd-ink" data-pop={sim.inkPop} aria-label={`Ink ${sim.ink}`}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1c2 3 5 4 5 8a5 5 0 1 1-10 0c0-4 3-5 5-8z" fill="#18B6A4" stroke="#05070F" strokeWidth="1.5" />
        </svg>
        <span>{sim.ink}</span>
      </i>
      {sim.chain >= 2 ? <i className="sq-pd-streak" data-qa="pd-streak">x{sim.chain}</i> : null}
      {floatText ? <p className={`sq-pd-cascade ${calm ? "is-fade" : ""}`} data-qa="pd-streak-float">{floatText}</p> : null}
      <button type="button" className="sq-pd-quit sq-press" data-qa="pd-quit" onClick={onQuit}>Quit</button>
      {label ? <p className="sq-pd-label" data-qa="pd-label">{label}</p> : null}
      {showSlot && sim.hint ? (
        <div className="sq-pd-hint" data-qa="pd-hint">
          <svg viewBox="0 0 64 72" aria-hidden="true">
            <path d="M34 6c3 8 2 14 0 20-2 8-6 12-8 22" fill="none" stroke="var(--sq-ink)" strokeWidth="3" strokeLinecap="round" />
            <path d="M22 46c6 2 12 1 16-2 2 6 1 12-4 16-8 4-16 1-18-6 2-2 6-1 8 0z" fill="var(--sq-cream)" stroke="var(--sq-ink)" strokeWidth="3" />
            <path d="M30 18l6 4-7 2" fill="none" stroke="var(--sq-ink)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span>Tap to place</span>
        </div>
      ) : null}
      {showSlot ? (
        <button type="button" className="sq-pd-slot" data-qa="pd-slot" aria-label="Place tower" onClick={place} />
      ) : null}
      {showSkip ? (
        <button type="button" className="sq-mini sq-press sq-pd-skip" data-qa="pd-skip" onClick={skip}>Skip</button>
      ) : null}
      {showSpeed ? (
        <button type="button" className="sq-pd-speed sq-press" data-qa="pd-walk-speed" aria-label={`Walk speed ${speedLabel(sim.walkMul)}`} onClick={onSpeed}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6v12l8-6-8-6zM13 6v12l8-6-8-6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <span>{speedLabel(sim.walkMul)}</span>
        </button>
      ) : sim.phase === "why" ? (
        <span className="sq-pd-speed is-held" data-qa="pd-walk-speed" aria-hidden="true">{speedLabel(sim.walkMul)}</span>
      ) : null}
      {guideOpen ? null : (
        <button
          type="button"
          className="sq-pd-pause sq-press"
          data-qa="pd-pause"
          aria-label="Pause and tower guide"
          aria-expanded={false}
          onClick={() => setGuideOpen(true)}
        >
          Pause
        </button>
      )}
      {guideOpen ? (
        <div className="sq-pd-guide" data-qa="pd-guide" role="dialog" aria-modal="true" aria-labelledby="sq-pd-guide-title">
          <div className="sq-pd-guide-card">
            <h2 id="sq-pd-guide-title">Pause</h2>
            <p className="sq-pd-guide-kicker">Tower Guide</p>
            <dl className="sq-pd-guide-stats">
              <div>
                <dt>Range</dt>
                <dd className="sq-num">{towerRangeLabel()}</dd>
              </div>
              <div>
                <dt>Damage</dt>
                <dd className="sq-num">{towerDamageLabel(sim.chainFloor)}</dd>
              </div>
              <div>
                <dt>Next wave</dt>
                <dd className="sq-num">{nextWavePreview(sim.tutorial, sim.wave, sim.phase)}</dd>
              </div>
              <div>
                <dt>Best</dt>
                <dd className="sq-num">{bestScore}</dd>
              </div>
            </dl>
            <p>A correct answer stops the lead doodle. A miss lets one through.</p>
            <button
              type="button"
              className="sq-gold sq-press"
              data-qa="pd-resume"
              autoFocus
              onClick={() => setGuideOpen(false)}
            >
              Resume
            </button>
            <button type="button" className="sq-mini sq-press" data-qa="pd-guide-quit" onClick={onQuit}>
              Quit
            </button>
          </div>
        </div>
      ) : null}
      {sim.phase === "why" ? (
        <div className="sq-pd-strip" data-qa="pd-why">
          <p>{sim.why}</p>
        </div>
      ) : null}
      {sim.phase === "why" ? (
        <button type="button" className="sq-gold sq-press sq-pd-continue" data-qa="pd-continue" onClick={onContinue}>Continue</button>
      ) : null}
      {sim.phase === "upgrade" ? (
        <div className="sq-pd-upgrade" data-qa="pd-upgrade">
          {offers.map((offer) => {
            const afford = sim.ink >= offer.cost;
            return (
              <button
                key={offer.id}
                type="button"
                className="sq-pd-offer sq-press"
                data-qa="pd-upgrade-card"
                data-id={offer.id}
                data-cost={offer.cost}
                disabled={!afford}
                aria-disabled={!afford}
                onClick={() => {
                  if (afford) onPick(offer.id);
                }}
              >
                <strong>{offer.title}</strong>
                <span>{offer.detail}</span>
                <em>{offer.cost} ink</em>
              </button>
            );
          })}
          <button type="button" className="sq-pd-offer sq-pd-bank sq-press" data-qa="pd-bank" onClick={onBank}>
            <strong>Bank</strong>
            <span>Keep this ink for the next wave.</span>
          </button>
        </div>
      ) : null}
      {showCard && sim.card ? (
        <div className="sq-pd-card-slot">
          <div className="sq-pd-card" data-qa="pd-card">
            {sparkN > 0 ? (
              <div className="sq-pd-sparks" data-qa="pd-sparks" data-count={sparkN} aria-hidden="true">
                {Array.from({ length: sparkN }, (_, i) => (
                  <i key={i} style={{ ["--i" as string]: String(i) }} />
                ))}
              </div>
            ) : null}
            <QuestionPanel version={sim.card.version} accent={accentHex("teal")} onAnswer={onAnswer} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
