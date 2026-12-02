import type { Plan } from "./types.ts";

export interface ValidateResult {
  ok: boolean;
  errors: string[];
  plan: Plan | null;
}

const BIOMES = new Set([
  "forge", "forest", "ocean", "desert", "tundra", "sky", "city", "space", "ruins", "volcano", "lab", "stadium",
]);
const ACCENTS = new Set(["ember", "teal", "violet", "gold", "lime", "sky", "rose"]);
const ICONS = new Set([
  "gear", "flame", "bolt", "drop", "wind", "leaf", "atom", "planet", "globe", "book", "scroll", "crown",
  "sword", "shield", "compass", "map", "flask", "brain", "heart", "coin", "chart", "clock", "anchor",
  "mountain", "wave", "key", "piston", "spark",
]);
const MODES = new Set([
  "drop_zone", "boss_raid", "pickem", "idle_base", "hold_the_line", "card_battle", "escape_room", "block_blast",
]);
const GRADED = new Set(["mc", "tf", "order", "match", "fill"]);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ID = /^[a-z0-9][a-z0-9-]{0,47}$/;

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validatePlan(input: unknown): ValidateResult {
  const errors: string[] = [];
  const fail = (msg: string) => {
    errors.push(msg);
  };

  if (!isObj(input) || input.schema !== "sq-plan/1") {
    return {
      ok: false,
      errors: ["This file is not a Side Quest plan. The schema tag must be sq-plan/1."],
      plan: null,
    };
  }

  const ids = new Map<string, string>();
  const claim = (id: unknown, where: string) => {
    if (typeof id !== "string" || !ID.test(id)) {
      fail(`${where} has an id that is empty or uses characters we cannot store.`);
      return;
    }
    const prev = ids.get(id);
    if (prev) fail(`Duplicate id "${id}" (also used as ${prev}).`);
    else ids.set(id, where);
  };

  const str = (v: unknown, label: string, max: number, min = 1): string => {
    if (typeof v !== "string" || v.length < min) {
      fail(`${label} is missing.`);
      return "";
    }
    if (/[<>]/.test(v)) fail(`${label} contains angle brackets, which are not allowed.`);
    if (v.length > max) fail(`${label} is too long (max ${max}).`);
    return v;
  };

  const req = (obj: Obj, key: string, where: string) => {
    if (!(key in obj)) fail(`${where} is missing ${key}.`);
  };

  const extra = (obj: Obj, allowed: string[], where: string) => {
    for (const k of Object.keys(obj)) {
      if (!allowed.includes(k)) fail(`${where} has an unexpected field "${k}".`);
    }
  };

  extra(input, [
    "schema", "plan_id", "plan_version", "kind", "parent_plan_id", "title", "tagline", "author",
    "created_at", "language", "difficulty", "est_minutes", "review", "theme", "story", "sources", "units",
  ], "Plan");

  for (const key of ["schema", "plan_id", "plan_version", "kind", "title", "tagline", "author", "created_at", "theme", "story", "sources", "units"]) {
    req(input, key, "Plan");
  }

  const planId = str(input.plan_id, "Plan id", 60);
  if (planId && !SLUG.test(planId)) fail("Plan id must be a short slug of lowercase words.");

  if (typeof input.plan_version !== "number" || !Number.isInteger(input.plan_version) || input.plan_version < 1 || input.plan_version > 999) {
    fail("Plan version must be a whole number from 1 to 999.");
  }
  if (input.kind !== "world" && input.kind !== "review") fail("Plan kind must be world or review.");
  if (input.kind === "review") {
    if (typeof input.parent_plan_id !== "string" || !SLUG.test(input.parent_plan_id)) {
      fail("A review plan needs a parent plan id.");
    }
  }
  str(input.title, "Title", 40);
  str(input.tagline, "Tagline", 90);
  str(input.author, "Author", 40);
  if (typeof input.created_at !== "string" || Number.isNaN(Date.parse(input.created_at))) {
    fail("Created date is not a real date and time.");
  }
  if (input.language !== undefined && (typeof input.language !== "string" || !/^[a-z]{2}(-[A-Z]{2})?$/.test(input.language))) {
    fail("Language must look like en or en-US.");
  }
  if (input.difficulty !== undefined && input.difficulty !== "intro" && input.difficulty !== "intermediate" && input.difficulty !== "advanced") {
    fail("Difficulty must be intro, intermediate, or advanced.");
  }
  if (input.est_minutes !== undefined && (typeof input.est_minutes !== "number" || input.est_minutes < 5 || input.est_minutes > 600)) {
    fail("Estimated minutes must be between 5 and 600.");
  }
  if (input.review !== undefined) {
    if (!isObj(input.review)) fail("Review block is not an object.");
    else {
      extra(input.review, ["intervals_days"], "Review");
      const days = input.review.intervals_days;
      if (days !== undefined) {
        if (!Array.isArray(days) || days.length < 1 || days.length > 4) fail("Review intervals need 1 to 4 day counts.");
        else if (days.some((n) => typeof n !== "number" || n < 1 || n > 365)) fail("A review interval must be 1 to 365 days.");
      }
    }
  }

  if (!isObj(input.theme)) fail("Theme is missing.");
  else {
    extra(input.theme, ["biome", "accent", "emblem", "enemy_names"], "Theme");
    for (const k of ["biome", "accent", "emblem", "enemy_names"]) req(input.theme, k, "Theme");
    if (!BIOMES.has(String(input.theme.biome))) fail("Theme biome is not one this app knows.");
    if (!ACCENTS.has(String(input.theme.accent))) fail("Theme accent is not one of the seven colors.");
    if (!ICONS.has(String(input.theme.emblem))) fail("Theme emblem is not a known icon.");
    const names = input.theme.enemy_names;
    if (!Array.isArray(names) || names.length < 3 || names.length > 6) fail("A world needs 3 to 6 enemy names.");
    else {
      const seen = new Set<string>();
      for (const n of names) {
        str(n, "Enemy name", 24);
        if (typeof n === "string") {
          if (seen.has(n)) fail(`Enemy name "${n}" is repeated.`);
          seen.add(n);
        }
      }
    }
  }

  if (!isObj(input.story)) fail("Story is missing.");
  else {
    extra(input.story, ["intro", "outro"], "Story");
    str(input.story.intro, "Story intro", 280);
    str(input.story.outro, "Story outro", 280);
  }

  const sourceIds = new Set<string>();
  if (!Array.isArray(input.sources) || input.sources.length < 1 || input.sources.length > 40) {
    fail("A plan needs 1 to 40 sources.");
  } else {
    for (const src of input.sources) {
      if (!isObj(src)) {
        fail("A source is not an object.");
        continue;
      }
      extra(src, ["source_id", "title", "publisher", "url", "accessed"], "Source");
      claim(src.source_id, "source");
      if (typeof src.source_id === "string") sourceIds.add(src.source_id);
      str(src.title, "Source title", 120);
      str(src.publisher, "Source publisher", 80);
      const httpsScheme = "https:" + "//";
      if (typeof src.url !== "string" || !src.url.startsWith(httpsScheme) || src.url.length > 300) {
        fail("A source link must use the https scheme.");
      }
      if (typeof src.accessed !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(src.accessed)) {
        fail("A source needs an accessed date as YYYY-MM-DD.");
      }
    }
  }

  const checkSourceIds = (arr: unknown, where: string) => {
    if (!Array.isArray(arr) || arr.length < 1 || arr.length > 4) {
      fail(`${where} needs 1 to 4 sources.`);
      return;
    }
    const seen = new Set<string>();
    for (const id of arr) {
      if (typeof id !== "string" || seen.has(id)) fail(`${where} has a bad or repeated source id.`);
      else seen.add(id);
      if (typeof id === "string" && !sourceIds.has(id)) {
        fail(`${where} cites an unknown source "${id}".`);
      }
    }
  };

  const checkVersion = (v: unknown, where: string) => {
    if (!isObj(v)) {
      fail(`${where} is not an object.`);
      return;
    }
    claim(v.version_id, "version");
    str(v.hint, `${where} hint`, 140);
    str(v.why, `${where} why`, 240);
    checkSourceIds(v.source_ids, where);
    const t = v.type;
    if (t === "mc") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "prompt", "choices", "answer"], where);
      str(v.prompt, `${where} prompt`, 160);
      if (!Array.isArray(v.choices) || v.choices.length < 3 || v.choices.length > 5) {
        fail(`${where} needs 3 to 5 choices.`);
      } else {
        const seen = new Set<string>();
        for (const c of v.choices) {
          const text = str(c, `${where} choice`, 80);
          if (seen.has(text)) fail(`${where} repeats a choice.`);
          seen.add(text);
        }
        if (typeof v.answer !== "number" || !Number.isInteger(v.answer) || v.answer < 0 || v.answer >= v.choices.length) {
          fail(`${where} answer is outside its choice list.`);
        }
      }
    } else if (t === "tf") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "statement", "answer"], where);
      str(v.statement, `${where} statement`, 160);
      if (typeof v.answer !== "boolean") fail(`${where} true/false answer must be true or false.`);
    } else if (t === "order") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "prompt", "items_in_order"], where);
      str(v.prompt, `${where} prompt`, 160);
      if (!Array.isArray(v.items_in_order) || v.items_in_order.length < 3 || v.items_in_order.length > 6) {
        fail(`${where} needs 3 to 6 steps to order.`);
      } else {
        const seen = new Set<string>();
        for (const item of v.items_in_order) {
          const text = str(item, `${where} step`, 48);
          if (seen.has(text)) fail(`${where} repeats a step.`);
          seen.add(text);
        }
      }
    } else if (t === "match") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "prompt", "pairs"], where);
      str(v.prompt, `${where} prompt`, 160);
      if (!Array.isArray(v.pairs) || v.pairs.length < 3 || v.pairs.length > 5) {
        fail(`${where} needs 3 to 5 pairs.`);
      } else {
        for (const p of v.pairs) {
          if (!isObj(p)) {
            fail(`${where} has a broken pair.`);
            continue;
          }
          extra(p, ["left", "right"], where);
          str(p.left, `${where} pair left`, 32);
          str(p.right, `${where} pair right`, 48);
        }
      }
    } else if (t === "fill") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "prompt", "answer", "accept", "bank"], where);
      if (typeof v.prompt !== "string" || v.prompt.split("___").length - 1 !== 1) {
        fail(`${where} is missing the blank ___.`);
      } else str(v.prompt, `${where} prompt`, 160);
      const answer = str(v.answer, `${where} answer`, 32);
      if (v.accept !== undefined) {
        if (!Array.isArray(v.accept) || v.accept.length > 6) fail(`${where} accept list is too long.`);
        else for (const a of v.accept) str(a, `${where} accepted answer`, 32);
      }
      if (!Array.isArray(v.bank) || v.bank.length < 3 || v.bank.length > 6) {
        fail(`${where} word bank needs 3 to 6 tiles.`);
      } else {
        const seen = new Set<string>();
        for (const b of v.bank) {
          const text = str(b, `${where} bank tile`, 32);
          if (seen.has(text)) fail(`${where} repeats a bank tile.`);
          seen.add(text);
        }
        if (answer && !v.bank.includes(answer)) fail(`${where} answer is not in its word bank.`);
      }
    } else if (t === "explain") {
      extra(v, ["version_id", "type", "hint", "why", "source_ids", "prompt", "rubric", "model_answer"], where);
      str(v.prompt, `${where} prompt`, 200);
      str(v.model_answer, `${where} model answer`, 400);
      if (!Array.isArray(v.rubric) || v.rubric.length < 2 || v.rubric.length > 4) fail(`${where} rubric needs 2 to 4 points.`);
      else for (const r of v.rubric) str(r, `${where} rubric point`, 120);
    } else {
      fail(`${where} has a question type this app cannot grade.`);
    }
  };

  const checkCheck = (c: unknown, where: string, cardPool: Set<string>) => {
    if (!isObj(c)) {
      fail(`${where} is not an object.`);
      return;
    }
    extra(c, ["check_id", "concept", "difficulty", "card_ids", "mode_hints", "versions"], where);
    claim(c.check_id, "check");
    str(c.concept, `${where} concept`, 60);
    if (typeof c.difficulty !== "number" || c.difficulty < 1 || c.difficulty > 3) {
      fail(`${where} difficulty must be 1, 2, or 3.`);
    }
    if (!Array.isArray(c.card_ids) || c.card_ids.length < 1 || c.card_ids.length > 4) {
      fail(`${where} needs 1 to 4 cards.`);
    } else {
      const seen = new Set<string>();
      for (const id of c.card_ids) {
        if (typeof id !== "string" || seen.has(id)) fail(`${where} repeats a card.`);
        if (typeof id === "string") seen.add(id);
        if (typeof id !== "string" || !cardPool.has(id)) {
          fail(`${where} points at a card that is not in this level.`);
        }
      }
    }
    if (c.mode_hints !== undefined) {
      if (!Array.isArray(c.mode_hints) || c.mode_hints.length > 4) fail(`${where} has too many mode hints.`);
      else {
        const seen = new Set<string>();
        for (const m of c.mode_hints) {
          if (typeof m !== "string" || !MODES.has(m) || seen.has(m)) fail(`${where} has a bad mode hint.`);
          seen.add(String(m));
        }
      }
    }
    if (!Array.isArray(c.versions) || c.versions.length < 3 || c.versions.length > 8) {
      fail(`${where} needs 3 to 8 versions.`);
    } else {
      let graded = 0;
      c.versions.forEach((v, i) => {
        if (isObj(v) && typeof v.type === "string" && GRADED.has(v.type)) graded += 1;
        checkVersion(v, `${where} version ${i + 1}`);
      });
      if (graded < 3) fail(`${where} needs at least 3 graded questions (not counting explain).`);
    }
  };

  const checkVisual = (v: unknown, where: string) => {
    if (!isObj(v) || typeof v.type !== "string") {
      fail(`${where} visual is missing.`);
      return;
    }
    if (v.type === "stat") {
      extra(v, ["type", "value", "label"], where);
      str(v.value, `${where} stat`, 12);
      str(v.label, `${where} stat label`, 40);
    } else if (v.type === "steps" || v.type === "cycle") {
      extra(v, ["type", "items"], where);
      if (!Array.isArray(v.items) || v.items.length < 2 || v.items.length > 6) fail(`${where} needs 2 to 6 steps.`);
      else for (const item of v.items) str(item, `${where} step`, 28);
    } else if (v.type === "compare") {
      extra(v, ["type", "left", "right"], where);
      for (const side of ["left", "right"] as const) {
        const s = v[side];
        if (!isObj(s)) {
          fail(`${where} compare side is missing.`);
          continue;
        }
        extra(s, ["label", "points"], `${where} ${side}`);
        str(s.label, `${where} ${side} label`, 20);
        if (!Array.isArray(s.points) || s.points.length < 1 || s.points.length > 3) fail(`${where} ${side} needs 1 to 3 points.`);
        else for (const p of s.points) str(p, `${where} point`, 36);
      }
    } else if (v.type === "parts") {
      extra(v, ["type", "center", "parts"], where);
      str(v.center, `${where} center`, 24);
      if (!Array.isArray(v.parts) || v.parts.length < 2 || v.parts.length > 6) fail(`${where} needs 2 to 6 parts.`);
      else for (const p of v.parts) str(p, `${where} part`, 24);
    } else if (v.type === "timeline") {
      extra(v, ["type", "events"], where);
      if (!Array.isArray(v.events) || v.events.length < 2 || v.events.length > 5) fail(`${where} timeline needs 2 to 5 events.`);
      else {
        for (const e of v.events) {
          if (!isObj(e)) {
            fail(`${where} timeline event is broken.`);
            continue;
          }
          extra(e, ["when", "label"], where);
          str(e.when, `${where} when`, 12);
          str(e.label, `${where} event`, 32);
        }
      }
    } else if (v.type === "emblem") {
      extra(v, ["type", "icon", "caption"], where);
      if (!ICONS.has(String(v.icon))) fail(`${where} emblem icon is unknown.`);
      str(v.caption, `${where} caption`, 40);
    } else fail(`${where} visual type is unknown.`);
  };

  if (!Array.isArray(input.units) || input.units.length < 1 || input.units.length > 8) {
    fail("A world needs 1 to 8 regions.");
  } else {
    for (const unit of input.units) {
      if (!isObj(unit)) {
        fail("A region is not an object.");
        continue;
      }
      extra(unit, ["unit_id", "title", "region_name", "story_beat", "levels", "boss"], "Region");
      claim(unit.unit_id, "region");
      const uname = typeof unit.title === "string" ? unit.title : "Region";
      str(unit.title, "Region title", 40);
      str(unit.region_name, "Region name", 32);
      str(unit.story_beat, `${uname} story`, 200);
      const unitCards = new Set<string>();
      const unitChecks = new Set<string>();
      if (!Array.isArray(unit.levels) || unit.levels.length < 1 || unit.levels.length > 6) {
        fail(`${uname} needs 1 to 6 levels.`);
      } else {
        for (const level of unit.levels) {
          if (!isObj(level)) {
            fail("A level is not an object.");
            continue;
          }
          extra(level, ["level_id", "title", "objective", "mode_hints", "cards", "checks"], "Level");
          claim(level.level_id, "level");
          const lname = typeof level.title === "string" ? level.title : "Level";
          str(level.title, "Level title", 40);
          str(level.objective, `${lname} objective`, 120);
          if (level.mode_hints !== undefined) {
            if (!Array.isArray(level.mode_hints) || level.mode_hints.length > 4) fail(`${lname} has too many mode hints.`);
            else {
              const seen = new Set<string>();
              for (const m of level.mode_hints) {
                if (typeof m !== "string" || !MODES.has(m) || seen.has(m)) fail(`${lname} has a bad mode hint.`);
                seen.add(String(m));
              }
            }
          }
          const levelCards = new Set<string>();
          if (!Array.isArray(level.cards) || level.cards.length < 1 || level.cards.length > 4) {
            fail(`${lname} needs 1 to 4 learn cards.`);
          } else {
            for (const card of level.cards) {
              if (!isObj(card)) {
                fail("A card is not an object.");
                continue;
              }
              extra(card, ["card_id", "title", "body", "visual", "source_ids"], "Card");
              claim(card.card_id, "card");
              if (typeof card.card_id === "string") {
                levelCards.add(card.card_id);
                unitCards.add(card.card_id);
              }
              str(card.title, "Card title", 40);
              str(card.body, "Card body", 320);
              checkVisual(card.visual, typeof card.title === "string" ? card.title : "Card");
              checkSourceIds(card.source_ids, typeof card.title === "string" ? card.title : "Card");
            }
          }
          if (!Array.isArray(level.checks) || level.checks.length < 3 || level.checks.length > 10) {
            fail(`${lname} needs 3 to 10 checks.`);
          } else {
            for (const c of level.checks) {
              if (isObj(c) && typeof c.check_id === "string") unitChecks.add(c.check_id);
              checkCheck(c, typeof c === "object" && c && "concept" in c ? String((c as Obj).concept) : lname, levelCards);
            }
          }
        }
      }
      if (!isObj(unit.boss)) fail(`${uname} is missing its boss.`);
      else {
        const boss = unit.boss;
        extra(boss, ["boss_id", "name", "title", "intro_line", "defeat_line", "check_ids", "checks"], "Boss");
        claim(boss.boss_id, "boss");
        str(boss.name, "Boss name", 32);
        str(boss.title, "Boss title", 40);
        str(boss.intro_line, "Boss intro", 140);
        str(boss.defeat_line, "Boss defeat line", 140);
        if (!Array.isArray(boss.check_ids) || boss.check_ids.length < 4 || boss.check_ids.length > 20) {
          fail(`${uname} boss needs 4 to 20 linked checks.`);
        } else {
          const seen = new Set<string>();
          for (const id of boss.check_ids) {
            if (typeof id !== "string" || seen.has(id)) fail(`${uname} boss repeats a check.`);
            if (typeof id === "string") seen.add(id);
            if (typeof id !== "string" || !unitChecks.has(id)) {
              fail(`${uname} boss lists a check that is not in this region.`);
            }
          }
        }
        if (boss.checks !== undefined) {
          if (!Array.isArray(boss.checks) || boss.checks.length > 4) fail(`${uname} boss has too many extra checks.`);
          else {
            for (const c of boss.checks) {
              if (isObj(c) && typeof c.check_id === "string") unitChecks.add(c.check_id);
              checkCheck(c, `${uname} boss check`, unitCards);
            }
          }
        }
      }
    }
  }

  const angleHits = findAngles(input);
  for (const hit of angleHits) {
    if (!errors.some((e) => e.includes("angle brackets"))) {
      fail(`Text contains angle brackets, which are not allowed (${hit}).`);
    }
  }

  return { ok: errors.length === 0, errors, plan: errors.length === 0 ? (input as unknown as Plan) : null };
}

function findAngles(v: unknown): string[] {
  const hits: string[] = [];
  const walk = (node: unknown) => {
    if (typeof node === "string") {
      if (node.includes("<") || node.includes(">")) hits.push(node.slice(0, 48));
    } else if (Array.isArray(node)) node.forEach(walk);
    else if (isObj(node)) Object.values(node).forEach(walk);
  };
  walk(v);
  return hits;
}
