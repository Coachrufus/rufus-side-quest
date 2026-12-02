export type MedalMode = "drop_zone" | "hold_the_line" | "boss_raid" | "pickem";

export interface DropMedalInput {
  result: "win" | "loss" | "quit" | "done";
  extracted: boolean;
  fullClear: boolean;
  zone: number;
  accuracy: number;
  hits: number;
  contract: boolean;
}

export interface HoldMedalInput {
  result: "win" | "loss" | "quit" | "done";
  lives: number;
  maxLives: number;
  accuracy: number;
  bossSeconds: number;
}

export interface MedalSlot {
  best: number;
  pb: number;
  pbTimeline: number[];
}

const NAMES = ["", "Bronze", "Silver", "Gold", "S-Rank"];

export function medalName(rank: number): string {
  return NAMES[rank] ?? "";
}

export function dropMedal(input: DropMedalInput): number {
  if (input.result === "quit") return 0;
  let rank = 0;
  if (input.extracted && input.zone >= 2) rank = 1;
  if (input.fullClear) rank = 1;
  if ((input.extracted && input.zone >= 4 && input.accuracy >= 0.75) || (input.fullClear && input.accuracy >= 0.75)) rank = Math.max(rank, 2);
  if (input.fullClear && input.accuracy >= 0.85) rank = 3;
  if (input.fullClear && input.accuracy >= 0.92 && input.hits <= 1 && input.contract) rank = 4;
  return rank;
}

export function holdMedal(input: HoldMedalInput): number {
  if (input.result !== "win") return 0;
  const lost = Math.max(0, input.maxLives - input.lives);
  let rank = 1;
  if (input.lives >= 14) rank = 2;
  if (input.lives >= 18 && input.accuracy >= 0.8) rank = 3;
  if (lost === 0 && input.accuracy >= 0.9 && input.bossSeconds > 0 && input.bossSeconds <= 40) rank = 4;
  return rank;
}

export function nextMedalName(rank: number): string {
  if (rank >= 4) return "S-Rank";
  return NAMES[rank + 1] || "Bronze";
}

export function replayLabel(rank: number): string {
  if (rank >= 4) return "Run it back · beat your PB";
  return `Run it back · chase ${nextMedalName(rank)}`;
}

export function nextMedalGap(mode: MedalMode, rank: number, stats: { zone: number; accuracy: number; lives: number; fullClear: boolean }): string {
  if (rank >= 4) return "S-Rank is yours. Beat the pace.";
  if (mode === "drop_zone") {
    if (rank < 1) return `Bronze: extract at zone 2+ (you: zone ${stats.zone})`;
    if (rank < 2) return `Silver: zone 4+ at 75%+ (you: zone ${stats.zone}, ${Math.round(stats.accuracy * 100)}%)`;
    if (rank < 3) return `Gold: Full Clear with 85%+ (you: zone ${stats.zone}, ${Math.round(stats.accuracy * 100)}%)`;
    return `S-Rank: Full Clear, 92%+, 1 hit, contract (you: ${Math.round(stats.accuracy * 100)}%)`;
  }
  if (rank < 2) return `Silver: win with 14+ lives (you: ${stats.lives})`;
  if (rank < 3) return `Gold: win with 18+ lives and 80%+ (you: ${stats.lives}, ${Math.round(stats.accuracy * 100)}%)`;
  return `S-Rank: no lives lost, 90%+, boss in 40s (you: ${Math.round(stats.accuracy * 100)}%)`;
}

/** Score now versus the PB sample from the same 5s bucket. */
export function pbChip(score: number, second: number, timeline: number[] | null | undefined): { text: string; tone: "mint" | "coral" | "neutral" } {
  if (!timeline || timeline.length === 0) return { text: "First run", tone: "neutral" };
  const index = Math.max(0, Math.min(timeline.length - 1, Math.floor(second / 5)));
  const delta = Math.round(score - (timeline[index] ?? 0));
  if (delta >= 0) return { text: `+${delta.toLocaleString("en-US")} vs PB`, tone: "mint" };
  return { text: `${delta.toLocaleString("en-US")} vs PB`, tone: "coral" };
}

export function medalComing(mode: string): boolean {
  return mode === "boss_raid" || mode === "pickem";
}

export const MEDAL_KEY = "sq.v1.ui.medals";
export const COACH_KEY = "sq.v1.ui.coach";

type MedalBook = Record<string, Record<string, MedalSlot>>;
type CoachBook = Record<string, Record<string, boolean>>;

function readBook<T>(key: string): Record<string, T> {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "{}") as Record<string, T>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function readMedals(player: string): Record<string, MedalSlot> {
  const book = readBook<Record<string, MedalSlot>>(MEDAL_KEY);
  return book[player] ?? {};
}

export function writeMedal(player: string, slotKey: string, slot: MedalSlot): void {
  const book = readBook<Record<string, MedalSlot>>(MEDAL_KEY) as MedalBook;
  const mine = { ...(book[player] ?? {}) };
  const prev = mine[slotKey];
  mine[slotKey] = {
    best: Math.max(prev?.best ?? 0, slot.best),
    pb: Math.max(prev?.pb ?? 0, slot.pb),
    pbTimeline: slot.pb > (prev?.pb ?? 0) ? slot.pbTimeline : (prev?.pbTimeline ?? slot.pbTimeline),
  };
  book[player] = mine;
  localStorage.setItem(MEDAL_KEY, JSON.stringify(book));
}

export function readCoach(player: string): Record<string, boolean> {
  const book = readBook<Record<string, boolean>>(COACH_KEY);
  return book[player] ?? {};
}

export function markCoach(player: string, tip: string): void {
  const book = readBook<Record<string, boolean>>(COACH_KEY) as CoachBook;
  book[player] = { ...(book[player] ?? {}), [tip]: true };
  localStorage.setItem(COACH_KEY, JSON.stringify(book));
}
