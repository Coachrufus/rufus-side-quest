import type { Check, Level, Plan, Unit } from "../plan/types.ts";
import type { Rng } from "./serve.ts";

export type Scope =
  | { kind: "level"; unitId: string; levelId: string }
  | { kind: "unit"; unitId: string; levelId: string }
  | { kind: "world"; unitId: string; levelId: string }
  | { kind: "boss"; unitId: string; levelId: string };

export interface PoolItem {
  unit: Unit;
  level: Level | null;
  check: Check;
}

export function findUnit(plan: Plan, unitId: string): Unit | undefined {
  return plan.units.find((u) => u.unit_id === unitId);
}

export function findLevel(plan: Plan, levelId: string): { unit: Unit; level: Level } | undefined {
  for (const unit of plan.units) {
    const level = unit.levels.find((l) => l.level_id === levelId);
    if (level) return { unit, level };
  }
  return undefined;
}

export function poolFor(plan: Plan, scope: Scope, mode?: string): PoolItem[] {
  const items: PoolItem[] = [];
  const pushLevel = (unit: Unit, level: Level) => {
    for (const check of level.checks) items.push({ unit, level, check });
  };
  if (scope.kind === "level") {
    const found = findLevel(plan, scope.levelId);
    if (found) pushLevel(found.unit, found.level);
  } else if (scope.kind === "unit" || scope.kind === "boss") {
    const unit = findUnit(plan, scope.unitId);
    if (unit) {
      for (const level of unit.levels) pushLevel(unit, level);
      if (scope.kind === "boss") {
        for (const check of unit.boss.checks ?? []) items.push({ unit, level: null, check });
      }
    }
  } else {
    for (const unit of plan.units) for (const level of unit.levels) pushLevel(unit, level);
  }
  if (!mode) return items;
  const hinted = items.filter((item) => {
    const hints = item.check.mode_hints ?? item.level?.mode_hints ?? [];
    return hints.includes(mode);
  });
  return hinted.length > 0 ? hinted : items;
}

export function waveBand(wave: number): [number, number] {
  if (wave <= 2) return [1, 1];
  if (wave <= 4) return [1, 2];
  return [2, 3];
}

export function pickFromPool(items: PoolItem[], rng: Rng, min: number, max: number): PoolItem {
  const band = items.filter((item) => item.check.difficulty >= min && item.check.difficulty <= max);
  const use = band.length > 0 ? band : items;
  const idx = Math.min(use.length - 1, Math.floor(rng() * use.length));
  return use[idx]!;
}
