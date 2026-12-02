import type { Check, Version } from "../plan/types.ts";
import { GRADED } from "../plan/types.ts";

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], rng: Rng): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i];
    a[i] = a[j]!;
    a[j] = tmp!;
  }
  return a;
}

export interface ServerState {
  history: string[];
  bags: Record<string, string[]>;
  missLock: Record<string, string>;
  lastServed: Record<string, string>;
  lastType: Record<string, string>;
}

export function createServer(): ServerState {
  return { history: [], bags: {}, missLock: {}, lastServed: {}, lastType: {} };
}

export function noteMiss(server: ServerState, checkId: string): void {
  const vid = server.lastServed[checkId];
  if (vid) server.missLock[checkId] = vid;
}

function eligibleOf(check: Check, includeExplain: boolean): Version[] {
  return check.versions.filter((v) => includeExplain || GRADED.has(v.type));
}

/** Serve the next version of a check. History is the last 12 version ids for the plan. */
export function serveCheck(
  check: Check,
  server: ServerState,
  rng: Rng,
  opts?: { includeExplain?: boolean },
): Version {
  const includeExplain = opts?.includeExplain ?? false;
  const eligible = eligibleOf(check, includeExplain);
  if (eligible.length === 0) throw new Error(`No versions for ${check.check_id}`);
  const bagKey = `${check.check_id}:${includeExplain ? "all" : "graded"}`;
  const byId = new Map(eligible.map((v) => [v.version_id, v]));
  let bag = (server.bags[bagKey] ?? []).filter((id) => byId.has(id));
  if (bag.length === 0) bag = shuffle(eligible.map((v) => v.version_id), rng);

  const hist = new Set(server.history);
  const locked = server.missLock[check.check_id];
  const lastType = server.lastType[check.check_id];
  let bestIdx = 0;
  let best = -Infinity;
  for (let i = 0; i < bag.length; i++) {
    const vid = bag[i]!;
    const v = byId.get(vid);
    if (!v) continue;
    let score = 100 - i * 0.01;
    const inHist = hist.has(vid);
    const altOutside = eligible.some((e) => e.version_id !== vid && !hist.has(e.version_id));
    if (inHist && altOutside) score -= 100;
    if (locked && vid === locked && eligible.length > 1) score -= 80;
    if (locked && lastType && v.type !== lastType) score += 25;
    if (!inHist) score += 10;
    if (score > best) {
      best = score;
      bestIdx = i;
    }
  }
  const chosenId = bag.splice(bestIdx, 1)[0]!;
  server.bags[bagKey] = bag;
  const chosen = byId.get(chosenId)!;
  server.history.push(chosenId);
  if (server.history.length > 12) server.history.splice(0, server.history.length - 12);
  server.lastServed[check.check_id] = chosenId;
  server.lastType[check.check_id] = chosen.type;
  delete server.missLock[check.check_id];
  return chosen;
}
