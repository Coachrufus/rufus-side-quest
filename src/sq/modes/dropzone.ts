import type { HeroId, PerkId } from "../game/perks.ts";
import { perkPower } from "../game/perks.ts";

/** 1.0 + 0.25 per correct after the first, capped at 3. Vex steps 20% faster. */
export function comboMultiplier(consecutive: number, hero: HeroId | string): number {
  const step = hero === "vex" ? 0.25 * 1.2 : 0.25;
  const extra = Math.max(0, consecutive - 1);
  return Math.min(3, 1 + step * extra);
}

/** Up to +50% when answered inside the first 40% of the timer (Nova widens that window 25%). */
export function speedMultiplier(elapsed: number, budget: number, hero: HeroId | string): number {
  if (budget <= 0) return 1;
  const window = 0.4 * (hero === "nova" ? 1.25 : 1);
  const ratio = Math.max(0, elapsed) / budget;
  if (ratio >= window) return 1;
  const t = ratio / window;
  return 1 + 0.5 * (1 - t);
}

export function questionBudget(wave: number, main: PerkId, backup: PerkId): number {
  const w = Math.min(6, Math.max(1, wave));
  const base = 12 - (w - 1) * 1.2;
  return base + 3 * perkPower("more_time", main, backup);
}

export function waveFromElapsed(elapsed: number): number {
  if (elapsed < 0) return 1;
  return Math.min(6, Math.floor(elapsed / 30) + 1);
}

export function shotScore(opts: {
  consecutive: number;
  elapsed: number;
  budget: number;
  hero: HeroId | string;
  main: PerkId;
  backup: PerkId;
  forge?: number;
  booster?: number;
}): { damage: number; scoreGain: number; combo: number; speed: number } {
  const combo = comboMultiplier(opts.consecutive, opts.hero);
  const speed = speedMultiplier(opts.elapsed, opts.budget, opts.hero);
  const forgeMul = 1 + 0.03 * Math.min(5, opts.forge ?? 0);
  const dmgPerk = 1 + 0.25 * perkPower("damage_boost", opts.main, opts.backup) * forgeMul;
  const damage = 100 * combo * speed * dmgPerk * (1 + (opts.booster ?? 0));
  const scoreGain = damage * (1 + 0.2 * perkPower("extra_points", opts.main, opts.backup));
  return { damage, scoreGain, combo, speed };
}

export function missHealth(wave: number): number {
  return wave >= 4 ? 25 : 20;
}

export interface HealthState {
  health: number;
  shield: number;
  wind: number;
  windHp: number;
}

export function applyMiss(state: HealthState, wave: number): HealthState & { absorbed: boolean; revived: boolean; eliminated: boolean } {
  if (state.shield > 0) {
    return { ...state, shield: state.shield - 1, absorbed: true, revived: false, eliminated: false };
  }
  let health = state.health - missHealth(wave);
  let wind = state.wind;
  let revived = false;
  if (health <= 0 && wind > 0) {
    health = state.windHp;
    wind -= 1;
    revived = true;
  }
  const eliminated = health <= 0;
  return { health: Math.max(0, health), shield: state.shield, wind, windHp: state.windHp, absorbed: false, revived, eliminated };
}

export type DropResult = "win" | "loss" | "playing";

export function dropOutcome(health: number, clockLeft: number): DropResult {
  if (health <= 0) return "loss";
  if (clockLeft <= 0) return "win";
  return "playing";
}

export function dropRewards(score: number, extracted: boolean): { xp: number; coins: number } {
  const base = Math.max(0, Math.round(score / 25));
  const xp = extracted ? Math.round(base * 1.25) : base;
  const coins = Math.max(0, Math.round(score / 40));
  return { xp, coins };
}

export const CONTRACTS = ["headhunter", "scavenger", "untouchable", "hot_streak", "speed_demon", "deep_drop"] as const;
export type ContractId = (typeof CONTRACTS)[number];

export function drawContracts(seed: number): [ContractId, ContractId] {
  const list = CONTRACTS.slice();
  let a = seed >>> 0 || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = list[i]!;
    list[i] = list[j]!;
    list[j] = tmp;
  }
  return [list[0]!, list[1]!];
}

