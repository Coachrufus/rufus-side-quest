export interface Source {
  source_id: string;
  title: string;
  publisher: string;
  url: string;
  accessed: string;
}

export interface Side {
  label: string;
  points: string[];
}

export type Visual =
  | { type: "stat"; value: string; label: string }
  | { type: "steps"; items: string[] }
  | { type: "cycle"; items: string[] }
  | { type: "compare"; left: Side; right: Side }
  | { type: "parts"; center: string; parts: string[] }
  | { type: "timeline"; events: { when: string; label: string }[] }
  | { type: "emblem"; icon: string; caption: string };

export interface Card {
  card_id: string;
  title: string;
  body: string;
  visual: Visual;
  source_ids: string[];
}

export interface Pair {
  left: string;
  right: string;
}

export interface Version {
  version_id: string;
  type: "mc" | "tf" | "order" | "match" | "fill" | "explain";
  hint: string;
  why: string;
  source_ids: string[];
  prompt?: string;
  choices?: string[];
  answer?: number | boolean | string;
  statement?: string;
  items_in_order?: string[];
  pairs?: Pair[];
  bank?: string[];
  accept?: string[];
  rubric?: string[];
  model_answer?: string;
}

export interface Check {
  check_id: string;
  concept: string;
  difficulty: number;
  card_ids: string[];
  mode_hints?: string[];
  versions: Version[];
}

export interface Level {
  level_id: string;
  title: string;
  objective: string;
  mode_hints?: string[];
  cards: Card[];
  checks: Check[];
}

export interface Boss {
  boss_id: string;
  name: string;
  title: string;
  intro_line: string;
  defeat_line: string;
  check_ids: string[];
  checks?: Check[];
}

export interface Unit {
  unit_id: string;
  title: string;
  region_name: string;
  story_beat: string;
  levels: Level[];
  boss: Boss;
}

export interface Plan {
  schema: "sq-plan/1";
  plan_id: string;
  plan_version: number;
  kind: "world" | "review";
  parent_plan_id?: string;
  title: string;
  tagline: string;
  author: string;
  created_at: string;
  language?: string;
  difficulty?: "intro" | "intermediate" | "advanced";
  est_minutes?: number;
  review?: { intervals_days?: number[] };
  theme: {
    biome: string;
    accent: string;
    emblem: string;
    enemy_names: string[];
  };
  story: { intro: string; outro: string };
  sources: Source[];
  units: Unit[];
}

import { WORLD_ACCENTS, accentHex } from "../../ui/theme.ts";

export const ACCENTS: Record<string, string> = WORLD_ACCENTS;

export const GRADED = new Set(["mc", "tf", "order", "match", "fill"]);

export function accentOf(plan: Plan): string {
  return accentHex(plan.theme.accent);
}
