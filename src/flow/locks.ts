import { isBossOpen } from "../sq/game/mastery.ts";

export type BossEntry = "map" | "arcade" | "next" | "picker" | "card";

/** One guard for every way a boss can start. Cleared means every level is bronze. */
export function bossUnlocked(unitIndex: number, tiers: number[][], bossesBeaten: boolean[]): boolean {
  return isBossOpen(unitIndex, tiers, bossesBeaten);
}

export function bossAllowed(_entry: BossEntry, unitIndex: number, tiers: number[][], bossesBeaten: boolean[]): boolean {
  return bossUnlocked(unitIndex, tiers, bossesBeaten);
}

export function blockingLevel(unitIndex: number, levelIndex: number | "boss", tiers: number[][], titles: string[][]): { unitIndex: number; levelIndex: number; title: string } {
  const row = titles[unitIndex] ?? [];
  if (levelIndex === "boss") {
    const tiersRow = tiers[unitIndex] ?? [];
    const idx = tiersRow.findIndex((tier) => tier < 2);
    const level = idx < 0 ? 0 : idx;
    return { unitIndex, levelIndex: level, title: row[level] ?? "this level" };
  }
  if (levelIndex > 0) {
    const prev = levelIndex - 1;
    return { unitIndex, levelIndex: prev, title: row[prev] ?? "the previous level" };
  }
  const prevUnit = Math.max(0, unitIndex - 1);
  const prevTitles = titles[prevUnit] ?? [];
  const last = Math.max(0, prevTitles.length - 1);
  return { unitIndex: prevUnit, levelIndex: last, title: prevTitles[last] ?? "the previous level" };
}
