import type { Plan } from "../sq/plan/types.ts";
import { isLevelOpen, isUnitOpen, starsForTier } from "../sq/game/mastery.ts";
import { MODES } from "../sq/modes/catalog.ts";

export type NextKind = "review" | "level" | "boss" | "region" | "lap";
export type BriefEntry = "next" | "tile" | "card" | "link";

export interface NextPlay {
  kind: NextKind;
  planId: string;
  unitId: string;
  unitIndex: number;
  levelId: string;
  levelIndex: number;
  title: string;
  modeId: string;
  modeLabel: string;
  progressText: string;
  progress: number;
  stars: number;
  due: boolean;
  bossName: string;
  regionName: string;
}

export interface ReviewDue {
  key: string;
  due: string;
  levelId: string;
  title: string;
}

const READY = new Set(MODES.filter((mode) => mode.status === "ready" && mode.id !== "idle_base" && mode.id !== "boss_raid").map((mode) => mode.id));

export function modeFromHint(hint: string | undefined): { id: string; label: string } {
  const found = MODES.find((mode) => mode.id === hint);
  if (found && READY.has(found.id)) return { id: found.id, label: found.name };
  return { id: "drop_zone", label: "Drop Zone" };
}

export function nextFromPlan(
  plan: Plan,
  tiers: number[][],
  bosses: boolean[],
  reviews: ReviewDue[],
  today: string,
  skipReview = false,
): NextPlay {
  const flat = plan.units.flatMap((unit, unitIndex) =>
    unit.levels.map((level, levelIndex) => ({ unit, unitIndex, level, levelIndex })),
  );
  const total = Math.max(1, flat.length);
  const due = reviews.find((row) => row.due <= today);
  if (!skipReview && due) {
    const found = flat.find((row) => row.level.level_id === due.levelId) ?? flat[0];
    const tier = found ? (tiers[found.unitIndex]?.[found.levelIndex] ?? 0) : 0;
    return pack(plan, { ...found!, tier }, "review", true, total, "drop_zone", "Review");
  }
  for (let unitIndex = 0; unitIndex < plan.units.length; unitIndex++) {
    if (!isUnitOpen(unitIndex, bosses)) break;
    const unit = plan.units[unitIndex]!;
    const openLevels = unit.levels.map((level, levelIndex) => ({
      level,
      levelIndex,
      open: isLevelOpen(unitIndex, levelIndex, tiers, bosses),
      tier: tiers[unitIndex]?.[levelIndex] ?? 0,
    }));
    const uncleared = openLevels.find((row) => row.open && row.tier < 2);
    if (uncleared) {
      const kind: NextKind = unitIndex > 0 && uncleared.levelIndex === 0 && bosses[unitIndex - 1] === true ? "region" : "level";
      const hint = modeFromHint(uncleared.level.mode_hints?.[0]);
      return pack(plan, { unit, unitIndex, level: uncleared.level, levelIndex: uncleared.levelIndex, tier: uncleared.tier }, kind, false, total, hint.id, hint.label);
    }
    const cleared = openLevels.length > 0 && openLevels.every((row) => row.tier >= 2);
    if (cleared && bosses[unitIndex] !== true) {
      const level = unit.levels[0]!;
      return pack(plan, { unit, unitIndex, level, levelIndex: 0, tier: 2 }, "boss", false, total, "boss_raid", "Boss Raid");
    }
  }
  const last = flat[flat.length - 1] ?? { unit: plan.units[0]!, unitIndex: 0, level: plan.units[0]!.levels[0]!, levelIndex: 0 };
  const lastTier = tiers[last.unitIndex]?.[last.levelIndex] ?? 0;
  return pack(plan, { ...last, tier: lastTier }, "lap", false, total, "drop_zone", "Drop Zone");
}

function pack(
  plan: Plan,
  found: { unit: Plan["units"][number]; unitIndex: number; level: Plan["units"][number]["levels"][number]; levelIndex: number; tier: number },
  kind: NextKind,
  due: boolean,
  total: number,
  modeId: string,
  modeLabel: string,
): NextPlay {
  const index = plan.units.slice(0, found.unitIndex).reduce((n, unit) => n + unit.levels.length, 0) + found.levelIndex + 1;
  const title = kind === "boss" ? found.unit.boss.name : kind === "lap" ? "Victory lap" : kind === "review" ? found.level.title : found.level.title;
  return {
    kind,
    planId: plan.plan_id,
    unitId: found.unit.unit_id,
    unitIndex: found.unitIndex,
    levelId: found.level.level_id,
    levelIndex: found.levelIndex,
    title,
    modeId,
    modeLabel: kind === "boss" ? "Boss Raid" : kind === "review" ? "Review" : modeLabel,
    progressText: kind === "boss" ? `Boss of ${found.unit.region_name}` : kind === "lap" ? "World cleared" : `Level ${index} of ${total}`,
    progress: kind === "lap" ? 1 : index / total,
    stars: starsForTier(found.tier),
    due,
    bossName: found.unit.boss.name,
    regionName: found.unit.region_name,
  };
}

