export const TIER_NAME = ["New", "Rookie", "Bronze", "Silver", "Gold", "Mastered"] as const;

export interface AttemptMark {
  correct: boolean;
}

/** Correct answers among the last 3 graded attempts. */
export function checkStrength(attempts: AttemptMark[]): number {
  return attempts.slice(-3).filter((a) => a.correct).length;
}

/**
 * 0 New, 1 Rookie (any attempt), 2 Bronze (avg >= 1.5),
 * 3 Silver (avg >= 2.2 and every check >= 1), 4 Gold (every check = 3),
 * 5 Mastered (Gold and the unit boss is beaten).
 */
export function levelTier(strengths: number[], attemptCount: number, bossBeaten: boolean): number {
  if (attemptCount <= 0 || strengths.length === 0) return 0;
  const avg = strengths.reduce((s, n) => s + n, 0) / strengths.length;
  const allAtLeast1 = strengths.every((n) => n >= 1);
  const all3 = strengths.every((n) => n >= 3);
  let tier = 1;
  if (avg >= 1.5) tier = 2;
  if (avg >= 2.2 && allAtLeast1) tier = 3;
  if (all3) tier = 4;
  if (tier >= 4 && bossBeaten) tier = 5;
  return tier;
}

export function starsForTier(tier: number): number {
  if (tier >= 4) return 3;
  if (tier >= 3) return 2;
  if (tier >= 2) return 1;
  return 0;
}

export function isUnitOpen(unitIndex: number, bossesBeaten: boolean[]): boolean {
  if (unitIndex <= 0) return true;
  return bossesBeaten[unitIndex - 1] === true;
}

export function isLevelOpen(unitIndex: number, levelIndex: number, tiers: number[][], bossesBeaten: boolean[]): boolean {
  if (!isUnitOpen(unitIndex, bossesBeaten)) return false;
  if (levelIndex <= 0) return true;
  return (tiers[unitIndex]?.[levelIndex - 1] ?? 0) >= 2;
}

export function isBossOpen(unitIndex: number, tiers: number[][], bossesBeaten: boolean[]): boolean {
  if (!isUnitOpen(unitIndex, bossesBeaten)) return false;
  const row = tiers[unitIndex] ?? [];
  return row.length > 0 && row.every((t) => t >= 2);
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
