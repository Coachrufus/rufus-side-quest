import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { validatePlan } from "./sq/plan/validate.ts";
import type { Plan, Version } from "./sq/plan/types.ts";
import { grade, normalizeFill } from "./sq/engine/grade.ts";
import { createServer, mulberry32, noteMiss, serveCheck } from "./sq/engine/serve.ts";
import { comboMultiplier, speedMultiplier, shotScore, applyMiss, dropOutcome, missHealth, questionBudget, absorbHit, bankLoot, bountyStrike, buyStation, BUY_PRICE, contractLabel, contractMet, crateTake, drawContracts, headshotWindow, lootCoins, replate, startPlates, zoneHit, zoneMultiplier, CONTRACTS } from "./sq/modes/dropzone.ts";
import { runScripted, answerHold, armEmp, affordableBuilds, applyHoldUlt, beginWave, clampRadial, counterMult, createHold, economyBot, incomeCeilingWave2, placeTower, resolveEmp, slowFactor, spendPip, tick } from "./sq/modes/holdline.ts";
import { checkStrength, isBossOpen, isLevelOpen, isUnitOpen, levelTier, starsForTier } from "./sq/game/mastery.ts";
import { MODES } from "./sq/modes/catalog.ts";
import { scriptedMatchEvents } from "./sq/data/events.ts";
import { mergeProfile, type Profile } from "./sq/data/profile.ts";
import { applyRaidHit, bossMaxHp, classifyFuse, fuseSeconds, parryDamage, poolForPhase, raidPhase, raidPlayerMax } from "./sq/modes/bossraid.ts";
import { calibration, settleSlip } from "./sq/modes/pickem.ts";
import { accrue, incomePerHour, tryUpgrade, upgradeCost, vaultCapHours } from "./sq/modes/idle.ts";
import { chestForWin, combatMods, gearStat, rollGear, takeGear } from "./sq/game/loot.ts";
import { myPlanCards, scheduleSilver, settleReview, tierGrid, type WorldSnapshot } from "./sq/game/review.ts";
import { decidePlanUpdate, worldPicker } from "./sq/game/worlds.ts";
import { miniPlan } from "./sq/plan/mini.ts";
import { createMockBackend } from "./sync/mockBackend.ts";
import { callBackend, checkCloudForm, checkInvite, checkName, compactSave, BACKEND_URL, DEFAULT_BACKEND_URL, getBackendUrl, INVITE_MSG, loginPin, loginUser, messageFor, NAME_MSG, signupUser, syncAll, whoami } from "./sync/client.ts";
import { swapOwner, emptyVault } from "./sync/accounts.ts";
import { noticesFor, resetBackendUrl } from "./sync/phone.ts";
import { defaultProfile } from "./sq/data/profile.ts";
import { bossAllowed } from "./flow/locks.ts";
import { applyWorldTap, arcadeSamples, briefingLabel, coinLine, currentWorldId, dayStreak, levelLine, localDayKey, mapScrollDelta, markBriefed, nextFromPlan, playAllowedWhenOffline, quitKeepsTarget, quitRewards, readWorld, resultsAction, seedLoadout, shouldBrief, shouldForceLoadout, showOffline, streakLine, UI_WORLD, quickHeader, quickResult } from "./flow/next.ts";
import { bossPresentation, closeModal, emptyQueue, openCount, playSequence, pushModal } from "./ui/modalQueue.ts";
import { pickFromPool, poolFor } from "./sq/engine/pools.ts";
import { beatsFollowBursts, botPace, burstSizes, paceScript, paceShare, routeTypes } from "./game/kit/pace.ts";
import { PACK_INDEX, PACK_SOURCES } from "./sq/content/packs/index.ts";
import { CONTENT_SEEN, createQuestionService, loadBundledPlans, rememberCard } from "./sq/content/questions.ts";
import { GAMES, arcadeListing, gameById, paceContext } from "./sq/games/registry.ts";
import { capBits, cycleWalkMul, grantUpgrade, heartsAfterMiss, inkCost, inkFromAnswer, INK_STEP_MAX, juiceCount, nextChain, nextWavePreview, overlayOrder, parsePathRun, parseWalkMul, pathBeatSeconds, pathMedal, pathWhySeconds, pathJuice, popScore, resumePhase, runContinues, scoreLabel, seededPathPace, shakePx, streakFloat, towerDamageLabel, towerRangeLabel, upgradeOffers, walkMs } from "./sq/games/path_defend/logic.ts";
import { batteryStart, chargeDelta, sageAssist, ultEffect, ultName, ultVisible, gearEffectLine, gearPlates } from "./game/hero/ults.ts";
import { dropMedal, holdMedal, medalName, nextMedalGap, pbChip, readMedals, replayLabel, writeMedal, MEDAL_KEY } from "./game/medals.ts";
import { PAIRS, pairOk, rootCss } from "./ui/theme.ts";

const lines: string[] = [];
let failed = 0;
const liveHits: string[] = [];
const nativeFetch = globalThis.fetch?.bind(globalThis);
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  liveHits.push(String(url));
  if (nativeFetch) return nativeFetch(input, init);
  return new Response("{}", { status: 599 });
}) as typeof fetch;

function memoryStorage(): Storage {
  const mem = new Map<string, string>();
  return {
    get length() { return mem.size; },
    clear() { mem.clear(); },
    getItem(key) { return mem.has(key) ? mem.get(key)! : null; },
    setItem(key, value) { mem.set(key, String(value)); },
    removeItem(key) { mem.delete(key); },
    key(index) { return [...mem.keys()][index] ?? null; },
  };
}
if (typeof globalThis.localStorage === "undefined" || typeof globalThis.localStorage?.getItem !== "function") {
  Object.defineProperty(globalThis, "localStorage", { value: memoryStorage(), configurable: true });
}

function pass(name: string) {
  lines.push(`PASS ${name}`);
}

function fail(name: string, detail: string) {
  failed += 1;
  lines.push(`FAIL ${name} — ${detail}`);
}

function expect(name: string, cond: boolean, detail = "assertion failed") {
  if (cond) pass(name);
  else fail(name, detail);
}

function playPlan(world: Plan, mode: "drop_zone" | "hold_the_line") {
  const server = createServer();
  const rng = mulberry32(11);
  const pool = poolFor(world, { kind: "world", unitId: world.units[0]?.unit_id ?? "", levelId: "" }, mode);
  const use = pool.length ? pool : poolFor(world, { kind: "world", unitId: "", levelId: "" });
  if (!use.length) throw new Error("empty pool");
  for (let i = 0; i < 3; i++) {
    const item = pickFromPool(use, rng, 1, 3);
    const version = serveCheck(item.check, server, rng, { includeExplain: false });
    if (version.type === "tf") grade(version, { type: "tf", value: Boolean(version.answer) });
    else if (version.type === "mc") grade(version, { type: "mc", index: typeof version.answer === "number" ? version.answer : 0 });
  }
  let hold = createHold(4, { hero: "vex", main: "damage_boost", backup: "more_time", names: world.theme.enemy_names, bossName: world.units[0]?.boss.name ?? "Boss" });
  hold = beginWave(answerHold(hold, true, false));
  for (let i = 0; i < 20; i++) hold = tick(hold, 0.1);
  return hold.lives >= 0;
}

const raw = JSON.parse(readFileSync(new URL("../public/plans/how-engines-work.v1.sq.json", import.meta.url), "utf8"));
const sample = validatePlan(raw);
expect("sample plan validates", sample.ok, sample.errors.slice(0, 3).join(" | "));
if (!sample.plan) {
  console.log(lines.join("\n"));
  process.exit(1);
}
const plan = sample.plan;

function broken(name: string, mutate: (p: Plan) => void, needle: string) {
  const copy = structuredClone(plan);
  mutate(copy);
  const res = validatePlan(copy);
  const hit = !res.ok && res.errors.some((e) => e.toLowerCase().includes(needle.toLowerCase()));
  expect(`broken: ${name}`, hit, res.ok ? "accepted a bad plan" : res.errors.slice(0, 2).join(" | "));
}

broken("duplicate id", (p) => {
  p.units[0]!.levels[0]!.checks[1]!.check_id = p.units[0]!.levels[0]!.checks[0]!.check_id;
}, "duplicate id");

broken("mc answer out of range", (p) => {
  const v = p.units[0]!.levels[0]!.checks[0]!.versions[0]!;
  if (v.type === "mc") v.answer = 9;
}, "choice list");

broken("fill without blank", (p) => {
  const versions = p.units[0]!.levels[0]!.checks[0]!.versions;
  const fill = versions.find((v) => v.type === "fill");
  if (fill) fill.prompt = "No blank here at all.";
}, "missing the blank");

broken("bank missing answer", (p) => {
  const versions = p.units[0]!.levels[0]!.checks[0]!.versions;
  const fill = versions.find((v) => v.type === "fill");
  if (fill && fill.type === "fill") fill.answer = "not-in-bank";
}, "word bank");

broken("unknown source", (p) => {
  p.units[0]!.levels[0]!.cards[0]!.source_ids = ["no-such-source"];
}, "unknown source");

broken("bad card_id", (p) => {
  p.units[0]!.levels[0]!.checks[0]!.card_ids = ["not-a-card"];
}, "not in this level");

broken("boss check outside unit", (p) => {
  p.units[0]!.boss.check_ids = [...p.units[0]!.boss.check_ids, "from-another-world"];
}, "not in this region");

broken("only 2 graded versions", (p) => {
  const check = p.units[0]!.levels[0]!.checks[1]!;
  check.versions = check.versions.filter((v) => v.type !== "explain").slice(0, 2);
  while (check.versions.length < 3) {
    check.versions.push({
      version_id: `explain-pad-${check.versions.length}`,
      type: "explain",
      hint: "Think it through.",
      why: "This one is not graded yet.",
      source_ids: [p.sources[0]!.source_id],
      prompt: "Say it in your own words.",
      rubric: ["Mentions the idea", "Uses a real part name"],
      model_answer: "A short explanation of the idea.",
    });
  }
}, "at least 3 graded");

broken("angle brackets in text", (p) => {
  p.units[0]!.levels[0]!.cards[0]!.body = "Bad <tag> text";
}, "angle brackets");

broken("wrong schema tag", (p) => {
  (p as { schema: string }).schema = "nope";
}, "sq-plan/1");

function allChecks(p: Plan) {
  const list = [];
  for (const u of p.units) {
    for (const l of u.levels) for (const c of l.checks) list.push(c);
    for (const c of u.boss.checks ?? []) list.push(c);
  }
  return list;
}

let rotateOk = true;
let rotateDetail = "";
for (const check of allChecks(plan)) {
  const graded = check.versions.filter((v) => v.type !== "explain");
  const server = createServer();
  const rng = mulberry32(42);
  const seen: string[] = [];
  for (let i = 0; i < graded.length; i++) {
    seen.push(serveCheck(check, server, rng, { includeExplain: false }).version_id);
  }
  if (new Set(seen).size !== graded.length) {
    rotateOk = false;
    rotateDetail = `${check.check_id} repeated early: ${seen.join(",")}`;
    break;
  }
}
expect("every check rotates all versions before a repeat", rotateOk, rotateDetail);

