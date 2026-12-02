import type { HeroId, PerkId } from "../game/perks.ts";
import { baseLives, perkPower } from "../game/perks.ts";
import { mulberry32, type Rng } from "../engine/serve.ts";

export type EnemyKind = "fast" | "tank" | "swarm" | "boss";
export type TowerKind = "blaster" | "mortar" | "frost";

export interface Pt {
  x: number;
  y: number;
}

export const PATH: Pt[] = [
  { x: 180, y: 18 },
  { x: 180, y: 96 },
  { x: 64, y: 148 },
  { x: 64, y: 236 },
  { x: 296, y: 292 },
  { x: 296, y: 372 },
  { x: 180, y: 424 },
  { x: 180, y: 468 },
];

export const PADS: Pt[] = [
  { x: 236, y: 78 },
  { x: 118, y: 148 },
  { x: 118, y: 214 },
  { x: 236, y: 268 },
  { x: 236, y: 348 },
  { x: 124, y: 400 },
  { x: 236, y: 448 },
];

interface Seg {
  len: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

const SEGS: Seg[] = [];
let PATH_LEN = 0;
for (let i = 0; i < PATH.length - 1; i++) {
  const a = PATH[i]!;
  const b = PATH[i + 1]!;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  SEGS.push({ len, ax: a.x, ay: a.y, bx: b.x, by: b.y });
  PATH_LEN += len;
}

export function pointOnPath(t: number): Pt {
  const dist = Math.max(0, Math.min(1, t)) * PATH_LEN;
  let left = dist;
  for (const s of SEGS) {
    if (left <= s.len) {
      const u = s.len === 0 ? 0 : left / s.len;
      return { x: s.ax + (s.bx - s.ax) * u, y: s.ay + (s.by - s.ay) * u };
    }
    left -= s.len;
  }
  const last = PATH[PATH.length - 1]!;
  return { x: last.x, y: last.y };
}

const STAT: Record<EnemyKind, { hp: number; speed: number; leak: number; score: number }> = {
  swarm: { hp: 16, speed: 0.078, leak: 1, score: 8 },
  fast: { hp: 26, speed: 0.112, leak: 1, score: 12 },
  tank: { hp: 78, speed: 0.04, leak: 1, score: 28 },
  boss: { hp: 340, speed: 0.026, leak: 5, score: 180 },
};

export const TOWER_COST: Record<TowerKind, [number, number, number]> = {
  blaster: [15, 12, 18],
  mortar: [26, 20, 26],
  frost: [18, 14, 20],
};

export interface Enemy {
  id: number;
  kind: EnemyKind;
  name: string;
  hp: number;
  maxHp: number;
  pathT: number;
  slow: number;
  leak: number;
  score: number;
}

export interface Tower {
  pad: number;
  kind: TowerKind;
  level: number;
  cooldown: number;
  spent: number;
}

interface Spawn {
  at: number;
  kind: EnemyKind;
  name: string;
}

export interface HLState {
  lives: number;
  maxLives: number;
  scrap: number;
  score: number;
  wave: number;
  phase: "build" | "wave" | "won" | "lost";
  questionsLeft: number;
  combo: number;
  bestCombo: number;
  correct: number;
  answered: number;
  towers: Tower[];
  enemies: Enemy[];
  spawns: Spawn[];
  timeInWave: number;
  overdrive: number;
  overdrives: number;
  leaks: number;
  shield: number;
  wind: number;
  windLives: number;
  bossShown: boolean;
  seenNames: string[];
  banner: string;
  nextId: number;
  scorePerWave: number[];
  dmgMult: number;
  scrapMult: number;
  names: string[];
  bossName: string;
  bossLine: string;
  pips: number;
  pulse: number;
  jamUntil: number;
  jamPad: number;
  boostUntil: Record<number, number>;
  offlineUntil: Record<number, number>;
  empPads: number[];
  empUntil: number;
  upgrades: number;
  chain: number;
  barricade: number;
  novaFreeze: number;
  sage: number;
}

export interface HLOpts {
  hero: HeroId;
  main: PerkId;
  backup: PerkId;
  names?: string[];
  bossName?: string;
  bossLine?: string;
}

function clone<T>(v: T): T {
  return structuredClone(v);
}

export function createHold(seed: number, opts: HLOpts): HLState {
  const rng = mulberry32(seed || 1);
  void rng();
  const shieldP = perkPower("hint_shield", opts.main, opts.backup);
  const windP = perkPower("second_wind", opts.main, opts.backup);
  return {
    lives: baseLives(opts.hero),
    maxLives: baseLives(opts.hero),
    scrap: 36,
    score: 0,
    wave: 0,
    phase: "build",
    questionsLeft: 3,
    combo: 0,
    bestCombo: 0,
    correct: 0,
    answered: 0,
    towers: [],
    enemies: [],
    spawns: [],
    timeInWave: 0,
    overdrive: 0,
    overdrives: 0,
    leaks: 0,
    shield: shieldP >= 1 ? 2 : shieldP >= 0.5 ? 1 : 0,
    wind: windP > 0 ? 1 : 0,
    windLives: windP >= 1 ? 5 : windP > 0 ? 3 : 0,
    bossShown: false,
    seenNames: [],
    banner: "",
    nextId: 1,
    scorePerWave: [],
    dmgMult: 1 + 0.25 * perkPower("damage_boost", opts.main, opts.backup),
    scrapMult: 1 + 0.2 * perkPower("extra_points", opts.main, opts.backup),
    names: opts.names ?? ["Rust Gremlin", "Sludge Slime", "Knock Imp", "Carbon Crawler"],
    bossName: opts.bossName ?? "Crankjaw",
    bossLine: opts.bossLine ?? "Show me where the fire goes.",
    pips: 0,
    pulse: 0,
    jamUntil: 0,
    jamPad: -1,
    boostUntil: {},
    offlineUntil: {},
    empPads: [],
    empUntil: 0,
    upgrades: 0,
    chain: 0,
    barricade: 0,
    novaFreeze: 0,
    sage: 0,
  };
}

export function answerHold(state: HLState, correct: boolean, duringWave: boolean): HLState {
  const s = clone(state);
  s.answered += 1;
  if (correct) {
    s.correct += 1;
    s.combo += 1;
    if (s.combo > s.bestCombo) s.bestCombo = s.combo;
    const scrap = duringWave ? 3 : 12;
    s.scrap += scrap;
    s.score += scrap;
    if (duringWave) {
      if (s.pips >= 3) s.pulse = 2;
      else s.pips = Math.min(3, s.pips + 1);
    }
  } else {
    s.combo = 0;
    if (duringWave && s.towers.length) {
      const lead = s.enemies.reduce((best, e) => (e.pathT > (best?.pathT ?? -1) ? e : best), s.enemies[0]);
      let pad = s.towers[0]!.pad;
      if (lead) {
        const p = pointOnPath(lead.pathT);
        let bestD = Infinity;
        for (const t of s.towers) {
          const o = PADS[t.pad] ?? PADS[0]!;
          const d = Math.hypot(o.x - p.x, o.y - p.y);
          if (d < bestD) {
            bestD = d;
            pad = t.pad;
          }
        }
      }
      s.jamPad = pad;
      s.jamUntil = s.timeInWave + 2.5;
    }
  }
  if (!duringWave) s.questionsLeft = Math.max(0, s.questionsLeft - 1);
  return s;
}

export function towerPrice(kind: TowerKind, level: number): number {
  return TOWER_COST[kind][level - 1] ?? 99;
}

export function placeTower(state: HLState, pad: number, kind: TowerKind): HLState {
  const s = clone(state);
  if (s.phase !== "build" && s.phase !== "wave") return s;
  if (s.towers.some((t) => t.pad === pad)) return s;
  const cost = towerPrice(kind, 1);
  if (s.scrap < cost) return s;
  s.scrap -= cost;
  s.towers.push({ pad, kind, level: 1, cooldown: 0.2, spent: cost });
  return s;
}

export function upgradeTower(state: HLState, pad: number): HLState {
  const s = clone(state);
  if (s.phase !== "build" && s.phase !== "wave") return s;
  const t = s.towers.find((tw) => tw.pad === pad);
  if (!t || t.level >= 3) return s;
  const cost = towerPrice(t.kind, t.level + 1);
  if (s.scrap < cost) return s;
  s.scrap -= cost;
  t.level += 1;
  t.spent += cost;
  s.upgrades += 1;
  return s;
}

export function sellTower(state: HLState, pad: number): HLState {
  const s = clone(state);
  if (s.phase !== "build" && s.phase !== "wave") return s;
  const idx = s.towers.findIndex((t) => t.pad === pad);
  if (idx < 0) return s;
  const t = s.towers[idx]!;
  s.scrap += Math.round(t.spent * 0.6);
  s.towers.splice(idx, 1);
  return s;
}

function nameFor(kind: EnemyKind, names: string[], n: number): string {
  if (kind === "boss") return "";
  if (kind === "fast") return names[0] ?? "Swift";
  if (kind === "tank") return names[1] ?? "Tank";
  return names[n % Math.max(1, names.length)] ?? "Swarm";
}

function planSpawns(wave: number, names: string[]): { kind: EnemyKind; every: number; count: number }[] {
  if (wave === 1) return [{ kind: "swarm", every: 1.7, count: 6 }];
  if (wave === 2) return [{ kind: "swarm", every: 1.35, count: 8 }];
  if (wave === 3) return [{ kind: "fast", every: 1.55, count: 6 }];
  if (wave === 4) return [
    { kind: "fast", every: 1.5, count: 5 },
    { kind: "tank", every: 3.2, count: 2 },
  ];
  if (wave === 5) return [
    { kind: "swarm", every: 0.85, count: 8 },
    { kind: "tank", every: 3.4, count: 2 },
  ];
  if (wave === 6) return [
    { kind: "tank", every: 2.3, count: 3 },
    { kind: "fast", every: 1.3, count: 5 },
  ];
  if (wave === 7) return [
    { kind: "tank", every: 2, count: 4 },
    { kind: "fast", every: 1.15, count: 5 },
  ];
  return [
    { kind: "boss", every: 0.4, count: 1 },
    { kind: "swarm", every: 1.6, count: 5 },
  ];
}

export function beginWave(state: HLState): HLState {
  const s = clone(state);
  if (s.phase === "won" || s.phase === "lost") return s;
  s.wave += 1;
  s.phase = "wave";
  s.timeInWave = 0;
  s.enemies = [];
  s.bossShown = false;
  s.banner = "";
  const groups = planSpawns(s.wave, s.names);
  const spawns: Spawn[] = [];
  let cursor = 0.4;
  let swarmI = 2;
  for (const g of groups) {
    let at = cursor;
    for (let i = 0; i < g.count; i++) {
      const name = g.kind === "boss" ? s.bossName : nameFor(g.kind, s.names, swarmI);
      if (g.kind === "swarm") swarmI += 1;
      spawns.push({ at, kind: g.kind, name });
      at += g.every;
    }
    cursor += 0.35;
  }
  spawns.sort((a, b) => a.at - b.at);
  s.spawns = spawns;
  return s;
}

function towerSpec(t: Tower): { range: number; interval: number; dmg: number; splash: number; frost: boolean } {
  if (t.kind === "blaster") {
    return { range: 112 + t.level * 6, interval: 0.46 - t.level * 0.06, dmg: 8 + t.level * 5, splash: 0, frost: false };
  }
  if (t.kind === "mortar") {
    return { range: 168, interval: 1.3 - t.level * 0.1, dmg: 14 + t.level * 8, splash: 46 + t.level * 6, frost: false };
  }
  return { range: 104 + t.level * 4, interval: 0.72, dmg: 4 + t.level * 2, splash: 0, frost: true };
}

function killScrap(kind: EnemyKind): number {
  if (kind === "fast") return 2;
  if (kind === "tank") return 5;
  if (kind === "swarm") return 1;
  return 0;
}

function hurt(s: HLState, e: Enemy, dmg: number) {
  e.hp -= dmg;
  if (e.hp <= 0 && e.hp + dmg > 0) {
    const scrap = killScrap(e.kind);
    s.scrap += scrap;
    s.score += e.score;
  }
}

/** Frost holds a target at 60% speed. Blaster likes tanks and slowed targets. Mortar likes swarms and bounces off tanks. */
export function slowFactor(): number {
  return 0.6;
}

export function counterMult(kind: TowerKind, enemy: EnemyKind, slowed: boolean): number {
  let mult = 1;
  if (kind === "blaster" && enemy === "tank") mult *= 1.5;
  if (kind === "blaster" && slowed) mult *= 1.5;
  if (kind === "mortar" && enemy === "swarm") mult *= 1.5;
  if (kind === "mortar" && enemy === "tank") mult *= 0.5;
  return mult;
}

export function tick(state: HLState, dt: number): HLState {
  const s = clone(state);
  if (s.phase !== "wave") return s;
  const step = Math.max(0, Math.min(0.1, dt));
  s.timeInWave += step;
  if (s.overdrive > 0) s.overdrive = Math.max(0, s.overdrive - step);
  const still: Spawn[] = [];
  for (const sp of s.spawns) {
    if (sp.at <= s.timeInWave) {
      const st = STAT[sp.kind];
      const e: Enemy = {
        id: s.nextId++,
        kind: sp.kind,
        name: sp.name,
        hp: st.hp,
        maxHp: st.hp,
        pathT: 0,
        slow: 0,
        leak: st.leak,
        score: st.score,
      };
      s.enemies.push(e);
      if (!s.seenNames.includes(sp.name)) {
        s.seenNames.push(sp.name);
        s.banner = sp.name;
      }
      if (sp.kind === "boss") s.bossShown = true;
    } else still.push(sp);
  }
  s.spawns = still;
  if (s.novaFreeze > 0) s.novaFreeze = Math.max(0, s.novaFreeze - step);
  if (s.barricade > 0) s.barricade = Math.max(0, s.barricade - step);
  if (s.chain > 0) s.chain = Math.max(0, s.chain - step);
  if (s.sage > 0) s.sage = Math.max(0, s.sage - step);
  const frozen = s.novaFreeze > 0;
  const blocked = s.barricade > 0;

  for (const t of s.towers) {
    t.cooldown -= step;
    if (t.cooldown > 0) continue;
    if (s.jamPad === t.pad && s.timeInWave < s.jamUntil) continue;
    if ((s.offlineUntil[t.pad] ?? 0) > s.timeInWave) continue;
    const spec = towerSpec(t);
    const origin = PADS[t.pad] ?? PADS[0]!;
    let best: Enemy | null = null;
    let bestT = -1;
    let bestD = Infinity;
    for (const e of s.enemies) {
      if (e.hp <= 0) continue;
      const p = pointOnPath(e.pathT);
      const d = Math.hypot(p.x - origin.x, p.y - origin.y);
      if (d <= spec.range && e.pathT > bestT) {
        best = e;
        bestT = e.pathT;
        bestD = d;
      }
    }
    if (!best) continue;
    const boosted = (s.boostUntil[t.pad] ?? 0) > s.timeInWave ? 3 : 1;
    const pulsed = s.pulse > 0 ? 1.5 : 1;
    const sage = s.sage > 0 ? 1.25 : 1;
    const base = s.dmgMult * boosted * pulsed * (s.overdrive > 0 ? 2 : 1) * sage;
    if (spec.splash > 0) {
      const center = pointOnPath(best.pathT);
      for (const e of s.enemies) {
        if (e.hp <= 0) continue;
        const p = pointOnPath(e.pathT);
        if (Math.hypot(p.x - center.x, p.y - center.y) <= spec.splash) {
          hurt(s, e, Math.round(spec.dmg * base * counterMult(t.kind, e.kind, e.slow > 0)));
        }
      }
    } else {
      const dmg = Math.round(spec.dmg * base * counterMult(t.kind, best.kind, best.slow > 0));
      hurt(s, best, dmg);
      if (spec.frost) best.slow = Math.max(best.slow, 1.4);
      if (s.chain > 0 && t.kind === "blaster") {
        const next = s.enemies.find((e) => e.hp > 0 && e.id !== best.id);
        if (next) hurt(s, next, Math.round(spec.dmg * base * counterMult(t.kind, next.kind, next.slow > 0)));
      }
    }
    void bestD;
    t.cooldown = spec.interval;
  }

  const alive: Enemy[] = [];
  for (const e of s.enemies) {
    if (e.hp <= 0) continue;
    const slow = frozen || blocked ? 0 : e.slow > 0 ? slowFactor() : 1;
    e.slow = Math.max(0, e.slow - step);
    if (blocked && e.hp > 0) hurt(s, e, 20 * step);
    e.pathT += STAT[e.kind].speed * slow * step;
    if (e.pathT >= 1) {
      let cost = e.leak;
      if (s.shield > 0 && cost > 0) {
        s.shield -= 1;
        cost = 0;
      }
      s.leaks += e.leak;
      s.lives -= cost;
      if (s.lives <= 0 && s.wind > 0) {
        s.lives += s.windLives;
        s.wind = 0;
      }
      if (s.lives <= 0) {
        s.lives = 0;
        s.phase = "lost";
        s.scorePerWave.push(s.score);
        return s;
      }
      continue;
    }
    alive.push(e);
  }
  s.enemies = alive;
  if (s.phase === "wave" && s.spawns.length === 0 && s.enemies.length === 0) {
    s.scorePerWave.push(s.score);
    s.scrap += 20 + 5 * s.wave;
    s.pulse = Math.max(0, s.pulse - 0.05);
    if (s.wave >= 8) s.phase = "won";
    else {
      s.phase = "build";
      s.questionsLeft = 3;
    }
  }
  if (s.pulse > 0) s.pulse = Math.max(0, s.pulse - step);
  return s;
}

const SCRIPT: { wave: number; pad: number; kind: TowerKind; upgrade?: boolean }[] = [
  { wave: 1, pad: 0, kind: "blaster" },
  { wave: 1, pad: 3, kind: "blaster" },
  { wave: 2, pad: 1, kind: "frost" },
  { wave: 3, pad: 0, kind: "blaster", upgrade: true },
  { wave: 4, pad: 4, kind: "mortar" },
  { wave: 5, pad: 3, kind: "blaster", upgrade: true },
  { wave: 5, pad: 4, kind: "mortar", upgrade: true },
  { wave: 6, pad: 1, kind: "frost", upgrade: true },
  { wave: 7, pad: 5, kind: "blaster" },
  { wave: 8, pad: 4, kind: "mortar", upgrade: true },
];

function autoBuild(state: HLState): HLState {
  let s = state;
  const upcoming = s.wave + 1;
  for (const step of SCRIPT) {
    if (step.wave !== upcoming) continue;
    s = step.upgrade ? upgradeTower(s, step.pad) : placeTower(s, step.pad, step.kind);
  }
  return s;
}

/** Seeded 8-wave run. Same seed always returns the same lives and score. */
export function runScripted(seed: number): { lives: number; score: number } {
  let s = createHold(seed, { hero: "brick", main: "damage_boost", backup: "extra_points" });
  for (let w = 0; w < 8 && s.phase !== "lost" && s.phase !== "won"; w++) {
    s = answerHold(s, true, false);
    s = answerHold(s, true, false);
    s = answerHold(s, seed % 5 !== 0, false);
    s = autoBuild(s);
    s = beginWave(s);
    let guard = 0;
    let nextShot = 4;
    while (s.phase === "wave" && guard < 8000) {
      const before = s.timeInWave;
      s = tick(s, 0.05);
      guard += 1;
      if (s.phase === "wave" && before < nextShot && s.timeInWave >= nextShot) {
        s = answerHold(s, true, true);
        nextShot += 4;
      }
    }
  }
  return { lives: s.lives, score: s.score };
}

export function towerRange(kind: TowerKind, level: number): number {
  return towerSpec({ pad: 0, kind, level, cooldown: 0, spent: 0 }).range;
}

export function holdRewards(score: number, won: boolean): { xp: number; coins: number } {
  const base = Math.max(0, Math.round(score / 20));
  return { xp: won ? Math.round(base * 1.25) : base, coins: Math.max(0, Math.round(score / 30)) };
}

export function incomingLine(wave: number): string {
  const groups = planSpawns(Math.min(8, Math.max(1, wave)), []);
  return groups
    .filter((g) => g.kind !== "boss")
    .map((g) => `${g.count} ${g.kind}`)
    .join(" · ");
}

/** Pixel box for a 3-bubble radial so the row stays inside the board. */
export function clampRadial(
  boardW: number,
  boardH: number,
  padX: number,
  padY: number,
  spaceW = 360,
  spaceH = 480,
): { left: number; top: number; right: number; bottom: number } {
  const bubble = 64;
  const row = bubble * 3 + 6 * 2;
  const margin = 4;
  const x = (padX / spaceW) * boardW;
  const y = (padY / spaceH) * boardH;
  let left = x - bubble / 2;
  if (left + row > boardW - margin) left = boardW - margin - row;
  if (left < margin) left = margin;
  let top = y - bubble / 2;
  if (top + bubble > boardH - margin) top = boardH - margin - bubble;
  if (top < margin) top = margin;
  return { left, top, right: left + row, bottom: top + bubble };
}

export function affordableBuilds(scrap: number): { kind: TowerKind; cost: number; on: boolean }[] {
  return (["blaster", "mortar", "frost"] as TowerKind[]).map((kind) => {
    const cost = towerPrice(kind, 1);
    return { kind, cost, on: scrap >= cost };
  });
}

export function spendPip(state: HLState, pad: number): HLState {
  const s = clone(state);
  if (s.pips <= 0) return s;
  if (!s.towers.some((t) => t.pad === pad)) return s;
  s.pips -= 1;
  s.overdrives += 1;
  s.boostUntil = { ...s.boostUntil, [pad]: s.timeInWave + 5 };
  return s;
}

export function armEmp(state: HLState): HLState {
  const s = clone(state);
  s.empPads = s.towers.slice(0, 2).map((t) => t.pad);
  s.empUntil = s.timeInWave + 5;
  return s;
}

export function resolveEmp(state: HLState, saved: boolean): HLState {
  const s = clone(state);
  if (!saved) {
    const next = { ...s.offlineUntil };
    for (const pad of s.empPads) next[pad] = s.timeInWave + 4;
    s.offlineUntil = next;
  }
  s.empPads = [];
  return s;
}

export function sendEarlyScrap(secondsLeft: number): number {
  return Math.max(0, Math.floor(secondsLeft));
}

/** Income if every answer is right, every listed kill pays, and nothing is spent, through wave 2. */
export function incomeCeilingWave2(): number {
  const build = 2 * 3 * 12;
  const waveQ = 2 * 2 * 3;
  const kills = 6 * 1 + 8 * 1;
  const clear = 20 + 5 * 1 + (20 + 5 * 2);
  return 36 + build + waveQ + kills + clear;
}

function buyForBot(state: HLState, want: number): HLState {
  let s = state;
  const order: TowerKind[] = ["blaster", "frost", "mortar", "blaster", "blaster", "frost", "mortar"];
  while (s.towers.length < want) {
    const pad = PADS.findIndex((_, i) => !s.towers.some((t) => t.pad === i));
    if (pad < 0) break;
    const kind = order[s.towers.length] ?? "blaster";
    const next = placeTower(s, pad, kind);
    if (next.scrap === s.scrap && next.towers.length === s.towers.length) break;
    s = next;
  }
  let guard = 0;
  while (s.scrap > 90 && s.upgrades < 4 && guard < 6) {
    const pad = s.towers.find((t) => t.level < 3)?.pad;
    if (pad === undefined) break;
    const next = upgradeTower(s, pad);
    if (next.scrap === s.scrap) break;
    s = next;
    guard += 1;
  }
  return s;
}

/** 80% answers, spends during build. Used to prove the scrap curve. */
export function economyBot(seed: number): { scrapWave2: number; towersWave3: number; scrapWave3: number; padsWave7: number; upgradesWave7: number; lives: number } {
  const rng = mulberry32(seed || 1);
  let s = createHold(seed || 1, { hero: "brick", main: "damage_boost", backup: "extra_points" });
  let scrapWave2 = s.scrap;
  let towersWave3 = 0;
  let scrapWave3 = 0;
  for (let w = 0; w < 8 && s.phase !== "lost" && s.phase !== "won"; w++) {
    const target = w < 2 ? 2 + w : Math.min(7, 3 + w);
    for (let q = 0; q < 3; q++) s = answerHold(s, rng() < 0.8, false);
    s = buyForBot(s, target);
    if (w === 1) scrapWave2 = s.scrap;
    if (w === 2) {
      towersWave3 = s.towers.length;
      scrapWave3 = s.scrap;
    }
    s = beginWave(s);
    let guard = 0;
    let nextShot = 3;
    while (s.phase === "wave" && guard < 6000) {
      const before = s.timeInWave;
      s = tick(s, 0.05);
      guard += 1;
      if (s.phase === "wave" && before < nextShot && s.timeInWave >= nextShot) {
        s = answerHold(s, rng() < 0.8, true);
        if (s.pips > 0 && s.towers[0]) s = spendPip(s, s.towers[0].pad);
        nextShot += 4;
      }
    }
  }
  return {
    scrapWave2,
    towersWave3,
    scrapWave3,
    padsWave7: s.towers.length,
    upgradesWave7: s.upgrades,
    lives: s.lives,
  };
}

export function applyHoldUlt(state: HLState, hero: "vex" | "brick" | "nova" | "sage"): HLState {
  const s = clone(state);
  if (hero === "vex") {
    s.overdrive = Math.max(s.overdrive, 8);
    s.chain = 8;
  } else if (hero === "brick") {
    s.barricade = 5;
  } else if (hero === "nova") {
    s.novaFreeze = 4;
  } else {
    s.sage = 6;
  }
  return s;
}