export function contractLabel(id: ContractId): string {
  if (id === "headhunter") return "Headhunter";
  if (id === "scavenger") return "Scavenger";
  if (id === "untouchable") return "Untouchable";
  if (id === "hot_streak") return "Hot Streak";
  if (id === "speed_demon") return "Speed Demon";
  return "Deep Drop";
}

export function contractMet(
  id: ContractId,
  stats: { headshots: number; bounties: number; platesBroken: boolean; combo: number; fast: number; zone: number },
): boolean {
  if (id === "headhunter") return stats.headshots >= 6;
  if (id === "scavenger") return stats.bounties >= 2;
  if (id === "untouchable") return stats.zone >= 3 && !stats.platesBroken;
  if (id === "hot_streak") return stats.combo >= 3;
  if (id === "speed_demon") return stats.fast >= 5;
  return stats.zone >= 5;
}

/** Zone 1 is x1.0. Each later zone adds 0.5, so zone 6 is x3.5. */
export function zoneMultiplier(zone: number): number {
  const z = Math.min(6, Math.max(1, zone));
  return 1 + (z - 1) * 0.5;
}

export function zoneHit(zone: number): number {
  if (zone >= 6) return 30;
  if (zone >= 4) return 25;
  return 20;
}

export interface PlateState {
  plates: number;
  plateHp: number;
  maxPlates: number;
  hp: number;
}

export function startPlates(extra: number, hp: number): PlateState {
  const plates = 2 + Math.max(0, extra);
  return { plates, plateHp: 25, maxPlates: plates, hp };
}

/** Plates (25 each) break before hp. */
export function absorbHit(state: PlateState, dmg: number): PlateState & { cracked: boolean } {
  let plates = state.plates;
  let plateHp = state.plateHp;
  let hp = state.hp;
  let left = Math.max(0, dmg);
  let cracked = false;
  while (left > 0 && plates > 0) {
    cracked = true;
    const use = Math.min(plateHp, left);
    plateHp -= use;
    left -= use;
    if (plateHp <= 0) {
      plates -= 1;
      plateHp = plates > 0 ? 25 : 0;
    }
  }
  if (left > 0) hp = Math.max(0, hp - left);
  return { plates, plateHp, maxPlates: state.maxPlates, hp, cracked };
}

/** Two fast corrects in a row restore one broken plate. */
export function replate(state: PlateState, fastStreak: number): { state: PlateState; restored: boolean } {
  if (fastStreak >= 2 && state.plates < state.maxPlates) {
    const plateHp = state.plates === 0 ? 25 : state.plateHp || 25;
    return { state: { ...state, plates: state.plates + 1, plateHp }, restored: true };
  }
  return { state, restored: false };
}

export function bountyStrike(pips: number, correct: boolean): { pips: number; dead: boolean; reset: boolean } {
  if (!correct) return { pips: 3, dead: false, reset: true };
  const next = pips - 1;
  if (next <= 0) return { pips: 0, dead: true, reset: false };
  return { pips: next, dead: false, reset: false };
}

export function crateTake(value: number, tapped: boolean): number {
  return tapped ? value : Math.round(value * 0.5);
}

export function lootCoins(loot: number): number {
  return Math.min(150, Math.max(0, Math.round(loot / 50)));
}

export function bankLoot(loot: number, eliminated: boolean): number {
  if (eliminated) return Math.round(loot * 0.25);
  return Math.round(loot);
}

export const BUY_PRICE = { plate: 300, revive: 600, hazard: 250 } as const;

export function buyStation(
  loot: number,
  item: keyof typeof BUY_PRICE,
  revived: boolean,
): { loot: number; ok: boolean; revived: boolean } {
  if (item === "revive" && revived) return { loot, ok: false, revived };
  const price = BUY_PRICE[item];
  if (loot < price) return { loot, ok: false, revived };
  return { loot: loot - price, ok: true, revived: item === "revive" ? true : revived };
}

export function headshotWindow(hero: string, scopeBonus = 0): number {
  const base = 0.4 * (hero === "nova" ? 1.25 : 1);
  return Math.min(0.8, base + scopeBonus);
}
