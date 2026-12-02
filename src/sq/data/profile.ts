import type { HeroId, PerkId } from "../game/perks.ts";
import { xpToNext } from "../game/perks.ts";
import { todayISO } from "../game/mastery.ts";
import type { GearPiece } from "../game/loot.ts";
import type { ReviewSlot } from "../game/review.ts";
import { defaultBase, type BaseState } from "../modes/idle.ts";

const PROFILE_KEY = "sq.v1.profile";
const SETTINGS_KEY = "sq.v1.settings";

export interface Settings {
  sound: boolean;
  haptics: boolean;
  reduceMotion: boolean;
  callsign: string;
}

export interface Profile extends Settings {
  level: number;
  xp: number;
  coins: number;
  streak: number;
  lastPlayDate: string;
  seenIntro: Record<string, boolean>;
  seenBeats: Record<string, boolean>;
  seenOutro: Record<string, boolean>;
  lastHero: HeroId;
  lastMain: PerkId;
  lastBackup: PerkId;
  lastPlanId: string;
  bossesBeaten: Record<string, boolean>;
  totals: { runs: number; wins: number; answered: number; correct: number };
  gear: GearPiece | null;
  base: BaseState;
  reviews: Record<string, ReviewSlot>;
}

export const defaultSettings: Settings = {
  sound: true,
  haptics: true,
  reduceMotion: false,
  callsign: "CoachRufus",
};

export function defaultProfile(): Profile {
  return {
    ...defaultSettings,
    level: 1,
    xp: 0,
    coins: 0,
    streak: 0,
    lastPlayDate: "",
    seenIntro: {},
    seenBeats: {},
    seenOutro: {},
    lastHero: "vex",
    lastMain: "damage_boost",
    lastBackup: "more_time",
    lastPlanId: "",
    bossesBeaten: {},
    totals: { runs: 0, wins: 0, answered: 0, correct: 0 },
    gear: null,
    base: defaultBase(0),
    reviews: {},
  };
}

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function mergeProfile(saved: Partial<Profile> | null, settings?: Partial<Settings> | null): Profile {
  const base = defaultProfile();
  const merged = { ...base, ...(saved ?? {}), ...(settings ?? {}) };
  merged.callsign = (merged.callsign || "CoachRufus").slice(0, 16);
  if (merged.lastMain === merged.lastBackup) merged.lastBackup = "more_time";
  merged.seenIntro = merged.seenIntro ?? {};
  merged.seenBeats = merged.seenBeats ?? {};
  merged.seenOutro = merged.seenOutro ?? {};
  merged.bossesBeaten = merged.bossesBeaten ?? {};
  merged.totals = merged.totals ?? base.totals;
  merged.gear = merged.gear ?? null;
  merged.base = { ...defaultBase(0), ...(merged.base ?? {}) };
  merged.reviews = merged.reviews ?? {};
  return merged;
}

export function loadProfile(): Profile {
  const saved = readJSON<Partial<Profile>>(PROFILE_KEY);
  const settings = readJSON<Partial<Settings>>(SETTINGS_KEY);
  return mergeProfile(saved, settings);
}

export function saveProfile(profile: Profile): void {
  const settings: Settings = {
    sound: profile.sound,
    haptics: profile.haptics,
    reduceMotion: profile.reduceMotion,
    callsign: profile.callsign.slice(0, 16),
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function clearLocalKeys(): void {
  const drop: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("sq.v1.")) drop.push(key);
  }
  for (const key of drop) localStorage.removeItem(key);
}

function yesterday(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return todayISO(dt);
}

export function addXp(profile: Profile, xp: number): { profile: Profile; leveled: boolean; unlocks: string[] } {
  let level = profile.level;
  let cur = profile.xp + Math.max(0, xp);
  const start = level;
  const unlocks: string[] = [];
  let guard = 0;
  while (cur >= xpToNext(level) && guard < 40) {
    cur -= xpToNext(level);
    level += 1;
    guard += 1;
    if (level === 3) unlocks.push("Nova");
    if (level === 5) unlocks.push("Sage");
  }
  return { profile: { ...profile, level, xp: cur }, leveled: level > start, unlocks };
}

export function grantRewards(
  profile: Profile,
  xp: number,
  coins: number,
  won: boolean,
  answered: number,
  correct: number,
  countDay = won,
): { profile: Profile; leveled: boolean; unlocks: string[] } {
  const gained = addXp(profile, xp);
  const today = todayISO();
  let streak = profile.streak;
  let lastPlayDate = profile.lastPlayDate;
  if (countDay) {
    if (lastPlayDate === today) streak = Math.max(streak, 1);
    else if (lastPlayDate === yesterday(today)) streak = Math.max(1, streak + 1);
    else streak = 1;
    lastPlayDate = today;
  }
  return {
    profile: {
      ...gained.profile,
      coins: Math.max(0, profile.coins + coins),
      streak,
      lastPlayDate,
      totals: {
        runs: profile.totals.runs + 1,
        wins: profile.totals.wins + (won ? 1 : 0),
        answered: profile.totals.answered + answered,
        correct: profile.totals.correct + correct,
      },
    },
    leveled: gained.leveled,
    unlocks: gained.unlocks,
  };
}
