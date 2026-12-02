export type HeroId = "vex" | "brick" | "nova" | "sage";
export type PerkId = "more_time" | "hint_shield" | "damage_boost" | "extra_points" | "second_wind" | "fifty_fifty";

export interface HeroDef {
  id: HeroId;
  name: string;
  blurb: string;
  unlockLevel: number;
}

export interface PerkDef {
  id: PerkId;
  name: string;
  blurb: string;
}

export const HEROES: HeroDef[] = [
  { id: "vex", name: "Vex", blurb: "Combo builds 20% faster.", unlockLevel: 1 },
  { id: "brick", name: "Brick", blurb: "+25 max health.", unlockLevel: 1 },
  { id: "nova", name: "Nova", blurb: "Speed-bonus window +25%.", unlockLevel: 3 },
  { id: "sage", name: "Sage", blurb: "One free hint each wave.", unlockLevel: 5 },
];

export const PERKS: PerkDef[] = [
  { id: "more_time", name: "More Time", blurb: "+3 seconds on every question." },
  { id: "hint_shield", name: "Hint Shield", blurb: "First 2 misses cost nothing." },
  { id: "damage_boost", name: "Damage Boost", blurb: "+25% damage." },
  { id: "extra_points", name: "Extra Points", blurb: "+20% score and XP." },
  { id: "second_wind", name: "Second Wind", blurb: "Revive once at 40 health." },
  { id: "fifty_fifty", name: "Fifty Fifty", blurb: "Drop 2 wrong choices, 2 uses." },
];

export function heroUnlocked(id: HeroId, playerLevel: number): boolean {
  const hero = HEROES.find((h) => h.id === id);
  return !!hero && playerLevel >= hero.unlockLevel;
}

/** Main = 1, backup = 0.5, else 0. */
export function perkPower(perk: PerkId, main: PerkId, backup: PerkId): number {
  if (perk === main) return 1;
  if (perk === backup) return 0.5;
  return 0;
}

export function xpToNext(level: number): number {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.5));
}

export function shieldCharges(main: PerkId, backup: PerkId): number {
  const p = perkPower("hint_shield", main, backup);
  if (p >= 1) return 2;
  if (p >= 0.5) return 1;
  return 0;
}

export function windCharges(main: PerkId, backup: PerkId): number {
  return perkPower("second_wind", main, backup) > 0 ? 1 : 0;
}

export function windHealth(main: PerkId, backup: PerkId): number {
  const p = perkPower("second_wind", main, backup);
  if (p >= 1) return 40;
  if (p > 0) return 20;
  return 0;
}

export function fiftyUses(main: PerkId, backup: PerkId): number {
  const p = perkPower("fifty_fifty", main, backup);
  if (p >= 1) return 2;
  if (p > 0) return 1;
  return 0;
}

export function maxHealth(hero: HeroId): number {
  return hero === "brick" ? 125 : 100;
}

export function baseLives(hero: HeroId): number {
  return hero === "brick" ? 25 : 20;
}
