import type { Check, Plan, Version } from "../plan/types.ts";
import { validatePlan } from "../plan/validate.ts";
import { createServer, mulberry32, noteMiss, serveCheck, shuffle, type Rng, type ServerState } from "../engine/serve.ts";
import { PACK_SOURCES } from "./packs/index.ts";

export const CONTENT_SEEN = "sq.v1.content.seen";

export interface ServedCard {
  id: string;
  packId: string;
  checkId: string;
  levelId: string;
  unitId: string;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  difficulty: number;
  tags: string[];
  version: Version;
}

export interface QuestionService {
  next(prefer?: "mc" | "any"): ServedCard | null;
  noteMiss(checkId: string): void;
  seen(): string[];
  server: ServerState;
}

interface Row {
  plan: Plan;
  unitId: string;
  levelId: string;
  check: Check;
}

export function loadBundledPlans(extra: unknown[] = []): Plan[] {
  const plans: Plan[] = [];
  const seen = new Set<string>();
  for (const raw of [...PACK_SOURCES, ...extra]) {
    const checked = validatePlan(raw);
    if (!checked.ok || !checked.plan) continue;
    if (seen.has(checked.plan.plan_id)) continue;
    seen.add(checked.plan.plan_id);
    plans.push(checked.plan);
  }
  return plans;
}

function rowsOf(plans: Plan[]): Row[] {
  const rows: Row[] = [];
  for (const plan of plans) {
    for (const unit of plan.units) {
      for (const level of unit.levels) {
        for (const check of level.checks) {
          rows.push({ plan, unitId: unit.unit_id, levelId: level.level_id, check });
        }
      }
    }
  }
  return rows;
}

function viewOf(row: Row, version: Version): ServedCard | null {
  const tags = [row.check.concept];
  if (version.type === "mc" && Array.isArray(version.choices) && typeof version.answer === "number") {
    return {
      id: version.version_id,
      packId: row.plan.plan_id,
      checkId: row.check.check_id,
      levelId: row.levelId,
      unitId: row.unitId,
      prompt: version.prompt || "",
      choices: version.choices.slice(0, 4),
      answer: version.answer,
      why: version.why,
      difficulty: row.check.difficulty,
      tags,
      version,
    };
  }
  if (version.type === "tf" && typeof version.answer === "boolean") {
    return {
      id: version.version_id,
      packId: row.plan.plan_id,
      checkId: row.check.check_id,
      levelId: row.levelId,
      unitId: row.unitId,
      prompt: version.statement || version.prompt || "",
      choices: ["True", "False"],
      answer: version.answer ? 0 : 1,
      why: version.why,
      difficulty: row.check.difficulty,
      tags,
      version,
    };
  }
  if (!version.version_id) return null;
  return {
    id: version.version_id,
    packId: row.plan.plan_id,
    checkId: row.check.check_id,
    levelId: row.levelId,
    unitId: row.unitId,
    prompt: version.prompt || version.statement || "",
    choices: version.choices?.slice(0, 4) ?? [],
    answer: typeof version.answer === "number" ? version.answer : 0,
    why: version.why,
    difficulty: row.check.difficulty,
    tags,
    version,
  };
}

/** The only question door. Uses the live picker (history, bags, miss lock, last type). */
export function createQuestionService(plans: Plan[], rng: Rng = mulberry32(1), server: ServerState = createServer()): QuestionService {
  const runSeen = new Set<string>();
  const pool = rowsOf(plans);

  function next(prefer: "mc" | "any" = "any"): ServedCard | null {
    const order = shuffle(pool, rng);
    for (const row of order) {
      const versions = row.check.versions.filter((version) => {
        if (runSeen.has(version.version_id)) return false;
        if (prefer === "mc") return version.type === "mc";
        return version.type === "mc" || version.type === "tf" || version.type === "fill" || version.type === "order" || version.type === "match";
      });
      if (!versions.length) continue;
      const served = serveCheck({ ...row.check, versions }, server, rng, { includeExplain: false });
      if (runSeen.has(served.version_id)) continue;
      runSeen.add(served.version_id);
      const card = viewOf(row, served);
      if (card) return card;
    }
    return null;
  }

  return {
    server,
    seen: () => [...runSeen],
    noteMiss(checkId: string) {
      noteMiss(server, checkId);
    },
    next,
  };
}

export function seenKey(packId: string, checkId: string, versionId: string): string {
  return `${packId}|${checkId}|${versionId}`;
}

export function readSeenKeys(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONTENT_SEEN) || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function rememberCard(card: ServedCard): string {
  const key = seenKey(card.packId, card.checkId, card.id);
  const cur = readSeenKeys();
  if (!cur.includes(key)) {
    cur.push(key);
    localStorage.setItem(CONTENT_SEEN, JSON.stringify(cur));
  }
  return key;
}
