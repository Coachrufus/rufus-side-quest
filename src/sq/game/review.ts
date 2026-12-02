import type { Plan, Level } from "../plan/types.ts";
import { addDays, isLevelOpen, isUnitOpen, levelTier, checkStrength } from "./mastery.ts";

export interface ReviewSlot {
  due: string;
  index: number;
  intervals: number[];
}

export interface PlanCard {
  kind: "due" | "continue" | "brush";
  title: string;
  detail: string;
  planId: string;
  levelId: string;
}

export function intervalsOf(plan: Plan | null | undefined): number[] {
  const days = plan?.review?.intervals_days;
  if (days && days.length) return days.slice(0, 4);
  return [7, 21];
}

export function scheduleSilver(today: string, intervals = [7, 21]): ReviewSlot {
  const list = intervals.length ? intervals : [7, 21];
  return { due: addDays(today, list[0]!), index: 0, intervals: list };
}

/** 80%+ advances to the next interval. Below 60% repeats the same interval. */
export function settleReview(slot: ReviewSlot, today: string, accuracy: number): ReviewSlot {
  if (accuracy >= 0.8) {
    const index = Math.min(slot.intervals.length - 1, slot.index + 1);
    return { ...slot, index, due: addDays(today, slot.intervals[index]!) };
  }
  if (accuracy < 0.6) {
    const days = slot.intervals[slot.index] ?? slot.intervals[0] ?? 7;
    return { ...slot, due: addDays(today, days) };
  }
  return slot;
}

export function isDue(slot: ReviewSlot | undefined, today: string): boolean {
  return !!slot && slot.due <= today;
}

export interface WorldSnapshot {
  plan: Plan;
  tiers: number[][];
  bosses: boolean[];
  progress: { level_id: string; check_id: string; attempts: { correct: boolean }[] }[];
}

export function nextOpenLevel(worlds: WorldSnapshot[]): { planId: string; levelId: string; title: string } | null {
  for (const world of worlds) {
    if (world.plan.kind === "review") continue;
    for (let ui = 0; ui < world.plan.units.length; ui++) {
      const unit = world.plan.units[ui]!;
      for (let li = 0; li < unit.levels.length; li++) {
        if (!isLevelOpen(ui, li, world.tiers, world.bosses)) continue;
        const level = unit.levels[li]!;
        if ((world.tiers[ui]?.[li] ?? 0) < 4) return { planId: world.plan.plan_id, levelId: level.level_id, title: level.title };
      }
    }
  }
  return null;
}

export function brushUp(worlds: WorldSnapshot[]): { planId: string; levelId: string; title: string; avg: number } | null {
  let best: { planId: string; levelId: string; title: string; avg: number } | null = null;
  for (const world of worlds) {
    for (const unit of world.plan.units) {
      for (const level of unit.levels) {
        const strengths = level.checks.map((c) => checkStrength(world.progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts ?? []));
        const played = level.checks.some((c) => (world.progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.length ?? 0) > 0);
        if (!played) continue;
        const avg = strengths.reduce((s, n) => s + n, 0) / Math.max(1, strengths.length);
        if (!best || avg < best.avg) best = { planId: world.plan.plan_id, levelId: level.level_id, title: level.title, avg };
      }
    }
  }
  return best;
}

export function myPlanCards(
  worlds: WorldSnapshot[],
  reviews: Record<string, ReviewSlot>,
  today: string,
): PlanCard[] {
  const cards: PlanCard[] = [];
  for (const world of worlds) {
    for (const unit of world.plan.units) {
      for (const level of unit.levels) {
        const slot = reviews[`${world.plan.plan_id}|${level.level_id}`];
        if (isDue(slot, today)) {
          cards.push({ kind: "due", title: "Due now", detail: level.title, planId: world.plan.plan_id, levelId: level.level_id });
          break;
        }
      }
      if (cards.some((c) => c.kind === "due")) break;
    }
    if (cards.some((c) => c.kind === "due")) break;
  }
  const next = nextOpenLevel(worlds);
  if (next) cards.push({ kind: "continue", title: "Keep going", detail: next.title, planId: next.planId, levelId: next.levelId });
  const brush = brushUp(worlds);
  if (brush) cards.push({ kind: "brush", title: "Brush up", detail: brush.title, planId: brush.planId, levelId: brush.levelId });
  return cards.slice(0, 3);
}

export function tierGrid(plan: Plan, progress: WorldSnapshot["progress"], bosses: boolean[]): number[][] {
  return plan.units.map((unit, ui) =>
    unit.levels.map((level) => {
      const strengths = level.checks.map((c) => checkStrength(progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts ?? []));
      const attempts = level.checks.reduce((n, c) => n + (progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.length ?? 0), 0);
      return levelTier(strengths, attempts, bosses[ui] === true);
    }),
  );
}

export function tierSum(grids: number[][][]): number {
  return grids.reduce((n, grid) => n + grid.flat().reduce((s, t) => s + t, 0), 0);
}

export function levelById(plan: Plan, levelId: string): Level | null {
  for (const unit of plan.units) for (const level of unit.levels) if (level.level_id === levelId) return level;
  return null;
}

export function unitOpenFlags(bosses: boolean[]): boolean[] {
  return bosses.map((_, i) => isUnitOpen(i, bosses));
}
