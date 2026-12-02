import { useEffect, useRef, useState } from "react";
import type { Plan, Version } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import type { Scope } from "../engine/pools.ts";
import { pickFromPool, poolFor, waveBand } from "../engine/pools.ts";
import { mulberry32, noteMiss, serveCheck, shuffle, type ServerState } from "../engine/serve.ts";
import { grade, type Response } from "../engine/grade.ts";
import type { HeroId, PerkId } from "../game/perks.ts";
import { fiftyUses, maxHealth, shieldCharges, windCharges, windHealth } from "../game/perks.ts";
import type { GearPiece } from "../game/loot.ts";
import { rarityMultiplier } from "../game/loot.ts";
import {
  absorbHit,
  bankLoot,
  bountyStrike,
  buyStation,
  BUY_PRICE,
  contractLabel,
  contractMet,
  crateTake,
  drawContracts,
  dropRewards,
  headshotWindow,
  lootCoins,
  questionBudget,
  replate,
  shotScore,
  startPlates,
  zoneHit,
  zoneMultiplier,
  type ContractId,
} from "../modes/dropzone.ts";
import type { RunRecord } from "../data/db.ts";
import { QuestionPanel } from "./questions.tsx";
import { blip, buzz } from "../audio.ts";
import { startFrameLoop, feelFlags, HIT_STOP_MS } from "../../game/kit/feel.ts";
import { paceScript, routeTypes } from "../../game/kit/pace.ts";
import { batteryStart, chargeDelta, gearCharmBonus, gearCritChance, gearPlates, sageAssist, ultEffect } from "../../game/hero/ults.ts";
import type { UltHero } from "../../game/hero/ults.ts";
import { pbChip, readCoach, readMedals, markCoach } from "../../game/medals.ts";
import { UltButton } from "./combat.tsx";

export interface RunDraft {
  result: RunRecord["result"];
  score: number;
  accuracy: number;
  best_combo: number;
  damage: number;
  fastest_ms: number;
  duration_s: number;
  waves: number;
  timeline: { t: number; score: number }[];
  missed: RunRecord["missed"];
  lives: number;
  towers: number;
  overdrives: number;
  leaks: number;
  score_per_wave: number[];
  answered: number;
  correct: number;
  waves_cleared: number;
  xp: number;
  coins: number;
  attempts: {
    unit_id: string;
    level_id: string;
    check_id: string;
    version_id: string;
    qtype: string;
    correct: boolean;
    ms: number;
    hint_used: boolean;
    confidence?: number;
  }[];
  parries?: number;
  hit_rate?: number;
  note?: string;
  picks?: { confidence: number; correct: boolean }[];
  pace?: { qMs: number; gameMs: number; bursts: number; beats: number };
  breakdown?: string;
  zoneReached?: number;
  hitsTaken?: number;
  contractDone?: boolean;
  fullClear?: boolean;
  extracted?: boolean;
  bossSeconds?: number;
  maxLives?: number;
}

type Phase = "pick" | "ask" | "wrong" | "beat" | "card";

interface Crate {
  id: number;
  x: number;
  y: number;
  value: number;
  taken: boolean;
}

interface Model {
  phase: Phase;
  bucket: "q" | "g";
  paceMark: number;
  pace: { qMs: number; gameMs: number; bursts: number; beats: number };
  step: number;
  qLeftInBurst: number;
  zone: number;
  clock: number;
  elapsed: number;
  qLeft: number;
  qBudget: number;
  beatLeft: number;
  beatKind: string;
  beatAt: number;
  plates: number;
  plateHp: number;
  maxPlates: number;
  hp: number;
  maxHp: number;
  shield: number;
  wind: number;
  windHp: number;
  combo: number;
  best: number;
  fastStreak: number;
  score: number;
  damage: number;
  loot: number;
  headshots: number;
  headLoot: number;
  bounties: number;
  bountyLoot: number;
  bountyPips: number;
  bountyLeft: number;
  bountyOn: boolean;
  platesBroken: boolean;
  fastN: number;
  answered: number;
  correct: number;
  fastest: number;
  hits: number;
  charge: number;
  ultLeft: number;
  ultOn: boolean;
  assist: boolean;
  hintUsed: boolean;
  hints: number;
  fifty: number;
  hidden: number[];
  why: string;
  whyOk: boolean;
  whyUntil: number;
  cardId: string;
  levelId: string;
  contract: ContractId;
  offered: [ContractId, ContractId];
  reviveStock: boolean;
  reviveUsed: boolean;
  hazard: boolean;
  dashHit: boolean;
  dashed: boolean;
  timeline: { t: number; score: number }[];
  missed: RunRecord["missed"];
  attempts: RunDraft["attempts"];
  crates: Crate[];
  nextId: number;
  shakeUntil: number;
  hitUntil: number;
  hudAt: number;
  critFlash: number;
  slow: boolean;
  item: ReturnType<typeof pullShape> | null;
}

