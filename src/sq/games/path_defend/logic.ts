import type { PaceTotals } from "../../../game/kit/pace.ts";
import { botPace, paceScript, paceShare } from "../../../game/kit/pace.ts";

export function pathBeatSeconds(): number {
  const beat = paceScript("path_defend").find((step) => step.kind === "beat");
  return (beat?.beatMs ?? 8000) / 1000;
}

export function pathWhySeconds(): number {
  const burst = paceScript("path_defend").find((step) => step.kind === "burst");
  return (burst?.beatMs ?? 1800) / 1000;
}

/** S-Rank only when the run is perfect. A leak cannot earn it. */
export function pathMedal(result: "win" | "loss" | "quit" | "done", hearts: number, asked: number, correct: number): number {
  if (result === "quit" || result === "loss" || asked <= 0) return 0;
  const accuracy = asked > 0 ? correct / asked : 0;
  if (hearts >= 3 && accuracy >= 0.999 && asked > 0) return 4;
  if (hearts >= 3 && accuracy >= 0.8) return 3;
  if (hearts >= 2) return 2;
  if (result === "win" || result === "done") return 1;
  return 0;
}

export function seededPathPace(answerMs = 3000): PaceTotals & { share: number } {
  const pace = botPace("path_defend", answerMs);
  return { ...pace, share: paceShare(pace.qMs, pace.gameMs) };
}

/** Juice bible. Reduce motion keeps 30% of the particles and shortens punches. */
export const pathJuice = {
  placeMs: 280,
  hitMs: 140,
  hitParticles: 7,
  hitLifeMs: 380,
  correctMs: 200,
  sparks: 12,
  sparkLifeMs: 450,
  wrongMs: 160,
  wrongPx: 4,
  heartMs: 220,
  shakeMs: 120,
  shakePx: 3,
  shakeCap: 4,
  cardMs: 320,
  medalMs: 500,
  confetti: 14,
  coinParticles: 4,
  confettiLifeMs: 900,
  floatMs: 600,
  reducePunchMs: 80,
  particleCap: 20,
  slotMs: 900,
  beamMs: 200,
  beamReduceMs: 80,
  waveMs: 450,
  waveParticles: 10,
  leakSlipMs: 360,
  leakReduceMs: 160,
  crackMs: 240,
  spendMs: 220,
  inkGrowMs: 280,
} as const;

export function juiceCount(count: number, reduce: boolean): number {
  if (!reduce) return count;
  return Math.max(0, Math.round(count * 0.3));
}

export function capBits(alive: number, want: number, cap = pathJuice.particleCap): number {
  return Math.max(0, Math.min(want, cap - alive));
}

export function shakePx(px: number): number {
  return Math.max(0, Math.min(pathJuice.shakeCap, px));
}

export const WALK_KEY = "sq.v1.ui.walkMul";

export function parseWalkMul(raw: string | null | undefined): 1 | 1.5 | 2.3 {
  if (raw === "1.5") return 1.5;
  if (raw === "2.3") return 2.3;
  return 1;
}

export function readWalkMul(): 1 | 1.5 | 2.3 {
  try {
    return parseWalkMul(localStorage.getItem(WALK_KEY));
  } catch {
    return 1;
  }
}

export function writeWalkMul(mul: number): 1 | 1.5 | 2.3 {
  const next = mul === 1.5 || mul === 2.3 ? mul : 1;
  localStorage.setItem(WALK_KEY, String(next));
  return next;
}

export function cycleWalkMul(mul: number): 1 | 1.5 | 2.3 {
  if (mul === 1) return 1.5;
  if (mul === 1.5) return 2.3;
  return 1;
}

/** Walk length in ms. Tutorial stays 2400 at every speed. 1x is the 8000ms pace beat. */
export function walkMs(mul: number, tutorial = false): number {
  if (tutorial) return 2400;
  const m = mul === 1.5 ? 1.5 : mul === 2.3 ? 2.3 : 1;
  return Math.round((pathBeatSeconds() * 1000) / m);
}

export function speedLabel(mul: number): string {
  if (mul === 1.5) return "1.5x";
  if (mul === 2.3) return "2.3x";
  return "1x";
}

export type UpgradeId = "heart" | "streak" | "double" | "double2" | "ink" | "stamp";

/** Two purchases past the live tower. Step 0 is the ungrown tower. */
export const INK_STEP_MAX = 2;

export const inkCost: Record<UpgradeId, number> = {
  ink: 5,
  stamp: 4,
  heart: 8,
  streak: 8,
  double: 7,
  double2: 9,
};

/** A correct answer pays ink. A first try pays slightly more. A miss or leak pays 0. */
export function inkFromAnswer(correct: boolean, firstTry: boolean): number {
  if (!correct) return 0;
  return firstTry ? 5 : 4;
}

export interface SpendCard {
  id: UpgradeId;
  title: string;
  detail: string;
  cost: number;
}

