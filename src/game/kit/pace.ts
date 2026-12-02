/** Shared burst/beat director. Question time is the panel. Game time is the beat. */

export type PaceMode = "drop_zone" | "hold_the_line" | "path_defend";

export interface PaceStep {
  kind: "burst" | "beat" | "card";
  questions: number;
  beatMs: number;
  target: string;
}

export interface PaceTotals {
  qMs: number;
  gameMs: number;
  bursts: number;
  beats: number;
}

const FAST = new Set(["tf", "mc", "fill"]);

/** Prefer tf, mc and a short fill bank. Slow types only when nothing faster exists, or at a calm beat. */
export function routeTypes(types: string[], calm: boolean): { types: string[]; slow: boolean; budgetScale: number } {
  const fast = types.filter((type) => FAST.has(type));
  if (!calm && fast.length) return { types: fast, slow: false, budgetScale: 1 };
  if (fast.length && !types.some((type) => type === "order" || type === "match")) return { types: fast, slow: false, budgetScale: 1 };
  if (calm) return { types, slow: types.some((type) => type === "order" || type === "match"), budgetScale: types.some((type) => !FAST.has(type)) ? 1.6 : 1 };
  if (fast.length) return { types: fast, slow: false, budgetScale: 1 };
  return { types, slow: true, budgetScale: 1.6 };
}

/** Drop Zone: one question, then a 4.5s beat. Hold the Line: one burst per wave, then a 6s (last wave 7s) beat.
 *  Path defend: an 8s wave, then one question. The burst beatMs is the 1.8s why-line and counts as question time.
 */
export function paceScript(mode: PaceMode): PaceStep[] {
  const steps: PaceStep[] = [];
  if (mode === "path_defend") {
    for (let i = 1; i <= 3; i++) {
      steps.push({ kind: "beat", questions: 0, beatMs: 8000, target: "wave" });
      steps.push({ kind: "burst", questions: 1, beatMs: 1800, target: "why" });
    }
    return steps;
  }
  if (mode === "drop_zone") {
    for (let i = 1; i <= 6; i++) {
      steps.push({ kind: "burst", questions: 1, beatMs: 0, target: "" });
      steps.push({ kind: "beat", questions: 0, beatMs: 4500, target: i % 3 === 0 ? "dash" : i % 3 === 1 ? "crate" : "target" });
      if (i >= 2 && i <= 5) steps.push({ kind: "card", questions: 0, beatMs: 400, target: "extract" });
    }
    return steps;
  }
  for (let i = 1; i <= 8; i++) {
    const last = i === 8;
    steps.push({ kind: "burst", questions: last ? 2 : 1, beatMs: 0, target: "" });
    steps.push({
      kind: "beat",
      questions: 0,
      beatMs: last ? 7000 : 6000,
      target: i % 3 === 0 ? "enemy" : i % 3 === 1 ? "pad" : "tower",
    });
  }
  return steps;
}

export function paceShare(qMs: number, gameMs: number): number {
  const total = qMs + gameMs;
  if (total <= 0) return 0;
  return qMs / total;
}

/** 80% player, fixed answer time. Cards and beats are the scripted game time. Wrong taps add no extra pause. */
export function botPace(mode: PaceMode, answerMs = 3000): PaceTotals {
  const steps = paceScript(mode);
  let qMs = 0;
  let gameMs = 0;
  let bursts = 0;
  let beats = 0;
  for (const step of steps) {
    if (step.kind === "burst") {
      bursts += 1;
      qMs += step.questions * answerMs + step.beatMs;
    } else {
      beats += 1;
      gameMs += Math.min(10000, step.beatMs);
    }
  }
  return { qMs, gameMs, bursts, beats };
}

export function burstSizes(mode: PaceMode): number[] {
  return paceScript(mode).filter((step) => step.kind === "burst").map((step) => step.questions);
}

export function beatsFollowBursts(mode: PaceMode): boolean {
  const steps = paceScript(mode);
  for (let i = 0; i < steps.length; i++) {
    if (steps[i]!.kind !== "burst") continue;
    const next = steps[i + 1];
    if (!next || next.kind === "burst" || next.beatMs < 3000 || !next.target) return false;
  }
  return true;
}