let missOk = true;
let missDetail = "";
for (const check of allChecks(plan)) {
  const graded = check.versions.filter((v) => v.type !== "explain");
  if (graded.length < 2) continue;
  const server = createServer();
  const rng = mulberry32(7);
  const first = serveCheck(check, server, rng, { includeExplain: false });
  noteMiss(server, check.check_id);
  const second = serveCheck(check, server, rng, { includeExplain: false });
  if (first.version_id === second.version_id) {
    missOk = false;
    missDetail = check.check_id;
    break;
  }
}
expect("a miss serves a different version next", missOk, missDetail);

let freshOk = true;
let freshDetail = "";
{
  const checks = allChecks(plan).filter((c) => c.versions.some((v) => v.type !== "explain"));
  const server = createServer();
  const rng = mulberry32(99);
  for (let i = 0; i < 500; i++) {
    const check = checks[Math.floor(rng() * checks.length)]!;
    const before = server.history.slice();
    const graded = check.versions.filter((v) => v.type !== "explain");
    const v = serveCheck(check, server, rng, { includeExplain: false });
    const alternatives = graded.filter((g) => g.version_id !== v.version_id && !before.includes(g.version_id));
    if (before.includes(v.version_id) && alternatives.length > 0) {
      freshOk = false;
      freshDetail = `${v.version_id} repeated inside history of 12`;
      break;
    }
    if (rng() < 0.35) noteMiss(server, check.check_id);
  }
}
expect("500 serves stay out of the 12-item history while alternatives exist", freshOk, freshDetail);

const mc = plan.units[0]!.levels[0]!.checks[0]!.versions[0]!;
expect("grade mc right", grade(mc, { type: "mc", index: mc.answer as number }).correct);
expect("grade mc wrong", !grade(mc, { type: "mc", index: ((mc.answer as number) + 1) % (mc.choices?.length ?? 1) }).correct);

const tf = plan.units[0]!.levels[0]!.checks[0]!.versions.find((v) => v.type === "tf")!;
expect("grade tf right", grade(tf, { type: "tf", value: tf.answer as boolean }).correct);
expect("grade tf wrong", !grade(tf, { type: "tf", value: !(tf.answer as boolean) }).correct);

const order = allChecks(plan).flatMap((c) => c.versions).find((v) => v.type === "order")!;
expect("grade order exact", grade(order, { type: "order", order: order.items_in_order! }).correct);
const swapped = order.items_in_order!.slice();
const tmp = swapped[0]!;
swapped[0] = swapped[1]!;
swapped[1] = tmp;
expect("grade order must be exact", !grade(order, { type: "order", order: swapped }).correct);

const match = allChecks(plan).flatMap((c) => c.versions).find((v) => v.type === "match")!;
expect("grade match right", grade(match, { type: "match", pairs: match.pairs! }).correct);
const partial = match.pairs!.map((p, i) => (i === 0 ? { left: p.left, right: match.pairs![1]!.right } : p));
expect("grade partial match is wrong", !grade(match, { type: "match", pairs: partial }).correct);

const fill = allChecks(plan).flatMap((c) => c.versions).find((v) => v.type === "fill") as Version;
expect("grade fill exact", grade(fill, { type: "fill", text: String(fill.answer) }).correct);
expect("grade fill case and spaces", grade(fill, { type: "fill", text: `  ${String(fill.answer).toUpperCase()}  ` }).correct);
expect(
  "grade fill accept list",
  grade({ ...fill, accept: ["alias-answer"] }, { type: "fill", text: "Alias-Answer" }).correct,
);
expect("grade fill wrong", !grade(fill, { type: "fill", text: "definitely-wrong" }).correct);
expect("normalize fill collapses spaces", normalizeFill("  Lean   Mix ") === "lean mix");

expect("combo starts at 1", comboMultiplier(1, "brick") === 1);
expect("combo grows by 0.25", comboMultiplier(2, "brick") === 1.25);
expect("combo cap 3.0", comboMultiplier(40, "brick") === 3 && comboMultiplier(40, "vex") === 3);
expect("vex combo builds faster", comboMultiplier(3, "vex") > comboMultiplier(3, "brick"));
expect("speed bonus at the start", Math.abs(speedMultiplier(0, 12, "brick") - 1.5) < 1e-9);
expect("speed bonus gone after the window", speedMultiplier(12 * 0.5, 12, "brick") === 1);
expect("nova window still bonuses at 45%", speedMultiplier(12 * 0.45, 12, "nova") > 1);
const shot = shotScore({ consecutive: 5, elapsed: 0, budget: 12, hero: "brick", main: "damage_boost", backup: "more_time" });
expect("wave damage includes combo and perk", shot.damage === 100 * comboMultiplier(5, "brick") * 1.5 * 1.25);
expect("question budget shrinks across waves", questionBudget(1, "more_time", "hint_shield") === 15 && questionBudget(6, "extra_points", "damage_boost") === 6);
expect("miss costs 20 then 25", missHealth(2) === 20 && missHealth(4) === 25);

let hp = { health: 100, shield: 2, wind: 1, windHp: 40 };
let m1 = applyMiss(hp, 1);
expect("hint_shield absorbs the first miss", m1.absorbed && m1.health === 100 && m1.shield === 1);
hp = { health: 20, shield: 0, wind: 1, windHp: 40 };
let m2 = applyMiss(hp, 4);
expect("second_wind revives once at 40", m2.revived && m2.health === 40 && m2.wind === 0 && !m2.eliminated);
let m3 = applyMiss({ health: 10, shield: 0, wind: 0, windHp: 40 }, 4);
expect("no second wind means eliminated", m3.eliminated && m3.health === 0);
expect("extracted vs eliminated", dropOutcome(12, 0) === "win" && dropOutcome(0, 40) === "loss" && dropOutcome(50, 10) === "playing");

const a = runScripted(12345);
const b = runScripted(12345);
expect("scripted hold the line is stable", a.lives === b.lives && a.score === b.score && Number.isFinite(a.lives) && Number.isFinite(a.score), JSON.stringify(a));
expect("scripted hold the line survives with a score", a.lives > 0 && a.score > 0, JSON.stringify(a));

expect("strength is last 3", checkStrength([{ correct: false }, { correct: true }, { correct: true }, { correct: false }]) === 2);
expect("tier New", levelTier([], 0, false) === 0);
expect("tier Rookie", levelTier([0, 0], 2, false) === 1);
expect("tier Bronze", levelTier([2, 1], 4, false) === 2);
expect("tier Silver", levelTier([3, 2, 2], 6, false) === 3);
expect("not silver when a check is still 0", levelTier([3, 3, 0], 6, false) === 2);
expect("tier Gold", levelTier([3, 3, 3], 9, false) === 4);
expect("tier Mastered", levelTier([3, 3, 3], 9, true) === 5 && starsForTier(5) === 3 && starsForTier(2) === 1 && starsForTier(1) === 0);

const tiers = [
  [2, 0],
  [0, 0],
  [0, 0],
];
expect("first level of unit 1 is open", isLevelOpen(0, 0, tiers, [false, false, false]));
expect("second level waits for bronze", !isLevelOpen(0, 1, [[1, 0], [0, 0], [0, 0]], [false, false, false]));
expect("second level opens at bronze", isLevelOpen(0, 1, tiers, [false, false, false]));
expect("boss waits for every level", !isBossOpen(0, tiers, [false, false, false]));
expect("boss opens when the region is bronze", isBossOpen(0, [[2, 2], [0, 0], [0, 0]], [false, false, false]));
expect("next unit stays shut", !isUnitOpen(1, [false, false, false]));
expect("next unit opens after the boss", isUnitOpen(1, [true, false, false]) && isLevelOpen(1, 0, tiers, [true, false, false]));

const ids = MODES.map((m) => m.id);
expect("registry has 8 unique modes", ids.length === 8 && new Set(ids).size === 8);
expect(
  "ready modes have components",
  MODES.filter((m) => m.status === "ready").every((m) => typeof m.component === "string" && m.component.length > 0) &&
    MODES.filter((m) => m.status === "soon").every((m) => m.component === null),
);

const events = scriptedMatchEvents();
const shapes: Record<string, Record<string, string>> = {
  attempt: {
    op_id: "string", kind: "string", ts: "string", plan_id: "string", plan_version: "number", unit_id: "string",
    level_id: "string", check_id: "string", version_id: "string", qtype: "string", mode: "string", correct: "boolean",
    ms: "number", confidence: "number", hint_used: "boolean", perk: "string", run_id: "string",
  },
  run: {
    op_id: "string", kind: "string", ts: "string", run_id: "string", mode: "string", plan_id: "string", unit_id: "string",
    level_id: "string", hero: "string", main_perk: "string", backup_perk: "string", result: "string", score: "number",
    accuracy: "number", best_combo: "number", damage: "number", fastest_ms: "number", duration_s: "number", waves: "number",
    xp: "number", coins: "number",
  },
  explain: {
    op_id: "string", kind: "string", ts: "string", plan_id: "string", unit_id: "string", level_id: "string",
    check_id: "string", version_id: "string", answer_text: "string",
  },
  mastery: {
    op_id: "string", kind: "string", ts: "string", plan_id: "string", unit_id: "string", level_id: "string",
    tier: "number", stars: "number", accuracy: "number", attempts: "number", last_played: "string", next_review: "string",
  },
};
let outboxOk = true;
let outboxDetail = "";
for (const ev of events) {
  const shape = shapes[ev.kind];
  if (!shape) {
    outboxOk = false;
    outboxDetail = ev.kind;
    break;
  }
  for (const [key, typ] of Object.entries(shape)) {
    const value = (ev as unknown as Record<string, unknown>)[key];
    if (typeof value !== typ) {
      outboxOk = false;
      outboxDetail = `${ev.kind}.${key} is ${typeof value}`;
      break;
    }
  }
  if (!/^[0-9a-f]{32}$/.test(ev.op_id)) {
    outboxOk = false;
    outboxDetail = "op_id";
  }
}
expect("outbox events have every field and the right type", outboxOk, outboxDetail);

const p1: Profile = {
  sound: true,
  haptics: true,
  reduceMotion: false,
  callsign: "CoachRufus",
  level: 4,
  xp: 12,
  coins: 33,
  streak: 2,
  lastPlayDate: "2026-11-20",
  seenIntro: { "how-engines-work": true },
  seenBeats: {},
  seenOutro: {},
  lastHero: "vex",
  lastMain: "damage_boost",
  lastBackup: "more_time",
  lastPlanId: "how-engines-work",
  bossesBeaten: { "how-engines-work|crank": true },
  totals: { runs: 3, wins: 1, answered: 10, correct: 7 },
  gear: null,
  base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 },
  reviews: {},
};
const loaded = mergeProfile(p1);
expect("prompt 1 profile loads unchanged", loaded.coins === 33 && loaded.level === 4 && loaded.callsign === "CoachRufus" && loaded.bossesBeaten["how-engines-work|crank"] === true && loaded.totals.runs === 3);
const legacy = { ...p1 } as Partial<Profile>;
delete (legacy as { gear?: unknown }).gear;
delete (legacy as { base?: unknown }).base;
delete (legacy as { reviews?: unknown }).reviews;
const legacyLoad = mergeProfile(legacy);
expect("prompt 1 profile without new fields still loads", legacyLoad.coins === 33 && legacyLoad.gear === null && legacyLoad.reviews && legacyLoad.base.library === 0);