export function upgradeOffers(hearts: number, step = 0): SpendCard[] {
  const ink = { id: "ink" as const, title: "Next ink step", detail: "Thicken the tower ink.", cost: inkCost.ink };
  const stamp = { id: "stamp" as const, title: "Support stamp", detail: "One wave. Correct answers pop the doodle.", cost: inkCost.stamp };
  const streak = { id: "streak" as const, title: "Streak starts at x2", detail: "Your chain starts at x2.", cost: inkCost.streak };
  const double = { id: "double" as const, title: "Next first-try pays double", detail: "The next correct answer scores double.", cost: inkCost.double };
  const heart = { id: "heart" as const, title: "Extra heart", detail: "Gain one heart. Three is the cap.", cost: inkCost.heart };
  const cards: SpendCard[] = [];
  if (step < INK_STEP_MAX) cards.push(ink);
  if (hearts < 3) cards.push(heart);
  else cards.push(streak);
  if (cards.length < 3) cards.push(stamp);
  if (cards.length < 3) cards.push(double);
  return cards.slice(0, 3);
}

export function grantUpgrade(
  id: UpgradeId,
  hearts: number,
  floor: number,
  doubleLeft: number,
  ink?: number,
  step = 0,
  support = 0,
): { hearts: number; floor: number; doubleLeft: number; ink: number; step: number; support: number; ok: boolean } {
  const priced = typeof ink === "number";
  const purse = priced ? ink : 0;
  const cost = priced ? inkCost[id] : 0;
  const held = { hearts, floor, doubleLeft, ink: purse, step, support, ok: false };
  if (priced && purse < cost) return held;
  const nextInk = Math.max(0, purse - cost);
  if (id === "heart") {
    if (hearts >= 3) return held;
    return { hearts: hearts + 1, floor, doubleLeft, ink: nextInk, step, support, ok: true };
  }
  if (id === "streak") return { hearts, floor: 2, doubleLeft, ink: nextInk, step, support, ok: true };
  if (id === "double2") return { hearts, floor, doubleLeft: doubleLeft + 2, ink: nextInk, step, support, ok: true };
  if (id === "double") return { hearts, floor, doubleLeft: doubleLeft + 1, ink: nextInk, step, support, ok: true };
  if (id === "ink") {
    if (step >= INK_STEP_MAX) return held;
    return { hearts, floor, doubleLeft, ink: nextInk, step: step + 1, support, ok: true };
  }
  if (id === "stamp") return { hearts, floor, doubleLeft, ink: nextInk, step, support: 1, ok: true };
  return held;
}

export function nextChain(chain: number, floor: number, correct: boolean): number {
  if (!correct) return 0;
  return Math.max(floor, chain + 1);
}

export function popScore(chain: number, doubleLeft: number): { gain: number; doubleLeft: number } {
  let gain = 100 * Math.max(1, chain);
  if (doubleLeft > 0) return { gain: gain * 2, doubleLeft: doubleLeft - 1 };
  return { gain, doubleLeft };
}

export function streakFloat(chain: number): string {
  if (chain >= 3) return `CASCADE x${chain}`;
  if (chain >= 2) return `x${chain}`;
  return "";
}

export function scoreLabel(score: number): string {
  return `Score ${score}`;
}

/** Hearts stay put on the tutorial's first teach miss. Later misses spend one. */
export function heartsAfterMiss(hearts: number, tutorial: boolean, asked: number): number {
  if (tutorial && asked <= 1) return hearts;
  return Math.max(0, hearts - 1);
}

export function runContinues(tutorial: boolean, wave: number, hearts: number): boolean {
  return hearts > 0 && !tutorial && wave < 3;
}

export function overlayOrder(kind: "miss" | "correct", continues: boolean): string[] {
  if (kind === "miss") return continues ? ["slip", "why", "stamp", "upgrade", "walk"] : ["slip", "why", "results"];
  return continues ? ["hit", "stamp", "upgrade", "walk"] : ["hit", "stamp", "results"];
}

export const PATH_RUN_KEY = "sq.v1.ui.pathRun";
export const PATH_BEST_KEY = "sq.v1.ui.pathBest";
export const PATH_RUN_VERSION = 1;

export type PathSavePhase = "place" | "pop" | "walk" | "upgrade" | "gap";

export interface PathRunSave {
  version: 1;
  mission: number;
  tutorial: boolean;
  phase: PathSavePhase;
  hearts: number;
  score: number;
  wave: number;
  wavesCleared: number;
  enemies: { id: number; t: number }[];
  tower: boolean;
  walkLeft: number;
  chain: number;
  chainFloor: number;
  doubleLeft: number;
  ink: number;
  inkStep: number;
  supportLeft: number;
  walkMul: 1 | 1.5 | 2.3;
  asked: number;
  correct: number;
  leaks: number;
  qMs: number;
  gameMs: number;
  bursts: number;
  beats: number;
}

const LIVE_PHASES = new Set(["place", "pop", "walk", "ask", "slip", "hit", "why", "stamp", "upgrade", "gap"]);

