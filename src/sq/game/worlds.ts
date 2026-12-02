import type { Plan } from "../plan/types.ts";
import { validatePlan } from "../plan/validate.ts";

export const PLAN_FILE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.v\d{1,3}\.sq\.json$/;
export const MAX_PLAN_BYTES = 400 * 1024;

export interface StoredPlan {
  plan_version: number;
  plan: unknown;
}

export type ImportDecision =
  | { ok: true; action: "store" | "noop"; plan: Plan; message: string }
  | { ok: false; message: string; errors: string[] };

function sameContents(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function nameParts(fileName: string): { planId: string; version: number } | null {
  const match = fileName.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)\.v(\d{1,3})\.sq\.json$/);
  if (!match) return null;
  return { planId: match[1]!, version: Number(match[2]) };
}

/** Same rules for an imported file and a cloud download. Nothing is stored on a refusal. */
export function decidePlanUpdate(fileName: string | null, byteLength: number, parsed: unknown, existing: StoredPlan | null): ImportDecision {
  if (fileName !== null) {
    if (!PLAN_FILE_NAME.test(fileName)) return { ok: false, message: "That file name is not a Side Quest plan.", errors: [] };
    if (byteLength > MAX_PLAN_BYTES) return { ok: false, message: "That file is over 400 KB.", errors: [] };
  }
  const checked = validatePlan(parsed);
  if (!checked.ok || !checked.plan) {
    return { ok: false, message: "This plan cannot be played.", errors: checked.errors.slice(0, 3) };
  }
  const plan = checked.plan;
  if (fileName !== null) {
    const parts = nameParts(fileName);
    if (!parts || parts.planId !== plan.plan_id || parts.version !== plan.plan_version) {
      return { ok: false, message: "The file name does not match the plan inside.", errors: [] };
    }
  }
  if (!existing) return { ok: true, action: "store", plan, message: "New world unlocked" };
  if (plan.plan_version > existing.plan_version) return { ok: true, action: "store", plan, message: "New world unlocked" };
  if (plan.plan_version < existing.plan_version) {
    return { ok: false, message: `This phone has v${existing.plan_version}`, errors: [] };
  }
  if (sameContents(existing.plan, parsed)) return { ok: true, action: "noop", plan, message: "Already on this phone" };
  return { ok: false, message: "Ask Gandalf to bump plan_version", errors: [] };
}

export interface PickerWorld {
  plan_id: string;
  title: string;
  tagline: string;
  accent: string;
  emblem: string;
  stars: number;
  lastPlayed: string;
  created_at: string;
  reviews: { plan_id: string; title: string }[];
}

export function worldPicker(
  rows: { plan: Plan; stars: number; lastPlayed: string }[],
): PickerWorld[] {
  const worlds = rows.filter((r) => r.plan.kind !== "review");
  const reviews = rows.filter((r) => r.plan.kind === "review");
  const cards: PickerWorld[] = worlds.map((row) => ({
    plan_id: row.plan.plan_id,
    title: row.plan.title,
    tagline: row.plan.tagline,
    accent: row.plan.theme.accent,
    emblem: row.plan.theme.emblem,
    stars: row.stars,
    lastPlayed: row.lastPlayed,
    created_at: row.plan.created_at,
    reviews: reviews
      .filter((r) => r.plan.parent_plan_id === row.plan.plan_id)
      .map((r) => ({ plan_id: r.plan.plan_id, title: r.plan.title })),
  }));
  cards.sort((a, b) => {
    if (a.lastPlayed !== b.lastPlayed) return a.lastPlayed < b.lastPlayed ? 1 : -1;
    return a.created_at < b.created_at ? 1 : -1;
  });
  return cards;
}