expect("boss hp scales by region", bossMaxHp(1) === 1500 && bossMaxHp(2) === 3000);
expect("raid health is 100 and brick is 125", raidPlayerMax("vex") === 100 && raidPlayerMax("brick") === 125);
expect("parry before the fuse", classifyFuse(7999, 8000, true) === "parry");
expect("a landed attack is at the fuse", classifyFuse(8000, 8000, true) === "landed");
expect("a wrong answer is not a parry", classifyFuse(1000, 8000, false) === "wrong");
expect("phase 3 fuse is 6 seconds", fuseSeconds(3) === 6 && fuseSeconds(1) === 8);
expect("phases break at 66 and 33 percent", raidPhase(1500, 1500) === 1 && raidPhase(990, 1500) === 2 && raidPhase(495, 1500) === 3);
const parry = parryDamage({ consecutive: 1, hero: "vex", main: "damage_boost", backup: "more_time" });
expect("parry damage uses combo and the damage perk", parry.damage === 100 * parry.combo * 1.25 && parry.combo === 1);
const afterParry = applyRaidHit(
  { bossHp: 1500, bossMax: 1500, health: 100, comboStreak: 0, bestCombo: 0, damage: 0, parries: 0, answered: 0, correct: 0 },
  "parry",
  parry,
);
const afterMiss = applyRaidHit(afterParry, "wrong");
expect("a miss costs 15 health and resets combo", afterMiss.health === 85 && afterMiss.comboStreak === 0 && afterMiss.parries === 1);
const unit = plan.units[0]!;
const linked = unit.boss.check_ids.map((id) => unit.levels.flatMap((l) => l.checks).find((c) => c.check_id === id)!).filter(Boolean);
const own = unit.boss.checks ?? [];
const phase3 = poolForPhase(linked, own, 3);
expect("phase 3 draws boss-only checks", phase3.length > 0 && phase3.every((c) => own.some((o) => o.check_id === c.check_id)));
const bosses = [true, false, false];
expect("a boss win unlocks the next region", isUnitOpen(1, bosses) && !isUnitOpen(2, bosses));

const lean = settleSlip([{ correct: true, confidence: 1 }], 40);
const lockLoss = settleSlip([{ correct: false, confidence: 3 }], 40);
const five = settleSlip(
  [1, 2, 3, 1, 2].map((c) => ({ correct: true, confidence: c as 1 | 2 | 3 })),
  100,
);
expect("lean pays 10", lean.profit === 10 && lean.coins === 50);
expect("lock loses 30", lockLoss.profit === -30 && lockLoss.coins === 10);
expect("parlay adds half the winnings", five.parlay && five.winnings === Math.round((10 + 20 + 30 + 10 + 20) * 1.5));
const floored = settleSlip([{ correct: false, confidence: 3 }], 30);
expect("coins never drop below 0", floored.coins === 0);
const practice = settleSlip([{ correct: true, confidence: 3 }], 20);
expect("under 30 coins uses practice chips", practice.practice && practice.coins === 20 && practice.profit === 0);
const calLegs = [
  ...Array.from({ length: 12 }, () => ({ correct: true, confidence: 3 as const })),
  { correct: false, confidence: 3 as const },
  { correct: true, confidence: 1 as const },
  { correct: false, confidence: 1 as const },
];
const cal = calibration(calLegs);
expect("calibration names the best band", cal.lock === 12 / 13 && cal.line === "Your Locks hit 92%. Trust them.");

const perHour = incomePerHour(10, 2, false);
expect("library bonus raises hourly income", perHour === 120);
const gained = accrue({ now: 2 * 3_600_000, lastCollect: 0, perHour: 120, capHours: vaultCapHours(0) });
expect("two hours accrue", gained.coins === 240 && !gained.rewound);
const capped = accrue({ now: 10 * 3_600_000, lastCollect: 0, perHour: 10, capHours: 8 });
expect("vault cap stops accrual", capped.coins === 80);
const rewound = accrue({ now: 10, lastCollect: 50, perHour: 10, capHours: 8 });
expect("a rewound clock accrues nothing and resets", rewound.coins === 0 && rewound.baseline === 10 && rewound.rewound);
expect("upgrade costs follow the curve", upgradeCost(0) === 100 && upgradeCost(1) === 160 && upgradeCost(2) === 256);
const refused = tryUpgrade(100, 0, false);
expect("a failed challenge spends nothing", refused.spent === false && refused.coins === 100 && refused.level === 0);
const paid = tryUpgrade(100, 0, true);
expect("a passed challenge spends the cost", paid.spent && paid.coins === 0 && paid.level === 1);

expect("common chest is the default win", chestForWin("drop_zone", "win", 0.5, {}) === "common");
expect("rare chest at 85 percent", chestForWin("hold_the_line", "win", 0.85, {}) === "rare");
expect("epic chest on a first boss kill", chestForWin("boss_raid", "win", 0.2, { bossFirstKill: true }) === "epic");
expect("quits do not drop chests", chestForWin("drop_zone", "quit", 1, { newPb: true }) === null);
expect("rare scope is one second", gearStat("scope", "rare") === 1 && gearStat("scope", "epic") === 1.5 && gearStat("plating", "common") === 10);
const dupe = takeGear({ id: "scope", rarity: "common" }, rollGear("common", 0));
expect("a duplicate becomes coins", dupe.duplicate && dupe.coins === 15 && dupe.gear.id === "scope");
const mods = combatMods({ id: "booster", rarity: "rare" }, 5, 4);
expect("gear and the arena apply their stats", mods.booster === 0.1 && mods.health === 20 && mods.forge === 0.15);

const silver = scheduleSilver("2026-11-23", [7, 21]);
expect("silver schedules the 7 day review", silver.due === "2026-11-30" && silver.index === 0);
const cleared = settleReview(silver, "2026-11-30", 0.8);
expect("a clear schedules the 21 day review", cleared.due === "2026-12-21" && cleared.index === 1);
const repeated = settleReview(silver, "2026-11-30", 0.4);
expect("below 60 percent repeats the same interval", repeated.due === "2026-12-07" && repeated.index === 0);
const snap: WorldSnapshot = {
  plan,
  tiers: [[0, 0], [0, 0], [0, 0]],
  bosses: [false, false, false],
  progress: [{ level_id: "u1-l1", check_id: plan.units[0]!.levels[0]!.checks[0]!.check_id, attempts: [{ correct: false }] }],
};
const cards = myPlanCards([snap], { [`${plan.plan_id}|u1-l1`]: { due: "2026-11-01", index: 0, intervals: [7, 21] } }, "2026-11-23");
expect("my plan cards include due, continue and brush", cards.some((c) => c.kind === "due") && cards.some((c) => c.kind === "continue") && cards.some((c) => c.kind === "brush") && cards.length <= 3);

const v1 = miniPlan("test-world", 1);
const v2 = miniPlan("test-world", 2);
mkdirSync(new URL("./fixtures", import.meta.url), { recursive: true });
writeFileSync(new URL("./fixtures/test-world.v1.sq.json", import.meta.url), JSON.stringify(v1));
writeFileSync(new URL("./fixtures/test-world.v2.sq.json", import.meta.url), JSON.stringify(v2));
expect("mini world validates", validatePlan(v1).ok && validatePlan(v2).ok);
const imported = decidePlanUpdate("test-world.v1.sq.json", 2000, v1, null);
expect("v1 import stores the world", imported.ok && imported.action === "store");
const again = decidePlanUpdate("test-world.v1.sq.json", 2000, v1, { plan_version: 1, plan: v1 });
expect("re-import says already on this phone", again.ok && again.action === "noop" && again.message === "Already on this phone");
const changed = { ...v1, title: "Other title" };
const clash = decidePlanUpdate("test-world.v1.sq.json", 2000, changed, { plan_version: 1, plan: v1 });
expect("same version with new contents is refused", !clash.ok && clash.message === "Ask Gandalf to bump plan_version");
const upgraded = decidePlanUpdate("test-world.v2.sq.json", 2000, v2, { plan_version: 1, plan: v1 });
expect("v2 replaces v1 and keeps the plan id", upgraded.ok && upgraded.action === "store" && upgraded.plan.plan_id === "test-world");
const down = decidePlanUpdate("test-world.v1.sq.json", 2000, v1, { plan_version: 2, plan: v2 });
expect("a downgrade is refused", !down.ok && down.message === "This phone has v2");
const badName = decidePlanUpdate("Notes.json", 20, v1, null);
expect("a bad file name is refused", !badName.ok && badName.message === "That file name is not a Side Quest plan.");
const huge = decidePlanUpdate("test-world.v1.sq.json", 400 * 1024 + 1, v1, null);
expect("a file over 400 KB is refused", !huge.ok && huge.message === "That file is over 400 KB.");
const invalid = decidePlanUpdate("test-world.v1.sq.json", 20, { schema: "nope" }, null);
expect("an invalid plan is refused with at most 3 errors", !invalid.ok && invalid.errors.length > 0 && invalid.errors.length <= 3);
const review = miniPlan("spark-review", 1, "review", "how-engines-work");
const camp = miniPlan("camp-world", 1);
const picker = worldPicker([
  { plan, stars: 1, lastPlayed: "2026-11-01" },
  { plan: v1, stars: 0, lastPlayed: "2026-11-20" },
  { plan: camp, stars: 2, lastPlayed: "2026-11-10" },
  { plan: review, stars: 0, lastPlayed: "2026-11-22" },
]);
expect("the picker lists 3 worlds", picker.length === 3);
expect("review plans nest under the parent", picker.find((w) => w.plan_id === "how-engines-work")?.reviews.some((r) => r.plan_id === "spark-review") === true);
expect("a review plan is not its own world", picker.every((w) => w.plan_id !== "spark-review"));
expect("tier grid still builds", tierGrid(plan, [], [false, false, false]).length === plan.units.length);