function pullShape() {
  return null as unknown as {
    item: { unit: { unit_id: string }; level: { level_id: string } | null; check: { check_id: string; card_ids: string[]; versions: Version[] } };
    version: Version;
  };
}

export function DropZone({
  plan,
  scope,
  hero,
  main,
  backup,
  server,
  onServer,
  ghost,
  quitSignal,
  haptics,
  reduce,
  onFinish,
  onShowCard,
  bonusHealth = 0,
  bonusSeconds = 0,
  bonusFifty = 0,
  forge = 0,
  booster = 0,
  clockSeconds = 180,
  levelFilter,
  gear = null,
  player = "local",
}: {
  plan: Plan;
  scope: Scope;
  hero: HeroId;
  main: PerkId;
  backup: PerkId;
  server: ServerState;
  onServer: (s: ServerState) => void;
  ghost: { t: number; score: number }[];
  quitSignal: number;
  haptics: boolean;
  reduce: boolean;
  onFinish: (draft: RunDraft) => void;
  onShowCard: (cardId: string, levelId: string) => void;
  bonusHealth?: number;
  bonusSeconds?: number;
  bonusFifty?: number;
  forge?: number;
  booster?: number;
  clockSeconds?: number;
  levelFilter?: string[];
  gear?: GearPiece | null;
  player?: string;
}) {
  const feel = feelFlags(reduce);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finished = useRef(false);
  const rng = useRef(mulberry32((Date.now() ^ 0x9e3779b9) >>> 0));
  const script = useRef(paceScript("drop_zone"));
  const [hud, setHud] = useState(0);
  const [paused, setPaused] = useState(false);
  const [version, setVersion] = useState<Version | null>(null);
  const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|drop_zone`;
  const medalBook = readMedals(player)[slot];
  const plates0 = startPlates(gear?.id === "plating" ? gearPlates(gear.rarity) : 0, maxHealth(hero) + bonusHealth);
  const offered = drawContracts((Date.now() ^ 0x51) >>> 0);
  const g = useRef<Model>({
    phase: "pick",
    bucket: "g",
    paceMark: performance.now(),
    pace: { qMs: 0, gameMs: 0, bursts: 0, beats: 0 },
    step: 0,
    qLeftInBurst: 0,
    zone: 1,
    clock: clockSeconds,
    elapsed: 0,
    qLeft: 12,
    qBudget: 12,
    beatLeft: 0,
    beatKind: "crate",
    beatAt: 0,
    plates: plates0.plates,
    plateHp: plates0.plateHp,
    maxPlates: plates0.maxPlates,
    hp: plates0.hp,
    maxHp: plates0.hp,
    shield: shieldCharges(main, backup),
    wind: windCharges(main, backup),
    windHp: windHealth(main, backup) || 40,
    combo: 0,
    best: 0,
    fastStreak: 0,
    score: 0,
    damage: 0,
    loot: 0,
    headshots: 0,
    headLoot: 0,
    bounties: 0,
    bountyLoot: 0,
    bountyPips: 3,
    bountyLeft: 0,
    bountyOn: false,
    platesBroken: false,
    fastN: 0,
    answered: 0,
    correct: 0,
    fastest: 0,
    hits: 0,
    charge: gear?.id === "battery" ? batteryStart(gear.rarity) * 100 : 0,
    ultLeft: 0,
    ultOn: false,
    assist: false,
    hintUsed: false,
    hints: hero === "sage" ? 1 : 0,
    fifty: fiftyUses(main, backup) + bonusFifty,
    hidden: [],
    why: "",
    whyOk: false,
    whyUntil: 0,
    cardId: "",
    levelId: "",
    contract: offered[0],
    offered,
    reviveStock: false,
    reviveUsed: false,
    hazard: false,
    dashHit: false,
    dashed: false,
    timeline: [],
    missed: [],
    attempts: [],
    crates: [],
    nextId: 1,
    shakeUntil: 0,
    hitUntil: 0,
    hudAt: 0,
    critFlash: 0,
    slow: false,
    item: null,
  });
  const api = useRef({ tick: (_dt: number, _now: number) => {} });
  const pausedRef = useRef(false);
  const names = plan.theme.enemy_names?.length ? plan.theme.enemy_names : ["Scout", "Raider", "Brute"];
  const accent = accentOf(plan);
  const windowFrac = headshotWindow(hero, gear?.id === "scope" ? 0.08 * rarityMultiplier(gear.rarity) : 0);
  const charm = gear?.id === "charm" ? gearCharmBonus(gear.rarity) : 0;
  const critChance = (gear?.id === "booster" ? gearCritChance(gear.rarity) : 0) + booster;

  function bump() {
    setHud((n) => n + 1);
  }

  function setBucket(next: "q" | "g") {
    const m = g.current;
    const now = performance.now();
    const dt = Math.max(0, now - m.paceMark);
    m.paceMark = now;
    if (m.bucket === "q") m.pace.qMs += dt;
    else m.pace.gameMs += Math.min(10000, dt);
    m.bucket = next;
  }

  function pull(calm: boolean) {
    const wave = Math.max(1, g.current.zone);
    const [min, max] = waveBand(wave);
    let pool = poolFor(plan, scope, "drop_zone").filter((item) => !levelFilter?.length || (item.level && levelFilter.includes(item.level.level_id)));
    if (!pool.length) pool = poolFor(plan, scope, "drop_zone");
    const types = [...new Set(pool.flatMap((item) => item.check.versions.map((v) => v.type)))];
    const route = routeTypes(types, calm);
    const narrowed = pool.filter((item) => item.check.versions.some((v) => route.types.includes(v.type)));
    const use = narrowed.length ? narrowed : pool;
    const item = pickFromPool(use, rng.current, min, max);
    let versionNow = serveCheck(item.check, server, rng.current, { includeExplain: false });
    onServer(server);
    if (!calm && (versionNow.type === "order" || versionNow.type === "match")) {
      const fast = item.check.versions.find((v) => v.type === "tf" || v.type === "mc" || v.type === "fill");
      if (fast) versionNow = fast;
    }
    const slow = versionNow.type === "order" || versionNow.type === "match";
    const budget = (questionBudget(wave, main, backup) + bonusSeconds) * (slow ? 1.6 : route.budgetScale) * (g.current.hazard ? 0.8 : 1);
    g.current.qBudget = budget;
    g.current.qLeft = budget;
    g.current.hidden = [];
    g.current.hintUsed = false;
    g.current.assist = false;
    g.current.item = { item, version: versionNow };
    setVersion(versionNow);
    return versionNow;
  }

  function hurt(dmg: number) {
    const m = g.current;
    m.hits += 1;
    if (m.shield > 0) {
      m.shield -= 1;
      return;
    }
    const next = absorbHit({ plates: m.plates, plateHp: m.plateHp, maxPlates: m.maxPlates, hp: m.hp }, dmg);
    if (next.cracked) m.platesBroken = true;
    m.plates = next.plates;
    m.plateHp = next.plateHp;
    m.hp = next.hp;
    if (m.hp <= 0 && m.wind > 0) {
      m.hp = m.windHp;
      m.wind = 0;
    } else if (m.hp <= 0 && m.reviveStock && !m.reviveUsed) {
      m.hp = 40;
      m.reviveUsed = true;
    }
    if (feel.shake) m.shakeUntil = performance.now() + 150;
    blip("bad");
    buzz(20, haptics);
  }

  function addFloat(text: string) {
    const m = g.current;
    const floats = (m as Model & { floats?: { text: string; born: number; x: number; y: number }[] }).floats ?? [];
    floats.push({ text, born: performance.now(), x: 40 + rng.current() * 40, y: 30 + rng.current() * 20 });
    (m as Model & { floats?: { text: string; born: number }[] }).floats = floats.slice(-3);
  }

  function burstParticles(x: number, y: number, color: string) {
    const m = g.current as Model & { parts?: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] };
    const parts = m.parts ?? [];
    const n = reduce ? 4 : 10;
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: (rng.current() - 0.5) * 80, vy: (rng.current() - 0.5) * 80, life: 0.45, color });
    const cap = feel.particles;
    m.parts = parts.slice(-cap);
  }

  function finish(kind: "extract" | "clear" | "dead" | "quit") {
    if (finished.current) return;
    finished.current = true;
    setBucket(g.current.bucket);
    const m = g.current;
    const eliminated = kind === "dead";
    const win = kind === "extract" || kind === "clear";
    const met = contractMet(m.contract, {
      headshots: m.headshots,
      bounties: m.bounties,
      platesBroken: m.platesBroken,
      combo: m.best,
      fast: m.fastN,
      zone: m.zone,
    });
    let loot = m.loot;
    if (met && !eliminated && kind !== "quit") loot = Math.round(loot * 1.2);
    if (kind === "clear") loot = Math.round(loot * 1.25);
    const banked = kind === "quit" ? 0 : bankLoot(loot, eliminated);
    const rewards = kind === "quit" ? { xp: 0, coins: 0 } : dropRewards(m.damage + banked, win);
    const note = kind === "clear" ? "Full Clear" : kind === "extract" ? `Extracted at zone ${m.zone}` : kind === "dead" ? "Eliminated" : "Left early";
    onFinish({
      result: kind === "quit" ? "quit" : win ? "win" : "loss",
      score: Math.round(m.damage + (kind === "quit" ? 0 : banked)),
      accuracy: m.answered ? m.correct / m.answered : 0,
      best_combo: m.best,
      damage: Math.round(m.damage),
      fastest_ms: m.fastest,
      duration_s: Math.round(m.elapsed),
      waves: m.zone,
      timeline: m.timeline,
      missed: m.missed,
      lives: Math.round(m.hp),
      towers: 0,
      overdrives: 0,
      leaks: m.hits,
      score_per_wave: [],
      answered: m.answered,
      correct: m.correct,
      waves_cleared: win ? m.zone : Math.max(0, m.zone - 1),
      xp: rewards.xp,
      coins: kind === "quit" ? 0 : lootCoins(banked),
      attempts: m.attempts,
      note,
      pace: { ...m.pace },
      breakdown: `Damage ${Math.round(m.damage)} · Headshots +${m.headLoot} · Bounties +${m.bountyLoot} · Extract x${zoneMultiplier(m.zone).toFixed(1)} · Contract ${met ? "+20%" : "open"}`,
      zoneReached: m.zone,
      hitsTaken: m.hits,
      contractDone: met,
      fullClear: kind === "clear",
      extracted: kind === "extract",
    });
  }

  function enterStep() {
    const m = g.current;
    const step = script.current[m.step];
    if (!step) {
      finish(m.hp > 0 ? "clear" : "dead");
      return;
    }
    if (step.kind === "burst") {
      m.zone = m.pace.bursts + 1;
      m.pace.bursts += 1;
      m.qLeftInBurst = step.questions;
      m.bountyOn = true;
      m.bountyPips = 3;
      m.bountyLeft = 10;
      setBucket("q");
      m.phase = "ask";
      pull(false);
      bump();
      return;
    }
    if (step.kind === "beat") {
      setBucket("g");
      m.phase = "beat";
      m.pace.beats += 1;
      m.beatLeft = step.beatMs / 1000;
      m.beatKind = step.target || "crate";
      m.beatAt = performance.now();
      m.dashed = false;
      m.dashHit = false;
      if (m.beatKind === "crate" && m.crates.length === 0) {
        m.crates.push({ id: m.nextId++, x: 30 + rng.current() * 40, y: 40 + rng.current() * 30, value: Math.round(60 * zoneMultiplier(m.zone) * (1 + charm)), taken: false });
      }
      bump();
      return;
    }
    setBucket("g");
    m.phase = "card";
    m.pace.beats += 1;
    bump();
  }

  function afterBurstQuestion() {
    const m = g.current;
    m.qLeftInBurst -= 1;
    if (m.qLeftInBurst > 0) {
      setBucket("q");
      m.phase = "ask";
      pull(false);
      bump();
      return;
    }
    m.step += 1;
    enterStep();
  }

  function gradeAnswer(response: Response | null, timeout: boolean) {
    const m = g.current;
    const cur = m.item;
    if (!cur || m.phase !== "ask") return;
    const ms = Math.round((m.qBudget - Math.max(0, m.qLeft)) * 1000);
    let correct = false;
    if (!timeout && response && response.type !== "explain") correct = grade(cur.version, response).correct;
    m.answered += 1;
    m.attempts.push({
      unit_id: cur.item.unit.unit_id,
      level_id: cur.item.level?.level_id ?? "",
      check_id: cur.item.check.check_id,
      version_id: cur.version.version_id,
      qtype: cur.version.type,
      correct,
      ms,
      hint_used: m.hintUsed,
    });
    const elapsed = m.qBudget - Math.max(0, m.qLeft);
    const fast = correct && (m.ultOn && hero === "nova" ? true : elapsed / Math.max(0.01, m.qBudget) <= windowFrac);
    if (correct) {
      m.correct += 1;
      m.combo += 1;
      if (m.combo > m.best) m.best = m.combo;
      if (!m.fastest || ms < m.fastest) m.fastest = ms;
      if (fast) {
        m.fastN += 1;
        m.fastStreak += 1;
        m.headshots += 1;
      } else m.fastStreak = 0;
      const shot = shotScore({ consecutive: m.combo, elapsed, budget: m.qBudget, hero, main, backup, forge, booster });
      let gain = shot.scoreGain * (fast ? 1.5 : 1);
      const crit = rng.current() < critChance;
      if (crit) gain *= 1.2;
      if (m.ultOn && hero === "vex") gain *= 1.15;
      m.damage += shot.damage * (fast ? 1.5 : 1);
      m.score = m.damage;
      const crateValue = Math.round(80 * zoneMultiplier(m.zone) * (fast ? 2 : 1) * (1 + charm) * (m.hazard ? 1.5 : 1));
      m.crates.push({ id: m.nextId++, x: 28 + rng.current() * 44, y: 36 + rng.current() * 28, value: crateValue, taken: false });
      if (fast) m.headLoot += Math.round(gain * 0.5);
      m.charge = Math.min(100, m.charge + chargeDelta("correct") + (fast ? chargeDelta("fast") : 0));
      const plated = replate({ plates: m.plates, plateHp: m.plateHp, maxPlates: m.maxPlates, hp: m.hp }, m.fastStreak);
      if (plated.restored) {
        m.plates = plated.state.plates;
        m.plateHp = plated.state.plateHp;
        addFloat("plate up");
      }
      if (m.bountyOn) {
        if (m.combo >= 3) {
          m.bountyOn = false;
          m.bountyPips = 0;
          const pay = Math.round(500 * zoneMultiplier(m.zone));
          m.loot += pay;
          m.bountyLoot += pay;
          m.bounties += 1;
          addFloat("BOUNTY");
        } else {
          const strike = bountyStrike(m.bountyPips, true);
          m.bountyPips = strike.pips;
          if (strike.dead) {
            m.bountyOn = false;
            const pay = Math.round(500 * zoneMultiplier(m.zone));
            m.loot += pay;
            m.bountyLoot += pay;
            m.bounties += 1;
          }
        }
      }
      if (feel.floats) addFloat(fast ? "HEADSHOT" : `+${Math.round(gain)}`);
      if (feel.hitStop && (fast || crit)) m.hitUntil = performance.now() + HIT_STOP_MS;
      if (crit) m.critFlash = performance.now() + 220;
      burstParticles(70, 55, fast ? token("--sq-yellow") : accent);
      blip("ok");
      buzz(12, haptics);
      m.why = cur.version.why;
      m.whyOk = true;
      m.whyUntil = performance.now() + 1200;
      m.cardId = cur.item.check.card_ids[0] ?? "";
      m.levelId = cur.item.level?.level_id ?? "";
      afterBurstQuestion();
      return;
    }
    noteMiss(server, cur.item.check.check_id);
    onServer(server);
    if (!(m.ultOn && hero === "vex")) m.combo = 0;
    m.fastStreak = 0;
    if (m.bountyOn) {
      const strike = bountyStrike(m.bountyPips, false);
      m.bountyPips = strike.pips;
    }
    hurt(zoneHit(m.zone));
    m.missed.push({
      check_id: cur.item.check.check_id,
      version_id: cur.version.version_id,
      why: cur.version.why,
      card_id: cur.item.check.card_ids[0] ?? "",
      level_id: cur.item.level?.level_id ?? "",
    });
    m.why = cur.version.why;
    m.whyOk = false;
    m.cardId = cur.item.check.card_ids[0] ?? "";
    m.levelId = cur.item.level?.level_id ?? "";
    if (m.hp <= 0) {
      finish("dead");
      return;
    }
    m.phase = "wrong";
    bump();
  }

  function grabCrate(id: number) {
    const m = g.current;
    const crate = m.crates.find((c) => c.id === id && !c.taken);
    if (!crate) return;
    crate.taken = true;
    const got = crateTake(crate.value, true);
    m.loot += got;
    m.charge = Math.min(100, m.charge + chargeDelta("crate"));
    if (feel.floats) addFloat(`+${got}`);
    blip("tap");
    bump();
  }

  function buy(item: "plate" | "revive" | "hazard") {
    const m = g.current;
    const deal = buyStation(m.loot, item, m.reviveStock);
    if (!deal.ok) return;
    m.loot = deal.loot;
    if (item === "plate") {
      m.plates += 1;
      m.maxPlates += 1;
      m.plateHp = 25;
    } else if (item === "revive") m.reviveStock = true;
    else m.hazard = true;
    blip("tap");
    bump();
  }

  function fireUlt() {
    const m = g.current;
    if (m.charge < 100 || m.phase === "pick") return;
    m.charge = 0;
    const effect = ultEffect(hero as UltHero, "drop_zone");
    m.ultLeft = effect.seconds;
    m.ultOn = effect.seconds > 0 || hero === "brick" || hero === "sage";
    if (hero === "brick") {
      m.plates = m.maxPlates + 1;
      m.maxPlates += 1;
      m.plateHp = 25;
      m.ultOn = true;
      m.ultLeft = 2;
    }
    if (hero === "sage") {
      m.assist = true;
      m.hintUsed = true;
      m.slow = true;
      const cur = m.item;
      if (cur) sageAssist(cur.version.type === "explain" ? "mc" : cur.version.type);
      if (cur?.version.type === "tf") m.qLeft += 3;
      m.ultLeft = Math.max(m.ultLeft, 4);
    }
    blip("go");
    bump();
  }

  api.current.tick = (dt, now) => {
    const m = g.current;
    if (finished.current || pausedRef.current) {
      paint();
      return;
    }
    if (now < m.hitUntil) {
      paint();
      return;
    }
    if (m.ultLeft > 0) {
      m.ultLeft = Math.max(0, m.ultLeft - dt);
      if (m.ultLeft === 0) {
        m.ultOn = false;
        m.slow = false;
      }
    }
    const frozen = m.ultOn && hero === "nova";
    if (m.phase === "ask" || m.phase === "beat") {
      if (!frozen) m.clock -= dt;
      m.elapsed += dt;
      const mark = Math.floor(m.elapsed / 5) * 5;
      if (!m.timeline.length || m.timeline[m.timeline.length - 1]!.t !== mark) m.timeline.push({ t: mark, score: Math.round(m.damage + m.loot) });
      if (m.bountyOn) m.bountyLeft -= dt;
      if (m.bountyLeft <= 0) m.bountyOn = false;
    }
    if (m.phase === "ask") {
      const rate = m.slow ? 0.7 : 1;
      if (!frozen) m.qLeft -= dt * rate;
      if (m.clock <= 0) {
        m.clock = 0;
        finish(m.zone >= 6 ? "clear" : "extract");
        return;
      }
      if (m.qLeft <= 0) gradeAnswer(null, true);
    } else if (m.phase === "beat") {
      m.beatLeft -= dt;
      if (m.beatKind === "dash" && !m.dashed && !m.dashHit && (now - m.beatAt) / 1000 > 1.2) {
        hurt(10);
        m.dashHit = true;
        if (m.hp <= 0) {
          finish("dead");
          return;
        }
      }
      if (m.beatLeft <= 0) {
        for (const crate of m.crates) {
          if (!crate.taken) {
            m.loot += crateTake(crate.value, false);
            crate.taken = true;
          }
        }
        m.crates = [];
        m.step += 1;
        enterStep();
      }
    }
    const parts = (m as Model & { parts?: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] }).parts;
    if (parts) {
      for (const p of parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      }
      (m as Model & { parts?: { life: number }[] }).parts = parts.filter((p) => p.life > 0).slice(-feel.particles);
    }
    if (now - m.hudAt > 250) {
      m.hudAt = now;
      bump();
    }
    paint();
  };

  function paint() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const box = canvas.parentElement?.getBoundingClientRect();
    const w = box?.width ?? 360;
    const h = box?.height ?? 280;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.floor(w * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = g.current;
    const shake = feel.shake && performance.now() < m.shakeUntil ? (rng.current() - 0.5) * 8 : 0;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    const cx = w * 0.5;
    const cy = h * 0.58;
    const ring = Math.min(w, h) * (0.46 - (m.zone - 1) * 0.04);
    ctx.beginPath();
    ctx.arc(cx, cy, ring, 0, Math.PI * 2);
    ctx.strokeStyle = token("--sq-hot");
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
    const progress = m.phase === "ask" ? 1 - Math.max(0, m.qLeft) / Math.max(0.01, m.qBudget) : 0.2;
    const ex = cx + Math.cos(m.zone) * (w * 0.42) * (1 - progress);
    const ey = cy - h * 0.34 * (1 - progress);
    ctx.strokeStyle = token("--sq-white");
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = token("--sq-white");
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = token("--sq-navy");
    ctx.fillRect(cx - 8, cy, 16, 14);
    if (m.bountyOn) {
      ctx.strokeStyle = token("--sq-yellow");
      ctx.lineWidth = 3;
      ctx.strokeRect(ex - 16, ey - 16, 32, 32);
    }
    ctx.fillStyle = m.bountyOn ? token("--sq-yellow") : token("--sq-hot");
    ctx.beginPath();
    ctx.arc(ex, ey, 12, 0, Math.PI * 2);
    ctx.fill();
    const parts = (m as Model & { parts?: { x: number; y: number; life: number; color: string }[] }).parts ?? [];
    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect((p.x / 100) * w, (p.y / 100) * h, 4, 4);
    }
    ctx.globalAlpha = 1;
    if (feel.floats) {
      const floats = (m as Model & { floats?: { text: string; born: number; x: number; y: number }[] }).floats ?? [];
      const keep = floats.filter((f) => performance.now() - f.born < 900);
      (m as Model & { floats?: typeof keep }).floats = keep.slice(-3);
      ctx.fillStyle = performance.now() < m.critFlash ? token("--sq-yellow") : token("--sq-white");
      ctx.font = "700 14px sans-serif";
      for (const f of keep) ctx.fillText(f.text, (f.x / 100) * w, (f.y / 100) * h);
    }
    if (m.hp / m.maxHp < 0.4) {
      const vg = ctx.createRadialGradient(cx, cy, ring * 0.4, cx, cy, Math.max(w, h));
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(180,40,40,0.45)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
    if (performance.now() < m.critFlash) {
      ctx.fillStyle = "rgba(232,212,139,0.18)";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    void names;
  }

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const stop = startFrameLoop((dt, now) => api.current.tick(dt, now));
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (quitSignal > 0) finish("quit");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quitSignal]);

  const m = g.current;
  const chip = pbChip(Math.round(m.damage + m.loot), m.elapsed, medalBook?.pbTimeline ?? ghost.map((row) => row.score));
  const coach = !readCoach(player).crate && m.phase === "beat";
  const beatClass = m.phase === "beat" ? "is-beat" : m.phase === "card" ? "is-card" : "";
  void hud;

  return (
    <section className={`sq-play sq-drop ${beatClass} ${feel.shake && performance.now() < m.shakeUntil ? "sq-shake" : ""}`} data-qa="drop-zone">
      <div className="sq-arena">
        <canvas ref={canvasRef} />
        <div className="sq-hud-in">
          <span className="sq-num sq-clock">{formatClock(m.clock)}</span>
          <span className="sq-pips" aria-label={`Zone ${m.zone}`}>
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} className={i < m.zone ? "on" : ""} />
            ))}
          </span>
          <span className="sq-num">{m.plates} plates</span>
          <span className="sq-num">{Math.round(m.hp)} hp</span>
          <span className="sq-num">{Math.round(m.loot)} loot</span>
          <span className="sq-num">x{m.combo}</span>
          <span className="sq-num">{contractLabel(m.contract)}</span>
          <span className={`sq-num sq-pb ${chip.tone}`}>{chip.text}</span>
        </div>
        <div className="sq-health" aria-hidden="true">
          <span style={{ width: `${Math.max(0, (m.hp / m.maxHp) * 100)}%` }} />
        </div>
        {m.phase !== "pick" ? <UltButton hero={hero as UltHero} charge={m.charge} reduce={reduce} onFire={fireUlt} /> : null}
        {m.phase === "beat" && m.beatKind === "crate"
          ? m.crates.filter((c) => !c.taken).map((c) => (
              <button key={c.id} className="sq-bubble sq-press" style={{ position: "absolute", left: `${c.x}%`, top: `${c.y}%` }} data-qa="crate" onClick={() => grabCrate(c.id)}>
                Crate
              </button>
            ))
          : null}
        {m.phase === "beat" && m.beatKind === "dash" ? (
          <button
            className="sq-bubble sq-press"
            style={{ position: "absolute", left: "42%", top: "62%" }}
            data-qa="dash"
            onClick={() => {
              if (g.current.dashed || g.current.dashHit) return;
              g.current.dashed = true;
              g.current.charge = Math.min(100, g.current.charge + chargeDelta("dodge"));
              blip("go");
              bump();
            }}
          >
            Dash
          </button>
        ) : null}
        {m.phase === "beat" && m.beatKind === "target" ? (
          <button className="sq-bubble sq-press" style={{ position: "absolute", left: "18%", top: "48%" }} data-qa="target" onClick={() => bump()}>
            Mark
          </button>
        ) : null}
        {coach ? (
          <button
            className="sq-coach"
            onClick={() => {
              markCoach(player, "crate");
              bump();
            }}
          >
            Tap a crate to grab it
          </button>
        ) : null}
      </div>
      <div className="sq-qwrap">
        {m.phase === "pick" ? (
          <div className="sq-extract" data-qa="contract">
            <p className="sq-kicker">Pick a contract</p>
            {m.offered.map((id) => (
              <button
                key={id}
                className="sq-gold sq-press sq-contract"
                onClick={() => {
                  g.current.contract = id;
                  setBucket("g");
                  enterStep();
                }}
              >
                {contractLabel(id)}
              </button>
            ))}
          </div>
        ) : null}
        {m.phase === "ask" && version ? (
          <div className="sq-qscroll">
            <div className="sq-qbar">
              <span style={{ width: `${Math.max(0, (m.qLeft / m.qBudget) * 100)}%`, background: accent }} />
              {gear?.id === "scope" ? <i className="sq-scope-tick" style={{ left: `${windowFrac * 100}%` }} /> : null}
            </div>
            <QuestionPanel version={version} accent={accent} hiddenChoices={m.hidden} assist={m.assist} onAnswer={(response) => gradeAnswer(response, false)} />
            <div className="sq-qtools">
              {m.fifty > 0 && version.type === "mc" ? (
                <button
                  className="sq-mini sq-press"
                  onClick={() => {
                    const wrong = (version.choices ?? []).map((_, i) => i).filter((i) => i !== version.answer);
                    m.fifty -= 1;
                    m.hidden = shuffle(wrong, mulberry32(m.answered + 9)).slice(0, 2);
                    bump();
                  }}
                >
                  Fifty fifty ({m.fifty})
                </button>
              ) : null}
              {m.hints > 0 ? (
                <button
                  className="sq-mini sq-press"
                  onClick={() => {
                    m.hints -= 1;
                    m.hintUsed = true;
                    m.why = version.hint;
                    bump();
                  }}
                >
                  Hint
                </button>
              ) : null}
            </div>
            {m.hintUsed ? <p className="sq-hint">{version.hint}</p> : null}
          </div>
        ) : null}
        {m.phase === "wrong" ? (
          <div className="sq-why bad">
            <p>{m.why}</p>
            <button className="sq-mini sq-press" onClick={() => onShowCard(m.cardId, m.levelId)}>
              Show card
            </button>
            <button className="sq-gold sq-press" onClick={() => afterBurstQuestion()}>
              Continue
            </button>
          </div>
        ) : null}
        {m.phase === "beat" ? (
          <div className="sq-command" data-qa="beat">
            {performance.now() < m.whyUntil ? <p className="sq-why-strip">{m.why}</p> : null}
            <p className="sq-kicker">{m.beatKind === "dash" ? "Dash the spit" : m.beatKind === "target" ? "Mark a target" : "Sweep the crates"}</p>
          </div>
        ) : null}
        {m.phase === "card" ? (
          <div className="sq-extract" data-qa="extract-card">
            <p className="sq-num">{Math.round(m.loot)} loot</p>
            <p className="sq-num">Next x{zoneMultiplier(Math.min(6, m.zone + 1)).toFixed(1)}</p>
            <p className="sq-num">{Math.round(m.hp)} hp</p>
            <p className="sq-num">{m.plates} plates</p>
            <p>{contractLabel(m.contract)}</p>
            <button className="sq-mini sq-press sq-buy" disabled={m.loot < BUY_PRICE.plate} onClick={() => buy("plate")}>
              Plate {BUY_PRICE.plate}
            </button>
            <button className="sq-mini sq-press sq-buy" disabled={m.loot < BUY_PRICE.revive || m.reviveStock} onClick={() => buy("revive")}>
              Self-Revive {BUY_PRICE.revive}
            </button>
            <button className="sq-mini sq-press sq-buy" disabled={m.loot < BUY_PRICE.hazard || m.hazard} onClick={() => buy("hazard")}>
              Hazard Pay {BUY_PRICE.hazard}
            </button>
            <button className="sq-gold sq-press" data-qa="extract" onClick={() => finish("extract")}>
              Extract
            </button>
            <button
              className="sq-mini sq-press"
              data-qa="push"
              onClick={() => {
                g.current.step += 1;
                enterStep();
              }}
            >
              Push deeper
            </button>
          </div>
        ) : null}
      </div>
      {paused ? (
        <div className="sq-modal">
          <div className="sq-card">
            <h2>Paused</h2>
            <button className="sq-gold sq-press" onClick={() => setPaused(false)}>
              Resume
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function formatClock(s: number): string {
  const t = Math.max(0, Math.ceil(s));
  const min = Math.floor(t / 60);
  const r = t % 60;
  return `${min}:${String(r).padStart(2, "0")}`;
}

function token(name: string): string {
  if (typeof document === "undefined") return "transparent";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "transparent";
}