function asFinite(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asCount(value: unknown, fallback = 0): number {
  return Math.max(0, Math.floor(asFinite(value, fallback)));
}

/** Mid-question and juice phases resume on the walk so a phone session does not lose the wave. */
export function resumePhase(phase: string, tutorial: boolean, tower: boolean): PathSavePhase {
  if (phase === "upgrade" || phase === "gap" || phase === "pop" || phase === "place") return phase;
  if (phase === "walk") return "walk";
  if (!tower) return tutorial ? "place" : "walk";
  return "walk";
}

export function resumeWalkLeft(phase: string, walkLeft: number): number {
  if (phase === "ask" || phase === "why" || phase === "slip" || phase === "hit" || phase === "stamp") return 1.2;
  return Math.max(0.2, asFinite(walkLeft, 1.2));
}

export function parsePathRun(raw: string | null | undefined): PathRunSave | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PathRunSave> | null;
    if (!parsed || parsed.version !== PATH_RUN_VERSION) return null;
    const mission = asCount(parsed.mission, -1);
    if (mission < 0) return null;
    const tutorial = parsed.tutorial === true || mission <= 0;
    const tower = parsed.tower === true;
    const phaseRaw = typeof parsed.phase === "string" && LIVE_PHASES.has(parsed.phase) ? parsed.phase : "walk";
    const enemies = Array.isArray(parsed.enemies)
      ? parsed.enemies
          .map((enemy) => ({ id: asCount(enemy?.id, 0), t: Math.max(0, Math.min(1.2, asFinite(enemy?.t, 0))) }))
          .filter((enemy) => enemy.id > 0)
          .slice(0, 6)
      : [];
    const walkMul = parsed.walkMul === 1.5 || parsed.walkMul === 2.3 ? parsed.walkMul : 1;
    return {
      version: 1,
      mission,
      tutorial,
      phase: resumePhase(phaseRaw, tutorial, tower),
      hearts: Math.min(3, Math.max(0, asCount(parsed.hearts, 3))),
      score: asCount(parsed.score),
      wave: Math.min(3, Math.max(1, asCount(parsed.wave, 1))),
      wavesCleared: Math.min(3, asCount(parsed.wavesCleared)),
      enemies,
      tower,
      walkLeft: resumeWalkLeft(phaseRaw, asFinite(parsed.walkLeft, 1.2)),
      chain: asCount(parsed.chain),
      chainFloor: Math.max(1, asCount(parsed.chainFloor, 1)),
      doubleLeft: asCount(parsed.doubleLeft),
      ink: asCount(parsed.ink),
      inkStep: Math.min(INK_STEP_MAX, asCount(parsed.inkStep)),
      supportLeft: asCount(parsed.supportLeft),
      walkMul,
      asked: asCount(parsed.asked),
      correct: asCount(parsed.correct),
      leaks: asCount(parsed.leaks),
      qMs: asCount(parsed.qMs),
      gameMs: asCount(parsed.gameMs),
      bursts: asCount(parsed.bursts),
      beats: asCount(parsed.beats),
    };
  } catch {
    return null;
  }
}

export function readPathRun(): PathRunSave | null {
  try {
    return parsePathRun(localStorage.getItem(PATH_RUN_KEY));
  } catch {
    return null;
  }
}

let bootPathRun: PathRunSave | null | undefined;

/** First read wins so a Strict Mode remount does not treat this session's autosave as a resume. */
export function readBootPathRun(): PathRunSave | null {
  if (bootPathRun === undefined) bootPathRun = readPathRun();
  return bootPathRun;
}

export function forgetBootPathRun(): void {
  bootPathRun = undefined;
}

export function writePathRun(save: PathRunSave): void {
  try {
    localStorage.setItem(PATH_RUN_KEY, JSON.stringify(save));
  } catch {
    /* storage unavailable */
  }
}

export function clearPathRun(): void {
  try {
    localStorage.removeItem(PATH_RUN_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function readBestScore(): number {
  try {
    return asCount(localStorage.getItem(PATH_BEST_KEY));
  } catch {
    return 0;
  }
}

export function writeBestScore(score: number): number {
  const next = Math.max(readBestScore(), asCount(score));
  try {
    localStorage.setItem(PATH_BEST_KEY, String(next));
  } catch {
    /* storage unavailable */
  }
  return next;
}

export function towerRangeLabel(): string {
  return "Full path";
}

export function towerDamageLabel(chainFloor: number): string {
  const streak = Math.max(1, Math.floor(chainFloor) || 1);
  return `1 doodle · ${100 * streak} x streak`;
}

export function nextWavePreview(tutorial: boolean, wave: number, phase: string): string {
  if (tutorial) return "Tutorial";
  const current = Math.min(3, Math.max(1, Math.floor(wave) || 1));
  if (phase === "upgrade" || phase === "stamp") {
    if (current >= 3) return "Last wave cleared";
    return `Wave ${current + 1} of 3 · 3 doodles`;
  }
  return `Wave ${current} of 3 · 3 doodles`;
}
