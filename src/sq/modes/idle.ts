export interface BaseState {
  library: number;
  forge: number;
  lab: number;
  vault: number;
  arena: number;
  lastCollect: number;
  boostUntil: number;
}

export function defaultBase(now = 0): BaseState {
  return { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: now, boostUntil: 0 };
}

export function libraryMultiplier(level: number): number {
  return 1 + 0.1 * Math.max(0, level);
}

export function forgeBonus(level: number): number {
  return 0.03 * Math.min(5, Math.max(0, level));
}

export function labMultiplier(level: number): number {
  return 1 + 0.05 * Math.max(0, level);
}

export function vaultCapHours(level: number): number {
  return Math.min(16, 8 + 2 * Math.max(0, level));
}

export function arenaHealth(level: number): number {
  return 5 * Math.min(4, Math.max(0, level));
}

export function incomePerHour(tierSum: number, libraryLevel: number, boosted: boolean): number {
  return 10 * Math.max(0, tierSum) * libraryMultiplier(libraryLevel) * (boosted ? 2 : 1);
}

export function upgradeCost(level: number): number {
  return Math.round(100 * Math.pow(1.6, Math.max(0, level)));
}

/** If the device clock moved backward, accrue nothing and reset the baseline to now. */
export function accrue(opts: { now: number; lastCollect: number; perHour: number; capHours: number }): { coins: number; baseline: number; rewound: boolean } {
  if (opts.now < opts.lastCollect) return { coins: 0, baseline: opts.now, rewound: true };
  const hours = (opts.now - opts.lastCollect) / 3_600_000;
  const capped = Math.min(Math.max(0, hours), Math.max(0, opts.capHours));
  return { coins: Math.floor(opts.perHour * capped), baseline: opts.lastCollect, rewound: false };
}

export function tryUpgrade(coins: number, level: number, passed: boolean): { coins: number; level: number; spent: boolean } {
  if (!passed) return { coins, level, spent: false };
  const cost = upgradeCost(level);
  if (coins < cost) return { coins, level, spent: false };
  return { coins: coins - cost, level: level + 1, spent: true };
}

export type BuildingId = "library" | "forge" | "lab" | "vault" | "arena";

export const BUILDINGS: { id: BuildingId; name: string; blurb: string }[] = [
  { id: "library", name: "Library", blurb: "+10% income per level" },
  { id: "forge", name: "Forge", blurb: "+3% perk strength per level, max 5" },
  { id: "lab", name: "Lab", blurb: "+5% XP per level" },
  { id: "vault", name: "Vault", blurb: "Offline cap 8h + 2h per level, max 16h" },
  { id: "arena", name: "Arena", blurb: "+5 starting health per level, max 4" },
];