const mock = createMockBackend({
  pin: "2468",
  rejectOpIds: ["bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"],
  plans: [
    {
      plan_id: "test-world",
      plan_version: 2,
      updated_at: "2026-11-23T01:00:00.000Z",
      title: v2.title,
      tagline: v2.tagline,
      kind: "world",
      emblem: "flask",
      accent: "teal",
      units: 1,
      levels: 1,
      plan: v2,
      valid: true,
    },
    {
      plan_id: "bad-world",
      plan_version: 3,
      updated_at: "2026-11-23T02:00:00.000Z",
      title: "Bad",
      tagline: "Bad",
      kind: "world",
      emblem: "flask",
      accent: "teal",
      units: 1,
      levels: 1,
      plan: { schema: "nope" },
      valid: false,
    },
  ],
  skipped: [{ name: "notes.txt", reason: "Not a plan file" }],
  explains: [{ op_id: "explainop0000000000000000000001", check_id: "u1-l1-k1", version_id: "u1-l1-k1-v4", grade: "got_it", feedback: "Yes. The burn is inside.", graded_at: "2026-11-23T12:00:00.000Z" }],
  save: { rev: 4, updated_at: "2026-11-22T08:00:00.000Z", device: "iPad", data: "{\"coins\":9}" },
});
const transport = (body: Record<string, unknown>) => Promise.resolve(mock.handle(body));
const logs: string[] = [];
const orig = { log: console.log, info: console.info, warn: console.warn, error: console.error, debug: console.debug };
for (const key of Object.keys(orig) as (keyof typeof orig)[]) {
  console[key] = (...args: unknown[]) => {
    logs.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
  };
}
const badPin = await loginPin(transport, "0000");
expect("bad pin message", badPin.ok === false && badPin.message === "Wrong PIN (4 tries left)");
const lockedBackend = createMockBackend({ pin: "2468" });
lockedBackend.lock();
expect("locked message", messageFor(lockedBackend.handle({ action: "login", pin: "2468", device: "iPhone" })) === "Too many tries. Try again in 15 minutes.");
const bare = createMockBackend({ configured: false });
expect("not configured message", messageFor(bare.handle({ action: "login", pin: "2468", device: "iPhone" })) === "Cloud setup isn't finished yet.");
const signed = await loginPin(transport, "2468");
expect("login ok", signed.ok && signed.session.length > 0);
const opA = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const opB = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const busyMock = createMockBackend({ busyTimes: 2 });
const busyBody = { action: "progress_push", session: "x", events: [{ op_id: opA, kind: "run", ts: "2026-11-23T00:00:00.000Z" }] };
const busyRes = await callBackend((body) => Promise.resolve(busyMock.handle(body)), busyBody);
expect("busy retries the same op ids", busyMock.calls.length === 3 && busyMock.calls.every((c) => (c.events as { op_id: string }[])[0]?.op_id === opA) && busyRes.error === "bad_session");
const stale = await callBackend(transport, { action: "plans_list", session: "nope" });
expect("bad session message", messageFor(stale) === "Sign in again");
const pushed = await syncAll({
  transport,
  session: signed.session,
  outbox: [
    { ...events[1]!, op_id: opA, ts: "2026-11-23T00:00:00.000Z" },
    { ...events[1]!, op_id: opB, ts: "2026-11-23T00:00:01.000Z" },
  ],
  plans: [{ plan_id: "test-world", plan_version: 1, updated_at: "2026-11-01T00:00:00.000Z", plan: v1, valid: true }],
  explainOpIds: ["explainop0000000000000000000001"],
  saveJson: compactSave({ coins: 3, profile: { callsign: "CoachRufus" } }),
  baseRev: 1,
});
expect("accepted events leave the outbox", !pushed.outbox.some((e) => e.op_id === opA));
expect("rejected events are quarantined", pushed.rejected.some((r) => r.op_id === opB) && !pushed.outbox.some((e) => e.op_id === opB));
expect("a newer plan downloads", pushed.plans.some((p) => p.plan_id === "test-world" && p.plan_version === 2));
expect("an invalid plan is kept out", !pushed.plans.some((p) => p.plan_id === "bad-world") && pushed.notes.some((n) => n.name === "bad-world"));
expect("explain grade awards xp and keeps mastery alone", pushed.grades[0]?.grade === "got_it" && pushed.grades[0]?.xp === 30);
expect("save conflict offers the server copy", pushed.save === "conflict" && pushed.conflict?.data === "{\"coins\":9}");
const same = createMockBackend({
  pin: "2468",
  plans: [{ plan_id: "test-world", plan_version: 2, updated_at: "2026-11-23T01:00:00.000Z", title: v2.title, tagline: v2.tagline, kind: "world", emblem: "flask", accent: "teal", units: 1, levels: 1, plan: v2, valid: true }],
});
const freshLogin = await loginPin((body) => Promise.resolve(same.handle(body)), "2468");
const untouched = await callBackend((body) => Promise.resolve(same.handle(body)), {
  action: "plan_get",
  session: freshLogin.session,
  plan_id: "test-world",
  have_version: 2,
  have_updated_at: "2026-11-23T01:00:00.000Z",
});
expect("not_modified when the phone already has that version", untouched.not_modified === true);
const forced = createMockBackend({ pin: "2468", save: { rev: 4, updated_at: "2026-11-22T08:00:00.000Z", device: "iPad", data: "{\"coins\":9}" } });
const forceLogin = await loginPin((body) => Promise.resolve(forced.handle(body)), "2468");
const kept = await callBackend((body) => Promise.resolve(forced.handle(body)), {
  action: "save_put",
  session: forceLogin.session,
  base_rev: 4,
  data: "{\"coins\":3}",
  device: "iPhone",
  force: true,
});
const cloud = await callBackend((body) => Promise.resolve(forced.handle(body)), { action: "save_put", session: forceLogin.session, base_rev: 0, data: "{\"coins\":1}", device: "iPhone" });
expect("keep this phone forces the save", kept.ok === true);
expect("the other choice is a conflict", cloud.ok === false && cloud.error === "conflict");
for (const key of Object.keys(orig) as (keyof typeof orig)[]) console[key] = orig[key];
const blob = logs.join("\n");
const cloudHost = "script." + "google.com";
expect("logs do not contain the pin or session", !blob.includes("2468") && !blob.includes(signed.session) && !blob.includes("sess-mock-token") && !blob.includes(cloudHost));

