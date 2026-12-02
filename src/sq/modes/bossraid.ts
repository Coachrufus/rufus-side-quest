import type { Check, Plan } from "../plan/types.ts";
import type { HeroId, PerkId } from "../game/perks.ts";
import { maxHealth, perkPower } from "../game/perks.ts";
import { comboMultiplier } from "./dropzone.ts";
import { findUnit } from "../engine/pools.ts";

/** Boss hit points: 1500 times the region number (1-based). */
export function bossMaxHp(unitNumber: number): number {
  return 1500 * Math.max(1, unitNumber);
}

export function raidPlayerMax(hero: HeroId | string): number {
  return maxHealth(hero as HeroId);
}

/** Phase 2 at 66% HP and below. Phase 3 at 33% and below. */
export function raidPhase(hp: number, max: number): 1 | 2 | 3 {
  if (max <= 0) return 3;
  const ratio = hp / max;
  if (ratio <= 0.33) return 3;
  if (ratio <= 0.66) return 2;
  return 1;
}

export function fuseSeconds(phase: 1 | 2 | 3): number {
  return phase >= 3 ? 6 : 8;
}

export function classifyFuse(elapsedMs: number, fuseMs: number, correct: boolean): "parry" | "wrong" | "landed" {
  if (elapsedMs >= fuseMs) return "landed";
  return correct ? "parry" : "wrong";
}

/** 100 x Drop Zone combo x damage perk. No speed term: the raid formula is combo and perks only. */
export function parryDamage(opts: {
  consecutive: number;
  hero: HeroId | string;
  main: PerkId;
  backup: PerkId;
  forge?: number;
  booster?: number;
}): { damage: number; combo: number } {
  const combo = comboMultiplier(opts.consecutive, opts.hero);
  const forgeMul = 1 + 0.03 * Math.min(5, opts.forge ?? 0);
  const dmgPerk = 1 + 0.25 * perkPower("damage_boost", opts.main, opts.backup) * forgeMul;
  const damage = 100 * combo * dmgPerk * (1 + (opts.booster ?? 0));
  return { damage, combo };
}

export const RAID_MISS = 15;

export interface RaidVitals {
  bossHp: number;
  bossMax: number;
  health: number;
  comboStreak: number;
  bestCombo: number;
  damage: number;
  parries: number;
  answered: number;
  correct: number;
}

export function applyRaidHit(
  state: RaidVitals,
  kind: "parry" | "wrong" | "landed",
  hit?: { damage: number; combo: number },
): RaidVitals {
  if (kind === "parry" && hit) {
    const streak = state.comboStreak + 1;
    return {
      ...state,
      bossHp: Math.max(0, state.bossHp - hit.damage),
      comboStreak: streak,
      bestCombo: Math.max(state.bestCombo, streak),
      damage: state.damage + hit.damage,
      parries: state.parries + 1,
      answered: state.answered + 1,
      correct: state.correct + 1,
    };
  }
  return {
    ...state,
    health: Math.max(0, state.health - RAID_MISS),
    comboStreak: 0,
    answered: state.answered + (kind === "wrong" ? 1 : 0),
  };
}

export function raidOutcome(state: RaidVitals): "win" | "loss" | "playing" {
  if (state.bossHp <= 0) return "win";
  if (state.health <= 0) return "loss";
  return "playing";
}

export function bossChecks(plan: Plan, unitId: string): { linked: Check[]; own: Check[] } {
  const unit = findUnit(plan, unitId);
  if (!unit) return { linked: [], own: [] };
  const byId = new Map<string, Check>();
  for (const level of unit.levels) for (const check of level.checks) byId.set(check.check_id, check);
  const linked = unit.boss.check_ids.map((id) => byId.get(id)).filter((c): c is Check => !!c);
  return { linked, own: unit.boss.checks ?? [] };
}

/** Phase 1: linked checks plus the boss's own. Phase 2: difficulty 2+. Phase 3: boss-only, difficulty 3. */
export function poolForPhase(linked: Check[], own: Check[], phase: 1 | 2 | 3): Check[] {
  const all = [...linked, ...own];
  if (phase <= 1) return all.length ? all : own;
  if (phase === 2) {
    const hard = all.filter((c) => c.difficulty >= 2);
    return hard.length ? hard : all;
  }
  const bossHard = own.filter((c) => c.difficulty >= 3);
  if (bossHard.length) return bossHard;
  return own.length ? own : all;
}
