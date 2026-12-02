export type RunResult = "win" | "loss" | "quit" | "done";

export interface AttemptEvent {
  op_id: string;
  kind: "attempt";
  ts: string;
  plan_id: string;
  plan_version: number;
  unit_id: string;
  level_id: string;
  check_id: string;
  version_id: string;
  qtype: string;
  mode: string;
  correct: boolean;
  ms: number;
  confidence: number;
  hint_used: boolean;
  perk: string;
  run_id: string;
}

export interface RunEvent {
  op_id: string;
  kind: "run";
  ts: string;
  run_id: string;
  mode: string;
  plan_id: string;
  unit_id: string;
  level_id: string;
  hero: string;
  main_perk: string;
  backup_perk: string;
  result: RunResult;
  score: number;
  accuracy: number;
  best_combo: number;
  damage: number;
  fastest_ms: number;
  duration_s: number;
  waves: number;
  xp: number;
  coins: number;
}

export interface ExplainEvent {
  op_id: string;
  kind: "explain";
  ts: string;
  plan_id: string;
  unit_id: string;
  level_id: string;
  check_id: string;
  version_id: string;
  answer_text: string;
}

export interface MasteryEvent {
  op_id: string;
  kind: "mastery";
  ts: string;
  plan_id: string;
  unit_id: string;
  level_id: string;
  tier: number;
  stars: number;
  accuracy: number;
  attempts: number;
  last_played: string;
  next_review: string;
}

export type OutboxEvent = AttemptEvent | RunEvent | ExplainEvent | MasteryEvent;

export function opId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

export function makeAttempt(p: Omit<AttemptEvent, "op_id" | "kind" | "ts"> & { ts?: string }): AttemptEvent {
  return { op_id: opId(), kind: "attempt", ts: p.ts ?? new Date().toISOString(), ...strip(p) };
}

export function makeRun(p: Omit<RunEvent, "op_id" | "kind" | "ts"> & { ts?: string }): RunEvent {
  return { op_id: opId(), kind: "run", ts: p.ts ?? new Date().toISOString(), ...strip(p) };
}

export function makeExplain(p: Omit<ExplainEvent, "op_id" | "kind" | "ts"> & { ts?: string }): ExplainEvent {
  return {
    op_id: opId(),
    kind: "explain",
    ts: p.ts ?? new Date().toISOString(),
    ...strip(p),
    answer_text: p.answer_text.slice(0, 1200),
  };
}

export function makeMastery(p: Omit<MasteryEvent, "op_id" | "kind" | "ts"> & { ts?: string }): MasteryEvent {
  return { op_id: opId(), kind: "mastery", ts: p.ts ?? new Date().toISOString(), ...strip(p) };
}

function strip<T extends { ts?: string }>(p: T): Omit<T, "ts"> {
  const copy = { ...p };
  delete copy.ts;
  return copy;
}

/** A tiny scripted match used to prove the outbox shape. */
export function scriptedMatchEvents(now = "2026-11-23T14:00:00.000Z"): OutboxEvent[] {
  const run_id = "runscript0001";
  const attempt = makeAttempt({
    ts: now,
    plan_id: "how-engines-work",
    plan_version: 1,
    unit_id: "u1",
    level_id: "u1-l1",
    check_id: "u1-l1-k1",
    version_id: "u1-l1-k1-v1",
    qtype: "mc",
    mode: "drop_zone",
    correct: true,
    ms: 1400,
    confidence: 0,
    hint_used: false,
    perk: "damage_boost",
    run_id,
  });
  const run = makeRun({
    ts: now,
    run_id,
    mode: "drop_zone",
    plan_id: "how-engines-work",
    unit_id: "u1",
    level_id: "u1-l1",
    hero: "vex",
    main_perk: "damage_boost",
    backup_perk: "more_time",
    result: "win",
    score: 480,
    accuracy: 0.8,
    best_combo: 4,
    damage: 460,
    fastest_ms: 900,
    duration_s: 180,
    waves: 6,
    xp: 24,
    coins: 12,
  });
  const explain = makeExplain({
    ts: now,
    plan_id: "how-engines-work",
    unit_id: "u1",
    level_id: "u1-l1",
    check_id: "u1-l1-k1",
    version_id: "u1-l1-k1-v4",
    answer_text: "The fuel burns inside the cylinder.",
  });
  const mastery = makeMastery({
    ts: now,
    plan_id: "how-engines-work",
    unit_id: "u1",
    level_id: "u1-l1",
    tier: 2,
    stars: 1,
    accuracy: 0.66,
    attempts: 3,
    last_played: "2026-11-23",
    next_review: "2026-11-30",
  });
  return [attempt, run, explain, mastery];
}