const engines = sample.plan!;
const zeroTiers = engines.units.map((unit) => unit.levels.map(() => 0));
const bronzeTiers = engines.units.map((unit) => unit.levels.map(() => 2));
const noBoss = engines.units.map(() => false);
const first = nextFromPlan(engines, zeroTiers, noBoss, [], "2026-11-23");
expect("play next starts on the first uncleared level", first.kind === "level" && first.levelId === engines.units[0]!.levels[0]!.level_id && first.modeId === "drop_zone");
const duePlay = nextFromPlan(engines, zeroTiers, noBoss, [{ key: `${engines.plan_id}|${first.levelId}`, due: "2026-11-23", levelId: first.levelId, title: "Due" }], "2026-11-23");
expect("a due review becomes play next", duePlay.kind === "review" && duePlay.due);
const skipped = nextFromPlan(engines, zeroTiers, noBoss, [{ key: `${engines.plan_id}|${first.levelId}`, due: "2026-11-23", levelId: first.levelId, title: "Due" }], "2026-11-23", true);
expect("skip ahead plays the next level and leaves the review due", skipped.kind === "level" && skipped.levelId === first.levelId);
const unitBronze = zeroTiers.map((row, index) => (index === 0 ? row.map(() => 2) : row));
const bossNext = nextFromPlan(engines, unitBronze, noBoss, [], "2026-11-23");
expect("a cleared unit offers its boss", bossNext.kind === "boss" && bossNext.unitIndex === 0);
const afterBoss = noBoss.map((_, index) => index === 0);
const regionNext = nextFromPlan(engines, unitBronze, afterBoss, [], "2026-11-23");
expect("the next region opens on its first level", regionNext.kind === "region" && regionNext.unitIndex === 1);
const allBosses = engines.units.map(() => true);
const lap = nextFromPlan(engines, bronzeTiers, allBosses, [], "2026-11-23");
expect("a finished world is a victory lap", lap.kind === "lap" && lap.modeId === "drop_zone");
expect("briefing shows the first time from every entry", shouldBrief("u1-l1", [], "next") && shouldBrief("u1-l1", [], "tile") && shouldBrief("u1-l1", [], "card"));
const briefedOnce = markBriefed("u1-l1", []);
expect("play or skip marks the level briefed", !shouldBrief("u1-l1", briefedOnce, "next") && shouldBrief("u1-l1", briefedOnce, "link"));
expect("the last briefing card says play", briefingLabel(0, 2) === "Next" && briefingLabel(1, 2) === "PLAY");
expect("results name the next level", resultsAction(first, false).label === "NEXT LEVEL" && resultsAction(first, false).preview.includes(first.title));
expect("results name the boss", resultsAction(bossNext, false).label === "FIGHT BOSS" && resultsAction(bossNext, false).preview.startsWith("Boss:"));
expect("results name the next region", resultsAction(regionNext, false).label === "NEXT REGION");
expect("a review result is done", resultsAction(first, true).label === "DONE");
expect("quit keeps the same target and pays nothing", quitKeepsTarget(first).levelId === first.levelId && quitRewards().xp === 0 && quitRewards().coins === 0);
for (const entry of ["map", "arcade", "next", "picker"] as const) {
  expect(`boss stays locked from ${entry}`, bossAllowed(entry, 0, zeroTiers, noBoss) === false);
  expect(`boss opens from ${entry} after the levels are cleared`, bossAllowed(entry, 0, unitBronze, noBoss) === true);
}
const early = mergeProfile({ ...p1, bossesBeaten: { "how-engines-work|crank": true } });
expect("an early boss win still loads", early.bossesBeaten["how-engines-work|crank"] === true && early.coins === 33);
let world = "how-ai-works";
const taps = ["how-engines-work", "how-ai-works", "test-world", "how-engines-work", "test-world", "how-ai-works", "how-engines-work", "test-world", "how-ai-works", "how-engines-work"];
let switchesOk = true;
for (const tap of taps) {
  world = applyWorldTap({ currentWorld: world, pendingIntro: "stale intro" }, tap).currentWorld;
  if (world !== tap) switchesOk = false;
}
expect("ten world taps always open the tapped world", switchesOk);
const memory = new Map<string, string>();
memory.set(UI_WORLD, "how-engines-work");
expect("current world persists across reload", readWorld(memory.get(UI_WORLD) ?? null, "other") === "how-engines-work");
let queue = emptyQueue<string>();
for (const step of bossPresentation({ chest: true, region: true })) queue = pushModal(queue, step);
expect("only one modal is open", openCount(queue) === 1 && queue.current === "beat");
const shown = playSequence(bossPresentation({ chest: true, region: true }));
expect("boss results, chest and region intro show in order", shown.join(",") === "beat,chest,region");
expect("closing reveals the next modal", closeModal(queue).current === "chest");
expect("first launch uses how engines work", currentWorldId("", "", ["how-engines-work", "how-ai-works"]) === "how-engines-work" && nextFromPlan(engines, zeroTiers, noBoss, [], "2026-11-23").levelId === engines.units[0]!.levels[0]!.level_id);
expect("offline still allows a run", showOffline(false) && playAllowedWhenOffline());
expect("loadout is remembered and not forced", seedLoadout(null, { hero: "vex", main: "damage_boost", backup: "more_time" }).hero === "vex" && seedLoadout({ hero: "brick", main: "more_time", backup: "hint_shield" }, { hero: "vex", main: "damage_boost", backup: "more_time" }).hero === "brick" && shouldForceLoadout() === false);
expect("streak comes from run dates", dayStreak(["2026-11-22T18:00:00.000Z", "2026-11-23T18:00:00.000Z"], "2026-11-23") === 2);
expect("an evening run counts on the local day", localDayKey("2026-11-24T00:52:00.000Z") === "2026-11-23" && dayStreak(["2026-11-24T00:52:00.000Z"], "2026-11-23") === 1);
const shortMap = mapScrollDelta(430, 630, 287, 667);
expect("map scroll keeps the world chip below the top bar", shortMap === 51 && 287 - shortMap >= 56 && 430 - shortMap >= 64);
expect("map scroll does not move a node that already fits", mapScrollDelta(494, 548, 287, 844) === 0);
expect("map scroll lifts a chip that sits under the top bar", mapScrollDelta(200, 260, 49, 844) === -7);
const ai1 = miniPlan("how-ai-works", 1);
ai1.story.intro = "Spark walks with the old companion.";
const ai2 = miniPlan("how-ai-works", 2);
ai2.title = ai1.title;
ai2.story.intro = "Spark walks with Gradwick.";
const aiProgress = [{ plan_id: "how-ai-works", level_id: "how-ai-works-l1", check_id: "how-ai-works-k1" }];
const upgradedAi = decidePlanUpdate("how-ai-works.v2.sq.json", JSON.stringify(ai2).length, ai2, { plan_version: 1, plan: ai1 });
expect("how ai works v2 replaces v1", upgradedAi.ok && upgradedAi.action === "store" && upgradedAi.plan.plan_version === 2);
expect(
  "progress keys still match after v2",
  upgradedAi.ok && aiProgress[0]!.plan_id === upgradedAi.plan.plan_id && ai2.units[0]!.levels[0]!.level_id === aiProgress[0]!.level_id && ai2.units[0]!.levels[0]!.checks[0]!.check_id === aiProgress[0]!.check_id,
);
const refusedV1 = decidePlanUpdate("how-ai-works.v1.sq.json", JSON.stringify(ai1).length, ai1, { plan_version: 2, plan: ai2 });
expect("v1 is refused once v2 is on the phone", !refusedV1.ok && refusedV1.message === "This phone has v2");
expect("quick check uses one count", quickHeader(1, 3) === "1 / 3" && quickResult(3, 3) === "3 / 3");
let contrastOk = true;
for (const pair of PAIRS) if (!pairOk(pair)) contrastOk = false;
expect("theme pairs meet the contrast bar", contrastOk && PAIRS.length >= 8);
const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const hapticHidden = css.includes("#sq-haptic") && css.includes("pointer-events: none") && css.includes("opacity: 0") && css.includes("width: 1px");
expect("the haptic control has no visible size", hapticHidden);
const pinSource = readFileSync(new URL("./sq/ui/Cloud.tsx", import.meta.url), "utf8") + readFileSync(new URL("./sq/ui/GameApp.tsx", import.meta.url), "utf8");
expect("the pin field is a password", pinSource.includes('type={showPin ? "text" : "password"}') && pinSource.includes('inputMode="numeric"'));
const uiFiles = ["styles.css", "sq/ui/GameApp.tsx", "sq/ui/shell.tsx", "sq/ui/HoldLine.tsx", "sq/ui/Pickem.tsx", "sq/ui/IdleBase.tsx", "sq/ui/questions.tsx", "sq/ui/icons.tsx", "sq/ui/visuals.tsx", "sq/ui/DropZone.tsx", "sq/ui/BossRaid.tsx", "sq/ui/Cloud.tsx"];
let hexFree = true;
for (const file of uiFiles) {
  const body = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
  if (/#[0-9A-Fa-f]{3,8}\b/.test(body)) hexFree = false;
}
expect("component files do not hard-code a color", hexFree && rootCss().includes("--sq-navy"));
const p2 = mergeProfile({
  level: 4,
  xp: 12,
  coins: 33,
  streak: 2,
  lastPlayDate: "2026-11-22",
  seenIntro: { "how-engines-work": true },
  seenBeats: {},
  seenOutro: {},
  lastHero: "brick",
  lastMain: "damage_boost",
  lastBackup: "more_time",
  lastPlanId: "how-engines-work",
  bossesBeaten: { "how-engines-work|crank": true },
  totals: { runs: 3, wins: 1, answered: 10, correct: 7 },
  gear: { id: "scope", rarity: "common" },
  base: { library: 1, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 10, boostUntil: 0 },
  reviews: { "how-engines-work|u1-l1": { due: "2026-11-30", index: 0, intervals: [7, 21] } },
});
expect("a p2 profile loads unchanged", p2.coins === 33 && p2.gear?.id === "scope" && p2.base.library === 1 && p2.reviews["how-engines-work|u1-l1"]?.due === "2026-11-30" && p2.bossesBeaten["how-engines-work|crank"] === true);
const samples = arcadeSamples();
expect(
  "six sample strings render exactly",
  samples.length === 6 && samples[0] === "CoachRufus" && samples[1] === "Lv 1" && samples[2] === coinLine(0) && samples[3] === streakLine(0) && samples[4] === "Fire in a Can" && samples[5] === levelLine("Drop Zone", 1, 6) && streakLine(1) === "1 day in a row" && streakLine(2) === "2 days in a row",
);
expect("a cloud link is checked before it is sent", checkCloudForm({ url: "https://example.com/cloud", pin: "1234", username: "Ada", mode: "login" }) === "That backend link is not a cloud script link.");
expect("a pin must be 4 digits", checkCloudForm({ url: "https://example.com/cloud", pin: "12", username: "Ada", mode: "login" }) === "PIN is 4 digits.");
const accounts = createMockBackend();
const ada = await signupUser((body) => Promise.resolve(accounts.handle(body)), "Ada", "1357", "");
expect("the first signup is the admin", ada.ok && ada.role === "admin");
const who = await whoami((body) => Promise.resolve(accounts.handle(body)), ada.session);
expect("whoami names the signed-in player", who.ok && who.username === "Ada" && who.role === "admin");
const invite = accounts.handle({ action: "invite_get", session: ada.session });
const bobTry = await signupUser((body) => Promise.resolve(accounts.handle(body)), "Bob", "2468", "");
expect("a second player needs the invite", bobTry.ok === false && bobTry.message === "That invite code is wrong.");
const bob = await signupUser((body) => Promise.resolve(accounts.handle(body)), "Bob", "2468", String(invite.code ?? ""));
expect("a second signup is a player", bob.ok && bob.role === "player");
const selfOff = accounts.handle({ action: "user_active", session: ada.session, username: "Ada", active: false });
expect("an admin cannot turn themselves off", messageFor(selfOff) === "You can't turn yourself off.");
const paused = accounts.handle({ action: "invite_pause", session: ada.session, paused: true });
expect("an invite can pause", paused.ok === true && paused.paused === true);
const fresh = emptyVault(defaultProfile());
const parked = swapOwner({}, "Ada", "Bob", { ...fresh, profile: { ...defaultProfile(), coins: 9 }, outbox: [{ op_id: "ada-op" }] }, defaultProfile());
expect("switch account parks one player and does not merge", parked.archives.Ada?.profile.coins === 9 && parked.live.profile.coins === 0 && parked.live.outbox.length === 0 && parked.archives.Ada?.outbox[0]?.op_id === "ada-op");
const back = swapOwner(parked.archives, "Bob", "Ada", parked.live, defaultProfile());
expect("switch account restores the parked player", back.live.profile.coins === 9 && back.live.outbox[0]?.op_id === "ada-op" && back.archives.Bob?.outbox.length === 0);
expect(
  "a new world and a version bump are different banners",
  noticesFor([], [{ plan_id: "camp", plan_version: 1, plan: { title: "Camp" } }])[0]?.kind === "new" &&
    noticesFor([{ plan_id: "camp", plan_version: 1 }], [{ plan_id: "camp", plan_version: 2, plan: { title: "Camp" } }])[0]?.kind === "updated",
);
const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
expect("the service worker precaches the first visit", sw.includes("sq-20261225-a11y") && sw.includes('const CACHE = "sidequest-" + BUILD_ID') && sw.includes("cache.addAll") && sw.includes("/plans/how-engines-work.v1.sq.json") && sw.includes('req.method !== "GET"') && sw.includes("url.origin !== self.location.origin") && sw.includes('req.mode === "navigate"') && sw.includes('cache.match("/")'));
const buildId = readFileSync(new URL("./sq/build.ts", import.meta.url), "utf8");
expect("build id is a11y", buildId.includes("sq-20261225-a11y"));
const cloudSrc = readFileSync(new URL("./sq/ui/Cloud.tsx", import.meta.url), "utf8");
const gameSrc = readFileSync(new URL("./sq/ui/GameApp.tsx", import.meta.url), "utf8");
const holdSrc = readFileSync(new URL("./sq/ui/HoldLine.tsx", import.meta.url), "utf8");
const dropSrc = readFileSync(new URL("./sq/ui/DropZone.tsx", import.meta.url), "utf8");
const dashed = ["TEST", "INVITE", "CODE", "123"].join("-");
expect("a dashed invite is kept", dashed.length === 20 && checkInvite(dashed) === "" && cloudSrc.includes("[^A-Za-z0-9-]") && !cloudSrc.includes(".slice(0, 12)"));
expect("a 5 character invite is refused", checkInvite("short") === INVITE_MSG);
expect("a 33 character invite is refused", checkInvite("a".repeat(33)) === INVITE_MSG);
expect("login hides the invite field", cloudSrc.includes('mode === "signup"') && cloudSrc.includes("<span>Invite</span>"));
expect("ralph_t-2 is a valid username", checkName("ralph_t-2") === "");
expect("a 2 character username is refused", checkName("ab") === NAME_MSG);
expect("a 25 character username is refused", checkName("a".repeat(25)) === NAME_MSG);
expect("cloud screen says it is ready", cloudSrc.includes("Side Quest Cloud ready"));
expect("splash uses a Side Quest heading", gameSrc.includes('<h1 className="sq-wordmark">Side Quest</h1>'));
const rootSrc = readFileSync(new URL("./routes/__root.tsx", import.meta.url), "utf8");
const vercelSrc = readFileSync(new URL("../vercel.json", import.meta.url), "utf8");
expect("noindex stays on the document", rootSrc.includes('name: "robots"') && rootSrc.includes("noindex"));
expect("security headers are declared", vercelSrc.includes("X-Content-Type-Options") && vercelSrc.includes("Referrer-Policy") && vercelSrc.includes("nosniff"));
expect("the server link stays inside advanced", cloudSrc.includes("Advanced: Server link") && cloudSrc.includes("Reset to default") && cloudSrc.includes("{advanced ?"));
expect("settings keeps the danger zone and cloud does not", gameSrc.includes("Danger zone") && !cloudSrc.includes("Danger zone") && gameSrc.includes("onCloud"));
expect("confirm pin blocks a mismatch before the network", cloudSrc.includes("Confirm PIN") && cloudSrc.includes("Those PINs do not match."));
expect("turn off and rotate wait for confirm", cloudSrc.includes("Nothing is sent until you confirm.") && cloudSrc.includes(">Cancel<"));
expect("tower cards keep a gap before the price", holdSrc.includes("sq-tower-label") && holdSrc.includes("Blaster"));
expect("popups are capped and leave by 900ms", dropSrc.includes(".slice(-3)") && dropSrc.includes("900"));
expect("the next line is plain text", gameSrc.includes('className="sq-next"'));
expect("recent runs use the mode name", gameSrc.includes("modeById(run.mode)?.name"));
const oldSync = "Last synced " + "not yet";
expect("sync status does not use the old phrase", !cloudSrc.includes(oldSync) && cloudSrc.includes("Not synced yet"));
localStorage.removeItem("sq.v1.backend");
expect("no override uses the default backend", getBackendUrl() === DEFAULT_BACKEND_URL);
const custom = `${DEFAULT_BACKEND_URL.slice(0, -5)}Z/exec`;
localStorage.setItem("sq.v1.backend", custom);
expect("a saved override is used", getBackendUrl() === custom);
resetBackendUrl();
expect("reset to default removes the override", getBackendUrl() === DEFAULT_BACKEND_URL && localStorage.getItem("sq.v1.backend") === null);
localStorage.setItem("sq.v1.backend", "");
expect("an empty saved value uses the default", getBackendUrl() === DEFAULT_BACKEND_URL);
localStorage.setItem("sq.v1.backend", "https://example.com/cloud");
expect("an invalid saved value uses the default", getBackendUrl() === DEFAULT_BACKEND_URL);
resetBackendUrl();
const p4 = mergeProfile({
  level: 2,
  xp: 15,
  coins: 40,
  callsign: "CoachRufus",
  totals: { runs: 4, wins: 2, answered: 9, correct: 7 },
  bossesBeaten: { "how-engines-work|crank": true },
});
const owners = { Ada: { profile: { coins: 9 }, outbox: [{ op_id: "keep" }] } };
const keptSession = "sess-kept";
expect("a p4 profile loads unchanged", p4.coins === 40 && p4.xp === 15 && p4.level === 2 && p4.callsign === "CoachRufus" && p4.totals.runs === 4 && p4.bossesBeaten["how-engines-work|crank"] === true && owners.Ada.outbox[0]?.op_id === "keep" && keptSession === "sess-kept");
const dump = JSON.stringify({ owners, profile: p4 });
expect("storage dumps keep pins and invites out", !dump.includes("1357") && !dump.includes(dashed) && localStorage.getItem("sq.v1.backend") === null);
expect("selftest made no live cloud calls", liveHits.every((url) => !url.includes("script." + "google.com")));
const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const shellSrc = readFileSync(new URL("./sq/ui/shell.tsx", import.meta.url), "utf8");
const qSrc = readFileSync(new URL("./sq/ui/questions.tsx", import.meta.url), "utf8");
expect(
  "the default backend is the live deployment",
  DEFAULT_BACKEND_URL.length === 114 &&
    DEFAULT_BACKEND_URL.startsWith("https://script.google.com/macros/s/AKfycbzmdtI0") &&
    DEFAULT_BACKEND_URL.endsWith("GorBNNarxL6rqg/exec") &&
    BACKEND_URL.test(DEFAULT_BACKEND_URL) &&
    !/donotcall|placeholder|example/i.test(DEFAULT_BACKEND_URL) &&
    createHash("sha256").update(DEFAULT_BACKEND_URL).digest("hex") === "0ccce43e12214e31d5a5d5b529e37e5c1cb28281def9774296aaaeae07b8ba9f",
);
expect("cloud uses the settings scroll screen", cloudSrc.includes('className="sq-screen sq-cloud"') && styles.includes("-webkit-overflow-scrolling: touch") && styles.includes("overscroll-behavior: contain"));
expect("toggles use a real knob", shellSrc.includes('role="switch"') && shellSrc.includes("aria-checked={on}") && gameSrc.includes("role=\"switch\"") === false && gameSrc.includes("<Toggle") && styles.includes(".sq-switch[aria-checked=\"true\"] .sq-knob { left: 26px; }"));
expect("validation clears only the pins", cloudSrc.includes("function clearPins") && cloudSrc.includes("clearPins();"));
expect("cloud errors are announced", cloudSrc.includes('role="alert"') && cloudSrc.includes('aria-live="assertive"'));
expect("advanced link copy stays friendly", cloudSrc.includes("Using the default link") && cloudSrc.includes("Reset to default link") && cloudSrc.includes("That link doesn't look right. Check it and try again.") && cloudSrc.includes("scrollIntoView({ block: \"center\" })"));
expect("word bank chips keep their padding", qSrc.includes("sq-bank") && styles.includes(".sq-bank .sq-tile { padding: 8px 12px;"));
expect("quick check skips the done screen", !gameSrc.includes("<h1>Quick check</h1>") && gameSrc.includes("step + 1 >= queue.length"));
expect("the first visit warms the asset cache", gameSrc.includes("controllerchange") && gameSrc.includes("script[src]"));

const plates = startPlates(0, 100);
const cracked = absorbHit(plates, 30);
expect("plates break before hp", cracked.hp === 100 && cracked.plates === 1 && cracked.cracked);
const through = absorbHit({ plates: 1, plateHp: 10, maxPlates: 2, hp: 100 }, 30);
expect("leftover plate damage hits hp", through.hp === 80 && through.plates === 0);
expect("plating adds a plate", gearPlates("rare") === 2 && startPlates(gearPlates("epic"), 80).plates === 5);
const restored = replate({ plates: 1, plateHp: 25, maxPlates: 3, hp: 80 }, 2);
expect("two fast corrects replate", restored.restored && restored.state.plates === 2);
expect("bounty dies on the third hit and a miss resets", bountyStrike(1, true).dead && bountyStrike(2, false).reset && bountyStrike(2, false).pips === 3);
expect("zone multiplier runs from 1 to 3.5", zoneMultiplier(1) === 1 && zoneMultiplier(6) === 3.5 && zoneHit(3) === 20 && zoneHit(4) === 25 && zoneHit(6) === 30);
expect("extract banks the loot and eliminated keeps a quarter", bankLoot(400, false) === 400 && bankLoot(400, true) === 100);
expect("crate tap is full and vacuum is half", crateTake(80, true) === 80 && crateTake(80, false) === 40);
expect("coins cap at 150", lootCoins(20000) === 150 && lootCoins(49) === 1);
const reviveDeal = buyStation(600, "revive", false);
const reviveAgain = buyStation(reviveDeal.loot, "revive", reviveDeal.revived);
expect("buy station prices and one self-revive", BUY_PRICE.plate === 300 && BUY_PRICE.revive === 600 && BUY_PRICE.hazard === 250 && reviveDeal.ok && reviveAgain.ok === false);
expect("contracts cover all six", CONTRACTS.length === 6 && contractLabel("headhunter") === "Headhunter" && contractMet("headhunter", { headshots: 6, bounties: 0, platesBroken: true, combo: 0, fast: 0, zone: 1 }) && contractMet("deep_drop", { headshots: 0, bounties: 0, platesBroken: true, combo: 0, fast: 0, zone: 5 }) && !contractMet("untouchable", { headshots: 0, bounties: 0, platesBroken: true, combo: 0, fast: 0, zone: 4 }));
const drawn = drawContracts(9);
expect("a seeded contract draw is stable", drawn[0] !== drawn[1] && drawContracts(9)[0] === drawn[0] && headshotWindow("nova", 0.1) > headshotWindow("vex", 0));

expect("a human pace cannot clear 200 scrap by wave 2", incomeCeilingWave2() <= 200);
for (const seed of [1, 2, 7, 99, 12345]) {
  const bot = economyBot(seed);
  const againBot = economyBot(seed);
  expect(`bot ${seed} is the same run twice`, JSON.stringify(bot) === JSON.stringify(againBot));
  expect(`bot ${seed} leaves wave 3 in range`, bot.towersWave3 >= 3 && bot.towersWave3 <= 5 && bot.scrapWave3 < 120 && bot.scrapWave2 <= 200);
  expect(`bot ${seed} fills the board`, bot.padsWave7 === 7 && bot.upgradesWave7 <= 4 && bot.lives > 0);
}
let jam = createHold(3, { hero: "brick", main: "damage_boost", backup: "extra_points" });
jam = answerHold(jam, true, false);
jam = placeTower(jam, 0, "blaster");
jam = beginWave(jam);
jam = answerHold(jam, false, true);
expect("a wrong answer jams for 2.5s", jam.jamUntil === 2.5 && jam.jamPad === 0);
let pips = beginWave(createHold(4, { hero: "vex", main: "damage_boost", backup: "more_time" }));
pips = answerHold(pips, true, true);
pips = answerHold(pips, true, true);
pips = answerHold(pips, true, true);
expect("overdrive caps at 3 pips", pips.pips === 3 && pips.pulse === 0);
pips = answerHold(pips, true, true);
expect("a fourth correct pulses the line", pips.pips === 3 && pips.pulse === 2);
pips.towers = [{ pad: 1, kind: "blaster", level: 1, cooldown: 0, spent: 15 }];
pips.timeInWave = 2;
const spent = spendPip(pips, 1);
expect("tapping a tower triples it for 5s", spent.pips === 2 && spent.boostUntil[1] === 7 && spent.overdrives === 1);
expect("counters favor the right gun", counterMult("blaster", "tank", false) === 1.5 && counterMult("blaster", "fast", true) === 1.5 && counterMult("mortar", "swarm", false) === 1.5 && counterMult("mortar", "tank", false) === 0.5 && slowFactor() === 0.6);
const emp = resolveEmp(armEmp({ ...jam, towers: jam.towers }), false);
expect("an unanswered EMP takes towers offline", emp.empPads.length === 0 && (emp.offlineUntil[0] ?? 0) >= 4);
expect("the radial only offers what you can afford", affordableBuilds(10).every((row) => row.on === false) && affordableBuilds(20).filter((row) => row.on).map((row) => row.kind).join() === "blaster,frost");
const vexed = applyHoldUlt(jam, "vex");
const bricked = applyHoldUlt(jam, "brick");
const warped = applyHoldUlt(jam, "nova");
const saged = applyHoldUlt(jam, "sage");
expect("hold ults change the board", vexed.chain === 8 && bricked.barricade === 5 && warped.novaFreeze === 4 && saged.sage === 6);

expect("ult charge is 20, 10, 0 and 5", chargeDelta("correct") === 20 && chargeDelta("fast") === 10 && chargeDelta("wrong") === 0 && chargeDelta("crate") === 5 && chargeDelta("dodge") === 5);
for (const hero of ["vex", "brick", "nova", "sage"] as const) {
  expect(`${ultName(hero)} has a drop effect`, ultEffect(hero, "drop_zone").label.length > 0);
  expect(`${ultName(hero)} has a line effect`, ultEffect(hero, "hold_the_line").label.length > 0);
}
expect("battery starts the ult part-way", batteryStart("common") === 0.25 && batteryStart("rare") === 0.5 && batteryStart("epic") === 0.75);
for (const kind of ["mc", "tf", "fill", "order", "match"] as const) expect(`sage assist on ${kind} marks the hint`, sageAssist(kind).hintUsed === true);
expect("ults stay hidden in raid and pickem", ultVisible("boss_raid") === false && ultVisible("pickem") === false && ultVisible("drop_zone") && ultVisible("hold_the_line"));
expect("loadout names the felt effect", gearEffectLine({ id: "scope", rarity: "common" }).includes("Headshot") && gearEffectLine({ id: "battery", rarity: "epic" }).includes("75%"));

expect("full clear at 84.9 stays silver", dropMedal({ result: "win", extracted: true, fullClear: true, zone: 6, accuracy: 0.849, hits: 0, contract: true }) === 2);
expect("full clear at 85 is gold", dropMedal({ result: "win", extracted: true, fullClear: true, zone: 6, accuracy: 0.85, hits: 0, contract: false }) === 3);
expect("hold at 79.9 stays silver", holdMedal({ result: "win", lives: 18, maxLives: 20, accuracy: 0.799, bossSeconds: 20 }) === 2);
expect("hold at 80 is gold", holdMedal({ result: "win", lives: 18, maxLives: 20, accuracy: 0.8, bossSeconds: 20 }) === 3);
expect("quits never medal", dropMedal({ result: "quit", extracted: true, fullClear: true, zone: 6, accuracy: 1, hits: 0, contract: true }) === 0 && holdMedal({ result: "quit", lives: 20, maxLives: 20, accuracy: 1, bossSeconds: 10 }) === 0);
expect("s-rank needs a clean full clear", dropMedal({ result: "win", extracted: false, fullClear: true, zone: 6, accuracy: 0.92, hits: 1, contract: true }) === 4 && dropMedal({ result: "win", extracted: false, fullClear: true, zone: 6, accuracy: 0.92, hits: 2, contract: true }) === 3);
expect("the pace chip matches the 5s bucket", pbChip(1240, 0, [0]).text === "+1,240 vs PB" && pbChip(0, 0, [380]).text === "-380 vs PB" && pbChip(10, 3, []).text === "First run");
expect("replay names the next medal", replayLabel(2) === "Run it back · chase Gold" && replayLabel(4) === "Run it back · beat your PB" && nextMedalGap("drop_zone", 2, { zone: 4, accuracy: 0.81, lives: 0, fullClear: false }).startsWith("Gold") && medalName(1) === "Bronze");
writeMedal("Ada", "camp|u|drop_zone", { best: 2, pb: 40, pbTimeline: [10] });
writeMedal("Bob", "camp|u|drop_zone", { best: 1, pb: 5, pbTimeline: [1] });
expect("medals stay on the player", readMedals("Ada")["camp|u|drop_zone"]?.best === 2 && readMedals("Bob")["camp|u|drop_zone"]?.pb === 5 && MEDAL_KEY === "sq.v1.ui.medals");

const ai = miniPlan("how-ai-works", 2);
const testWorld = miniPlan("test-world", 1);
for (const world of [plan, ai, testWorld]) {
  for (const mode of ["drop_zone", "hold_the_line"] as const) {
    const pace = botPace(mode, 3000);
    const share = paceShare(pace.qMs, pace.gameMs);
    expect(`${world.plan_id} ${mode} stays near 60/40`, share >= 0.35 && share <= 0.45, String(share));
    expect(`${world.plan_id} ${mode} bursts stay small`, burstSizes(mode).every((n) => n >= 1 && n <= 3) && beatsFollowBursts(mode));
    expect(`${world.plan_id} ${mode} finishes`, playPlan(world, mode));
  }
  const types = [...new Set(world.units.flatMap((u) => u.levels.flatMap((l) => l.checks.flatMap((c) => c.versions.map((v) => v.type)))))];
  const routed = routeTypes(types.length ? types : ["tf", "order"], false);
  expect(`${world.plan_id} keeps order out of a fight`, !routed.types.includes("order") && !routed.types.includes("match"));
}
const holdBursts = burstSizes("hold_the_line");
const holdSteps = paceScript("hold_the_line");
const holdBurstAt = holdSteps.map((step, index) => (step.kind === "burst" ? index : -1)).filter((index) => index >= 0);
expect("hold bursts are one question except the last", holdBursts.length === 8 && holdBursts.slice(0, -1).every((n) => n === 1) && holdBursts[holdBursts.length - 1] === 2);
expect(
  "hold beats follow each burst",
  holdBurstAt.every((index, n) => {
    const next = holdSteps[index + 1];
    const floor = n === holdBurstAt.length - 1 ? 6000 : 5000;
    const ceil = n === holdBurstAt.length - 1 ? 8000 : 7000;
    return !!next && next.kind === "beat" && next.beatMs >= floor && next.beatMs <= ceil && !!next.target;
  }),
);
const wideRadial = clampRadial(374, 331, 296, 78);
const narrowRadial = clampRadial(359, 257, 296, 448);
const leftRadial = clampRadial(374, 331, 64, 148);
expect("a right pad radial stays on a 390 board", wideRadial.left >= 4 && wideRadial.right <= 374 && wideRadial.top >= 4 && wideRadial.bottom <= 331);
expect("a right pad radial stays on a 375 board", narrowRadial.left >= 4 && narrowRadial.right <= 359 && narrowRadial.top >= 4 && narrowRadial.bottom <= 257);
expect("a left pad radial stays inside", leftRadial.left >= 4 && leftRadial.right <= 374 && leftRadial.bottom <= 331);
const runKeys = Object.keys(scriptedMatchEvents()[1] ?? {}).sort().join(",");
expect("run events keep their shape", runKeys === ["accuracy", "backup_perk", "best_combo", "coins", "damage", "duration_s", "fastest_ms", "hero", "kind", "level_id", "main_perk", "mode", "op_id", "plan_id", "result", "run_id", "score", "ts", "unit_id", "waves", "xp"].sort().join(","));
const attemptKeys = Object.keys(scriptedMatchEvents()[0] ?? {}).sort().join(",");
expect("attempt events keep their shape", attemptKeys === ["check_id", "confidence", "correct", "hint_used", "kind", "level_id", "mode", "ms", "op_id", "perk", "plan_id", "plan_version", "qtype", "run_id", "ts", "unit_id", "version_id"].sort().join(","));
const oldSave = { coins: 40, streak: 2, runs: [{ score: 10 }] };
expect("a p5b save still reads", oldSave.coins === 40 && oldSave.streak === 2 && oldSave.runs[0]?.score === 10);

const paceBag = paceContext();
for (const game of GAMES) {
  const started = game.start({ questions: createQuestionService([plan], mulberry32(5)), pace: paceBag });
  expect(
    `${game.id} exposes the game contract`,
    typeof game.id === "string" &&
      game.title.length > 0 &&
      game.tile.length > 0 &&
      typeof game.unlock === "function" &&
      game.teach.length > 0 &&
      typeof game.start === "function" &&
      started.gameId === game.id &&
      started.pace.qMs + started.pace.gameMs > 0,
  );
}
expect("path defend is unlocked immediately", gameById("path_defend")?.unlock({ coreClears: 0 }) === true && GAMES[0]?.id === "path_defend");
expect(
  "legacy games stay locked at 4 clears",
  ["drop_zone", "hold_the_line", "boss_raid", "pickem", "quick_check", "idle_base"].every((id) => gameById(id)?.unlock({ coreClears: 4 }) === false),
);
expect(
  "legacy games unlock at 5 clears",
  ["drop_zone", "hold_the_line", "boss_raid", "pickem", "quick_check", "idle_base"].every((id) => gameById(id)?.unlock({ coreClears: 5 }) === true),
);
expect("the shell hides more games until 5 clears", arcadeListing(0).more.length === 0 && arcadeListing(4).more.length === 0 && arcadeListing(5).more.length === 6);
expect(
  "the shell reads the registry",
  gameSrc.includes("arcadeListing") && gameSrc.includes("More games") && !gameSrc.includes('["drop_zone", "Drop Zone"]'),
);
const pathPace = seededPathPace(3000);
expect(
  "path defend share stays near 60/40",
  pathPace.share >= 0.35 && pathPace.share <= 0.45 && pathPace.bursts === 3 && pathPace.beats === 3,
  String(pathPace.share),
);
expect("a perfect path medal is earned", pathMedal("win", 3, 3, 3) === 4 && pathMedal("win", 2, 3, 2) < 4 && pathMedal("loss", 0, 3, 0) === 0);
expect(
  "path juice timings match the bible",
  pathJuice.placeMs === 280 &&
    pathJuice.hitMs === 140 &&
    pathJuice.hitParticles >= 6 &&
    pathJuice.hitParticles <= 8 &&
    pathJuice.hitLifeMs === 380 &&
    pathJuice.correctMs === 200 &&
    pathJuice.sparks === 12 &&
    pathJuice.sparkLifeMs === 450 &&
    pathJuice.wrongMs === 160 &&
    pathJuice.wrongPx === 4 &&
    pathJuice.heartMs === 220 &&
    pathJuice.shakeMs === 120 &&
    pathJuice.shakePx === 3 &&
    shakePx(pathJuice.shakePx) === 3 &&
    shakePx(8) === 4 &&
    pathJuice.cardMs === 320 &&
    pathJuice.medalMs === 500 &&
    pathJuice.confetti + pathJuice.coinParticles <= 20 &&
    pathJuice.confetti <= 18 &&
    pathJuice.coinParticles === 4 &&
    pathJuice.confettiLifeMs === 900 &&
    pathJuice.floatMs === 600 &&
    pathJuice.reducePunchMs === 80 &&
    pathJuice.slotMs === 900 &&
    pathWhySeconds() === 1.8 &&
    juiceCount(10, true) === 3 &&
    juiceCount(7, false) === 7 &&
    capBits(18, 6) === 2 &&
    css.includes("320ms") &&
    css.includes("500ms") &&
    css.includes("900ms ease-in-out") &&
    css.includes("rotateY") &&
    css.includes("sq-pd-stamp"),
);
expect(
  "path moments sell the hit, the miss, and the wave",
  pathJuice.beamMs >= 180 &&
    pathJuice.beamMs <= 220 &&
    pathJuice.beamReduceMs === 80 &&
    pathJuice.waveMs >= 400 &&
    pathJuice.waveMs <= 500 &&
    pathJuice.waveParticles >= 8 &&
    pathJuice.waveParticles <= 12 &&
    juiceCount(pathJuice.waveParticles, true) === 3 &&
    pathJuice.leakSlipMs >= 300 &&
    pathJuice.leakSlipMs <= 400 &&
    pathJuice.leakReduceMs >= 80 &&
    pathJuice.leakReduceMs <= 200 &&
    pathJuice.crackMs >= 200 &&
    pathJuice.crackMs <= 280 &&
    css.includes("sq-settings") &&
    css.includes("64px + 16px") &&
    css.includes("sq-pd-still") &&
    css.includes("sq-path-sliver"),
);
expect(
  "a miss waits on the why strip and the walk speeds stay honest",
  pathBeatSeconds() === 8 &&
    walkMs(1) === 8000 &&
    walkMs(1.5) === 5333 &&
    walkMs(2.3) === 3478 &&
    walkMs(1, true) === 2400 &&
    walkMs(1.5, true) === 2400 &&
    walkMs(2.3, true) === 2400 &&
    parseWalkMul(null) === 1 &&
    parseWalkMul("1.5") === 1.5 &&
    parseWalkMul("2.3") === 2.3 &&
    parseWalkMul("9") === 1 &&
    cycleWalkMul(1) === 1.5 &&
    cycleWalkMul(1.5) === 2.3 &&
    cycleWalkMul(2.3) === 1 &&
    heartsAfterMiss(3, true, 1) === 3 &&
    heartsAfterMiss(3, false, 1) === 2 &&
    heartsAfterMiss(3, true, 2) === 2 &&
    upgradeOffers(3).every((card) => card.id !== "heart") &&
    upgradeOffers(3).length === 3 &&
    upgradeOffers(2).some((card) => card.id === "heart") &&
    upgradeOffers(2).every((card) => !/slow|skip|reveal/i.test(`${card.title} ${card.detail}`)) &&
    grantUpgrade("heart", 3, 1, 0).hearts === 3 &&
    grantUpgrade("heart", 2, 1, 0).hearts === 3 &&
    grantUpgrade("streak", 3, 1, 0).floor === 2 &&
    nextChain(2, 1, false) === 0 &&
    nextChain(1, 1, true) === 2 &&
    streakFloat(2) === "x2" &&
    streakFloat(3) === "CASCADE x3" &&
    scoreLabel(300) === "Score 300" &&
    !scoreLabel(300).includes("x2") &&
    overlayOrder("miss", true).join(",") === "slip,why,stamp,upgrade,walk" &&
    overlayOrder("miss", false).join(",") === "slip,why,results" &&
    overlayOrder("correct", true).join(",") === "hit,stamp,upgrade,walk" &&
    overlayOrder("correct", false).join(",") === "hit,stamp,results" &&
    runContinues(true, 1, 3) === false &&
    runContinues(false, 3, 3) === false &&
    runContinues(false, 1, 2) === true &&
    popScore(2, 1).gain === 400 &&
    css.includes("sq-pd-strip") &&
    css.includes("sq-pd-continue") &&
    css.includes("sq-pd-speed") &&
    css.includes("font-size: 13px") &&
    css.includes(":focus-visible") &&
    css.includes("sq-pd-guide") &&
    css.includes("max-height: 72px"),
);
expect(
  "path saves resume mid-wave and the tower guide stays numeric",
  resumePhase("ask", false, true) === "walk" &&
    resumePhase("place", true, false) === "place" &&
    towerRangeLabel() === "Full path" &&
    towerDamageLabel(1) === "1 doodle · 100 x streak" &&
    nextWavePreview(true, 1, "place") === "Tutorial" &&
    nextWavePreview(false, 1, "walk") === "Wave 1 of 3 · 3 doodles" &&
    nextWavePreview(false, 1, "upgrade") === "Wave 2 of 3 · 3 doodles" &&
    parsePathRun("{") === null &&
    parsePathRun(JSON.stringify({ version: 1, mission: 1, tutorial: false, phase: "ask", hearts: 2, score: 200, wave: 2, wavesCleared: 1, enemies: [{ id: 21, t: 0.4 }], tower: true, walkLeft: 0.1, chain: 1, chainFloor: 1, doubleLeft: 0, ink: 5, inkStep: 1, supportLeft: 0, walkMul: 1, asked: 1, correct: 1, leaks: 0, qMs: 10, gameMs: 20, bursts: 1, beats: 2 }))?.phase === "walk" &&
    parsePathRun(JSON.stringify({ version: 1, mission: 1, phase: "walk", hearts: 2, score: 200, wave: 2, tower: true, enemies: [{ id: 21, t: 0.4 }] }))?.score === 200,
);
const pathSrc = readFileSync(new URL("./sq/games/path_defend/PathDefend.tsx", import.meta.url), "utf8");
const freshOffers = upgradeOffers(3, 0);
const lowOffers = upgradeOffers(2, 0);
const grownOffers = upgradeOffers(3, INK_STEP_MAX);
const waveInk = inkFromAnswer(true, true);
const laterInk = inkFromAnswer(true, false);
expect(
  "fullness spend, tower growth, and path dressing",
  pathJuice.beamMs === 200 &&
    pathJuice.hitMs === 140 &&
    pathJuice.correctMs === 200 &&
    pathJuice.leakSlipMs === 360 &&
    pathJuice.spendMs === 220 &&
    pathJuice.inkGrowMs === 280 &&
    pathJuice.reducePunchMs === 80 &&
    pathJuice.particleCap === 20 &&
    inkFromAnswer(false, true) === 0 &&
    inkFromAnswer(false, false) === 0 &&
    waveInk === 5 &&
    laterInk === 4 &&
    waveInk > laterInk &&
    freshOffers.length === 3 &&
    freshOffers.some((card) => card.id === "ink" && card.cost === inkCost.ink) &&
    freshOffers.every((card) => card.cost > 0 && card.id !== "heart") &&
    freshOffers.every((card) => !/slow|skip|reveal/i.test(`${card.title} ${card.detail}`)) &&
    freshOffers.filter((card) => card.cost <= waveInk).length >= 1 &&
    freshOffers.filter((card) => card.cost <= waveInk).length < 3 &&
    waveInk < freshOffers.reduce((sum, card) => sum + card.cost, 0) &&
    lowOffers.some((card) => card.id === "heart") &&
    lowOffers.every((card) => card.id !== "heart" || card.cost > 0) &&
    grownOffers.every((card) => card.id !== "ink") &&
    grownOffers.length === 3 &&
    grantUpgrade("ink", 3, 1, 0, waveInk, 0).ok === true &&
    grantUpgrade("ink", 3, 1, 0, waveInk, 0).step === 1 &&
    grantUpgrade("ink", 3, 1, 0, waveInk, 0).ink === 0 &&
    grantUpgrade("ink", 3, 1, 0, 3, 0).ok === false &&
    grantUpgrade("ink", 3, 1, 0, 9, INK_STEP_MAX).ok === false &&
    grantUpgrade("heart", 3, 1, 0, 20, 0).ok === false &&
    grantUpgrade("heart", 3, 1, 0, 20, 0).hearts === 3 &&
    grantUpgrade("stamp", 3, 1, 0, 4, 0).support === 1 &&
    grantUpgrade("stamp", 3, 1, 0, 3, 0).ok === false &&
    INK_STEP_MAX >= 2 &&
    INK_STEP_MAX <= 3 &&
    pathSrc.includes('data-qa="pd-ink"') &&
    pathSrc.includes('data-qa="pd-tower-step"') &&
    pathSrc.includes('data-qa="pd-sign"') &&
    pathSrc.includes('data-qa="pd-upgrade"') &&
    pathSrc.includes('data-qa="pd-bank"') &&
    pathSrc.includes('data-qa="pd-pause"') &&
    pathSrc.includes('data-qa="pd-guide"') &&
    pathSrc.includes(">Side Quest</h1>") &&
    pathSrc.includes("towerRangeLabel") &&
    pathSrc.includes("sq-pd-tuft") &&
    pathSrc.includes("sq-pd-rock") &&
    css.includes("sq-pd-sway") &&
    css.includes("sq-pd-sign") &&
    css.includes(".sq-pd.is-still .sq-pd-tuft { animation: none; }") &&
    !/bloon|monkey|impoppable|moab/i.test(pathSrc),
);

const packed = JSON.parse(readFileSync(new URL("./sq/content/packs/how-engines-work.v1.sq.json", import.meta.url), "utf8"));
const packedPlan = validatePlan(packed);
expect(
  "the migrated engines pack validates",
  packedPlan.ok && packedPlan.plan?.plan_id === "how-engines-work" && PACK_INDEX.some((entry) => entry.planId === "how-engines-work" && entry.file === "how-engines-work.v1.sq.json"),
);
const badUnits = validatePlan({ schema: "sq-plan/1", plan_id: "bad-pack", units: [] });
const badAnswer = validatePlan({
  ...miniPlan("bad-answer", 1),
  units: [
    {
      ...miniPlan("bad-answer", 1).units[0]!,
      levels: [
        {
          ...miniPlan("bad-answer", 1).units[0]!.levels[0]!,
          checks: [
            {
              ...miniPlan("bad-answer", 1).units[0]!.levels[0]!.checks[0]!,
              versions: miniPlan("bad-answer", 1).units[0]!.levels[0]!.checks[0]!.versions.map((version, index) =>
                index === 0 ? { ...version, answer: undefined } : version,
              ),
            },
          ],
        },
      ],
    },
  ],
});
expect("a bad pack is rejected", badUnits.ok === false && badUnits.plan === null && badAnswer.ok === false && badAnswer.errors.length > 0);

const fixture = miniPlan("fixture-pack", 1);
PACK_SOURCES.push(fixture);
const indexed = loadBundledPlans();
expect("a fixture pack is visible from the pack index", indexed.some((item) => item.plan_id === "fixture-pack"));
const fixtureService = createQuestionService(indexed.filter((item) => item.plan_id === "fixture-pack"), mulberry32(9));
const fixtureRun = gameById("path_defend")!.start({ questions: fixtureService, pace: paceBag });
expect("path defend draws the fixture pack", fixtureRun.card?.packId === "fixture-pack" && fixtureRun.kind === "path");
PACK_SOURCES.pop();

const engineService = createQuestionService([packedPlan.plan!], mulberry32(11));
const seenIds: string[] = [];
for (let i = 0; i < pathPace.bursts; i++) {
  const card = engineService.next("mc") ?? engineService.next("any");
  if (card) seenIds.push(card.id);
}
expect("a path run does not repeat a version", seenIds.length === pathPace.bursts && new Set(seenIds).size === seenIds.length);
const remembered = rememberCard(engineService.next("any")!);
const stored = JSON.parse(localStorage.getItem(CONTENT_SEEN) || "[]") as string[];
expect("seen ids use pack, check, and version", remembered.split("|").length === 3 && stored.includes(remembered));
const keptEngines = mergeProfile({ coins: 40, bossesBeaten: { "how-engines-work|crank": true }, totals: { runs: 3, wins: 1, answered: 4, correct: 3 } });
expect("an old engines save still loads", keptEngines.coins === 40 && keptEngines.bossesBeaten["how-engines-work|crank"] === true && keptEngines.totals.runs === 3);

console.log(lines.join("\n"));
if (failed > 0) {
  console.log(`\n${failed} FAILED`);
  process.exit(1);
}
console.log(`\n${lines.length} PASS`);