export function withStars(play: NextPlay, tier: number): NextPlay {
  return { ...play, stars: starsForTier(tier) };
}

export interface ResultsAction {
  label: "NEXT LEVEL" | "FIGHT BOSS" | "NEXT REGION" | "DONE";
  preview: string;
}

export function resultsAction(next: NextPlay, wasReview: boolean): ResultsAction {
  const preview = next.kind === "boss" ? `Boss: ${next.bossName}` : `Next: ${next.title} · ${next.modeLabel}`;
  if (wasReview) return { label: "DONE", preview };
  if (next.kind === "boss") return { label: "FIGHT BOSS", preview };
  if (next.kind === "region") return { label: "NEXT REGION", preview };
  if (next.kind === "lap") return { label: "DONE", preview: "Victory lap · Drop Zone" };
  return { label: "NEXT LEVEL", preview };
}

export function shouldBrief(levelId: string, briefed: string[], entry: BriefEntry): boolean {
  if (entry === "link") return true;
  return !briefed.includes(levelId);
}

export function markBriefed(levelId: string, briefed: string[]): string[] {
  return briefed.includes(levelId) ? briefed : [...briefed, levelId];
}

export function briefingLabel(index: number, total: number): "Next" | "PLAY" {
  return index >= total - 1 ? "PLAY" : "Next";
}

export function streakLine(days: number): string {
  return days === 1 ? "1 day in a row" : `${days} days in a row`;
}

export function coinLine(coins: number): string {
  return `${coins} coins`;
}

export function levelLine(mode: string, index: number, total: number): string {
  return `${mode} · Level ${index} of ${total}`;
}

/** The six arcade strings, built from the same helpers the screen uses. */
export function arcadeSamples(): string[] {
  return ["CoachRufus", "Lv 1", coinLine(0), streakLine(0), "Fire in a Can", levelLine("Drop Zone", 1, 6)];
}

/** Phone-local calendar day. Date-only strings stay as written. */
export function localDayKey(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dayStreak(dates: string[], today: string): number {
  const days = new Set(dates.map((date) => localDayKey(date)));
  let cursor = localDayKey(today);
  if (!days.has(cursor)) {
    cursor = shiftDay(today, -1);
    if (!days.has(cursor)) return 0;
  }
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}

function shiftDay(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

/** Scroll delta that keeps the active node below the top bar without hiding the world chip. */
export function mapScrollDelta(nodeTop: number, nodeBottom: number, chipTop: number, viewHeight: number): number {
  const offset = 64;
  const floor = 56;
  const limit = viewHeight - 88;
  let delta = 0;
  if (nodeTop < offset) delta = nodeTop - offset;
  else if (nodeBottom > limit) delta = Math.min(nodeTop - offset, nodeBottom - limit);
  if (chipTop - delta < floor) delta = chipTop - floor;
  return Math.abs(delta) > 1 ? delta : 0;
}

export function applyWorldTap(state: { currentWorld: string; pendingIntro: string | null }, tapped: string): { currentWorld: string; pendingIntro: string | null } {
  return { currentWorld: tapped, pendingIntro: null };
}

export function currentWorldId(stored: string, lastPlanId: string, worldIds: string[]): string {
  if (stored && worldIds.includes(stored)) return stored;
  if (lastPlanId && worldIds.includes(lastPlanId)) return lastPlanId;
  if (worldIds.includes("how-engines-work")) return "how-engines-work";
  return worldIds[0] ?? "";
}

export function quitKeepsTarget<T>(before: T): T {
  return before;
}

export function quitRewards(): { xp: number; coins: number } {
  return { xp: 0, coins: 0 };
}

export interface LoadoutPick {
  hero: string;
  main: string;
  backup: string;
}

export function seedLoadout(saved: LoadoutPick | null, last: LoadoutPick): LoadoutPick {
  return saved ?? last;
}

export function shouldForceLoadout(): boolean {
  return false;
}

export function showOffline(onLine: boolean): boolean {
  return onLine === false;
}

export function playAllowedWhenOffline(): boolean {
  return true;
}

export function quickTotal(gradedSteps: number): number {
  return gradedSteps;
}

export function quickHeader(position: number, total: number): string {
  return `${position} / ${total}`;
}

export function quickResult(correct: number, total: number): string {
  return `${correct} / ${total}`;
}

export const UI_WORLD = "sq.v1.ui.currentWorld";
export const UI_BRIEFED = "sq.v1.ui.briefed";
export const UI_LOADOUT = "sq.v1.ui.loadout";

export function readWorld(stored: string | null, fallback: string): string {
  return stored || fallback;
}
