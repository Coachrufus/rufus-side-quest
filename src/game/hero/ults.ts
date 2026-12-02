import type { GearPiece, Rarity } from "../../sq/game/loot.ts";
import { rarityMultiplier } from "../../sq/game/loot.ts";

export type UltHero = "vex" | "brick" | "nova" | "sage";
export type UltMode = "drop_zone" | "hold_the_line" | "boss_raid" | "pickem" | string;

export function ultName(hero: UltHero): string {
  if (hero === "vex") return "Overclock";
  if (hero === "brick") return "Bulwark";
  if (hero === "nova") return "Time Warp";
  return "Insight";
}

/** +20 correct, +10 more if fast, 0 wrong, +5 crate or clean dodge. */
export function chargeDelta(kind: "correct" | "fast" | "wrong" | "crate" | "dodge"): number {
  if (kind === "correct") return 20;
  if (kind === "fast") return 10;
  if (kind === "crate" || kind === "dodge") return 5;
  return 0;
}

export function ultVisible(mode: UltMode): boolean {
  return mode === "drop_zone" || mode === "hold_the_line";
}

export function batteryStart(rarity: Rarity): number {
  return 0.25 * rarityMultiplier(rarity);
}

export interface UltEffect {
  hero: UltHero;
  mode: "drop_zone" | "hold_the_line";
  seconds: number;
  label: string;
}

export function ultEffect(hero: UltHero, mode: "drop_zone" | "hold_the_line"): UltEffect {
  if (hero === "vex" && mode === "drop_zone") return { hero, mode, seconds: 8, label: "Combo +0.5 and a miss keeps it" };
  if (hero === "vex") return { hero, mode, seconds: 8, label: "Towers fire twice" };
  if (hero === "brick" && mode === "drop_zone") return { hero, mode, seconds: 0, label: "Plates refilled plus 1" };
  if (hero === "brick") return { hero, mode, seconds: 5, label: "Barricade stops the line" };
  if (hero === "nova" && mode === "drop_zone") return { hero, mode, seconds: 6, label: "Frozen timer, headshots" };
  if (hero === "nova") return { hero, mode, seconds: 4, label: "Enemies frozen" };
  if (mode === "drop_zone") return { hero, mode, seconds: 0, label: "Bounty marked, enemies slowed" };
  return { hero, mode, seconds: 6, label: "Towers hit harder" };
}

export type AssistType = "mc" | "tf" | "fill" | "order" | "match";

export function sageAssist(type: AssistType): { hintUsed: true; effect: string } {
  if (type === "mc") return { hintUsed: true, effect: "remove 2 wrong" };
  if (type === "tf") return { hintUsed: true, effect: "hint plus 3s" };
  if (type === "fill") return { hintUsed: true, effect: "half the wrong tiles" };
  if (type === "order") return { hintUsed: true, effect: "lock first 2" };
  return { hintUsed: true, effect: "prejoin 1 pair" };
}

export function gearPlates(rarity: Rarity): number {
  return rarityMultiplier(rarity);
}

export function gearCritChance(rarity: Rarity): number {
  return 0.05 * rarityMultiplier(rarity);
}

export function gearCharmBonus(rarity: Rarity): number {
  return 0.1 * rarityMultiplier(rarity);
}

export function gearEffectLine(gear: GearPiece): string {
  const tier = rarityMultiplier(gear.rarity);
  if (gear.id === "scope") return "Headshot tick on the timer";
  if (gear.id === "plating") return tier === 1 ? "+1 armor plate" : `+${tier} armor plates`;
  if (gear.id === "charm") return `Loot and scrap +${Math.round(gearCharmBonus(gear.rarity) * 100)}%`;
  if (gear.id === "battery") return `Ult starts at ${Math.round(batteryStart(gear.rarity) * 100)}%`;
  return `Crit chance +${Math.round(gearCritChance(gear.rarity) * 100)}%`;
}
