export type Rarity = "common" | "rare" | "epic";
export type GearId = "scope" | "plating" | "charm" | "battery" | "booster";

export interface GearPiece {
  id: GearId;
  rarity: Rarity;
}

export const GEAR_IDS: GearId[] = ["scope", "plating", "charm", "battery", "booster"];

const BASE_STAT: Record<GearId, number> = {
  scope: 0.5,
  plating: 10,
  charm: 0.05,
  battery: 1,
  booster: 0.05,
};

export function rarityMultiplier(rarity: Rarity): number {
  if (rarity === "epic") return 3;
  if (rarity === "rare") return 2;
  return 1;
}

export function gearStat(id: GearId, rarity: Rarity): number {
  return BASE_STAT[id] * rarityMultiplier(rarity);
}

export function rollRarity(accuracy: number, flags: { bossFirstKill?: boolean; newPb?: boolean }): Rarity {
  if (flags.bossFirstKill || flags.newPb) return "epic";
  if (accuracy >= 0.85) return "rare";
  return "common";
}

export function rollGear(rarity: Rarity, roll: number): GearPiece {
  const id = GEAR_IDS[((roll % GEAR_IDS.length) + GEAR_IDS.length) % GEAR_IDS.length]!;
  return { id, rarity };
}

export function duplicateCoins(rarity: Rarity): number {
  if (rarity === "epic") return 80;
  if (rarity === "rare") return 40;
  return 15;
}

/** One gear slot. The same piece converts to coins. A different piece replaces it. */
export function takeGear(owned: GearPiece | null, incoming: GearPiece): { gear: GearPiece; coins: number; duplicate: boolean } {
  if (owned && owned.id === incoming.id && owned.rarity === incoming.rarity) {
    return { gear: owned, coins: duplicateCoins(incoming.rarity), duplicate: true };
  }
  if (owned && owned.id === incoming.id && rarityMultiplier(owned.rarity) >= rarityMultiplier(incoming.rarity)) {
    return { gear: owned, coins: duplicateCoins(incoming.rarity), duplicate: true };
  }
  return { gear: incoming, coins: 0, duplicate: false };
}

export function chestForWin(mode: string, result: string, accuracy: number, flags: { bossFirstKill?: boolean; newPb?: boolean }): Rarity | null {
  const win = (mode === "drop_zone" && result === "win") || (mode === "hold_the_line" && result === "win") || (mode === "boss_raid" && result === "win");
  if (!win) return null;
  return rollRarity(accuracy, flags);
}

export interface CombatMods {
  health: number;
  seconds: number;
  fifty: number;
  booster: number;
  charm: number;
  forge: number;
}

export function combatMods(gear: GearPiece | null, forgeLevel: number, arenaLevel: number): CombatMods {
  const mods: CombatMods = {
    health: arenaHealthSafe(arenaLevel),
    seconds: 0,
    fifty: 0,
    booster: 0,
    charm: 0,
    forge: Math.min(5, Math.max(0, forgeLevel)) * 0.03,
  };
  if (!gear) return mods;
  const stat = gearStat(gear.id, gear.rarity);
  if (gear.id === "scope") mods.seconds = stat;
  if (gear.id === "plating") mods.health += stat;
  if (gear.id === "charm") mods.charm = stat;
  if (gear.id === "battery") mods.fifty = stat;
  if (gear.id === "booster") mods.booster = stat;
  return mods;
}

function arenaHealthSafe(level: number): number {
  return 5 * Math.min(4, Math.max(0, level));
}

export function gearName(gear: GearPiece): string {
  const label = gear.id[0]!.toUpperCase() + gear.id.slice(1);
  return `${label} (${gear.rarity})`;
}
