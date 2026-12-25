import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Plan, Card, Level, Unit } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import { accentHex } from "../../ui/theme.ts";
import { bossAllowed, blockingLevel } from "../../flow/locks.ts";
import {
  UI_BRIEFED,
  UI_LOADOUT,
  UI_WORLD,
  applyWorldTap,
  briefingLabel,
  coinLine,
  currentWorldId,
  dayStreak,
  mapScrollDelta,
  markBriefed,
  nextFromPlan,
  resultsAction,
  shouldBrief,
  showOffline,
  streakLine,
  type BriefEntry,
  type LoadoutPick,
  type NextPlay,
} from "../../flow/next.ts";
import { closeModal, emptyQueue, openCount, pushModal, type ModalQueue } from "../../ui/modalQueue.ts";
import { BriefingOverlay, BossGate, LevelCard, LoadoutSheet, ModeArt, PlayNextTile, PlayerStrip, SpeedLines, StarsRow, Toggle, Wordmark, WorldChip } from "./shell.tsx";
import { validatePlan } from "../plan/validate.ts";
import type { Scope } from "../engine/pools.ts";
import { findLevel, findUnit } from "../engine/pools.ts";
import { createServer, mulberry32, noteMiss, serveCheck, type ServerState } from "../engine/serve.ts";
import { grade, type Response } from "../engine/grade.ts";
import { HEROES, PERKS, heroUnlocked, xpToNext, type HeroId, type PerkId } from "../game/perks.ts";
import { addDays, checkStrength, isBossOpen, isLevelOpen, isUnitOpen, levelTier, starsForTier, todayISO, TIER_NAME } from "../game/mastery.ts";
import { intervalsOf, myPlanCards, scheduleSilver, settleReview, tierGrid, tierSum, type WorldSnapshot } from "../game/review.ts";
import { chestForWin, combatMods, gearName, gearStat, rollGear, takeGear, type GearPiece } from "../game/loot.ts";
import { gearEffectLine, ultName } from "../../game/hero/ults.ts";
import { dropMedal, holdMedal, readMedals, replayLabel, writeMedal } from "../../game/medals.ts";
import { ResultsExtra } from "./combat.tsx";
import { labMultiplier } from "../modes/idle.ts";
import { decidePlanUpdate, worldPicker } from "../game/worlds.ts";
import { addXp } from "../data/profile.ts";
import { allRejected, everyProgress } from "../data/db.ts";
import { applyCloudCopy, cloudSession, cloudUrl, cloudUser, connectCloud, forcePhoneSave, MOCK_KEY, mockEnabled, peekCloudSave, signOutCloud, syncPhone, NOTES_KEY, type WorldNotice } from "../../sync/phone.ts";
import { CloudPanel } from "./Cloud.tsx";
import { BossRaid } from "./BossRaid.tsx";
import { Pickem } from "./Pickem.tsx";
import { IdleBase } from "./IdleBase.tsx";
import { MODES, modeById } from "../modes/catalog.ts";
import { BUILD_ID } from "../build.ts";
import "../content/packs/bundled.ts";
import { loadBundledPlans } from "../content/questions.ts";
import { arcadeListing, gameById } from "../games/registry.ts";
import { markTaught, readCoreClears, readTaught, writeCoreClears } from "../games/progress.ts";
import { clearPathRun, forgetBootPathRun, readBestScore, readBootPathRun, readWalkMul, speedLabel, writeBestScore, writeWalkMul } from "../games/path_defend/logic.ts";
import { PathDefend, type DefendSummary } from "../games/path_defend/PathDefend.tsx";
import {
  allExplains,
  allProgress,
  allRuns,
  clearGameData,
  countOutbox,
  listPlanRecords,
  loadServer,
  putPlan,
  pushOutbox,
  saveExplain,
  saveProgress,
  saveRun,
  saveServer,
  getProgress,
  type CheckProgress,
  type PlanRecord,
  type RunRecord,
} from "../data/db.ts";
import { makeAttempt, makeExplain, makeMastery, makeRun, opId } from "../data/events.ts";
import { clearLocalKeys, grantRewards, loadProfile, saveProfile, type Profile } from "../data/profile.ts";
import { blip, buzz, setSoundEnabled, unlockSound } from "../audio.ts";
import { Glyph, HeroArt, Icon } from "./icons.tsx";
import { CardVisual } from "./visuals.tsx";
import { QuestionPanel } from "./questions.tsx";
import { DropZone, type RunDraft } from "./DropZone.tsx";
import { HoldLine } from "./HoldLine.tsx";

type Tab = "hub" | "map" | "me";
type Screen =
  | { name: "hub" }
  | { name: "map" }
  | { name: "level"; levelId: string }
  | { name: "learn"; levelId: string; index: number }
  | { name: "scope"; modeId: string }
  | { name: "boss"; unitId: string }
  | { name: "loadout"; modeId: string; scope: Scope }
  | { name: "play"; modeId: string; scope: Scope; reviewKeys?: string[] }
  | { name: "results"; run: RunRecord; review?: boolean; quickTotal?: number }
  | { name: "defend"; mission: number; nonce: number }
  | { name: "teach"; gameId: string }
  | { name: "quick"; levelId: string }
  | { name: "base" }
  | { name: "profile" }
  | { name: "settings" }
  | { name: "cloud" };

type Sheet =
  | { type: "world" }
  | { type: "level"; levelId: string; modeId: string }
  | { type: "gate"; unitIndex: number; levelIndex: number; title: string }
  | { type: "loadout" }
  | { type: "leave" }
  | { type: "conflict"; date: string; data: string }
  | { type: "restore"; date: string; data: string }
  | { type: "levelup"; level: number; unlocks: string[] }
  | { type: "card"; card: Card; levelId: string };

const TABS: Tab[] = ["hub", "map", "me"];

function readKey(key: string): string {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function readList(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function readLoadout(): LoadoutPick | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(UI_LOADOUT) || "null") as LoadoutPick | null;
    if (parsed?.hero && parsed.main && parsed.backup) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

export function GameApp() {
  const [booted, setBooted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [records, setRecords] = useState<PlanRecord[]>([]);
  const [progress, setProgress] = useState<CheckProgress[]>([]);
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [explains, setExplains] = useState<{ answer_text: string; ts: string; check_id: string; grade?: string; feedback?: string }[]>([]);
  const [waiting, setWaiting] = useState(0);
  const [offline, setOffline] = useState(false);
  const [tab, setTab] = useState<Tab>("hub");
  const [coreClears, setCoreClears] = useState(() => readCoreClears());
  const [walkMul, setWalkMul] = useState<1 | 1.5 | 2.3>(() => readWalkMul());
  const [screen, setScreen] = useState<Screen>(() => {
    const saved = readBootPathRun();
    if (saved) return { name: "defend", mission: saved.mission, nonce: 1 };
    return readCoreClears() === 0 ? { name: "defend", mission: 0, nonce: 1 } : { name: "hub" };
  });
  const [stack, setStack] = useState<Screen[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [quitSignal, setQuitSignal] = useState(0);
  const [sheetQ, setSheetQ] = useState<ModalQueue<Sheet>>(emptyQueue());
  const [chest, setChest] = useState<{ label: string; duplicate: boolean; coins: number; piece: GearPiece | null; held: boolean } | null>(null);
  const [banner, setBanner] = useState<WorldNotice | null>(null);
  const [bossBeat, setBossBeat] = useState<{ line: string; region: string } | null>(null);
  const [uiWorld, setUiWorld] = useState(() => readKey(UI_WORLD));
  const [briefed, setBriefed] = useState<string[]>(() => readList(UI_BRIEFED));
  const [brief, setBrief] = useState<{ levelId: string; index: number; start: () => void } | null>(null);
  const [onLine, setOnLine] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollMem = useRef<number[]>([]);
  const prevScreen = useRef("hub");
  const [cloudOn, setCloudOn] = useState(false);
  const [lastSync, setLastSync] = useState("");
  const [syncMsg, setSyncMsg] = useState("");
  const [offlineDot, setOfflineDot] = useState(false);
  const [rejected, setRejected] = useState<{ op_id: string; error: string; kind: string; ts: string }[]>([]);
  const [planNotes, setPlanNotes] = useState<{ name: string; reason: string }[]>([]);
  const serverRef = useRef<ServerState>(createServer());
  const syncing = useRef(false);
  const syncRef = useRef<() => void>(() => {});
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const runsRef = useRef(runs);
  runsRef.current = runs;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const screenRef = useRef(screen.name);
  screenRef.current = screen.name;
  const plans = useMemo(() => {
    const out: Plan[] = [];
    for (const record of records) {
      if (!record.valid) continue;
      const checked = validatePlan(record.plan);
      if (checked.ok && checked.plan) out.push(checked.plan);
    }
    return out;
  }, [records]);
  const defendPlans = useMemo(() => loadBundledPlans(plans), [plans]);
  const worldIds = plans.filter((p) => p.kind !== "review").map((p) => p.plan_id);
  const plan = plans.find((p) => p.plan_id === currentWorldId(uiWorld, profile.lastPlanId, worldIds)) ?? plans.find((p) => p.kind !== "review") ?? plans[0] ?? null;
  const sheet = sheetQ.current;

  useEffect(() => {
    let gone = false;
    const min = window.setTimeout(() => {
      if (!gone) setBooted(true);
    }, 900);
    void (async () => {
      try {
        if (!localStorage.getItem("sq.v1.persisted")) {
          await navigator.storage?.persist?.();
          localStorage.setItem("sq.v1.persisted", "1");
        }
      } catch {
        /* ignore */
      }
      try {
        const res = await fetch("/plans/how-engines-work.v1.sq.json");
        const json = (await res.json()) as { plan_id?: string; plan_version?: number };
        const checked = validatePlan(json);
        await putPlan({
          plan_id: json.plan_id || "invalid-plan",
          plan_version: json.plan_version || 0,
          plan: json,
          valid: checked.ok,
          errors: checked.errors,
        });
      } catch {
        /* keep whatever is stored */
      }
      try {
        const [nextPlans, nextRuns, nextExplains, count] = await Promise.all([
          listPlanRecords(),
          allRuns(),
          allExplains(),
          countOutbox(),
        ]);
        if (gone) return;
        setRecords(nextPlans);
        setRuns(nextRuns);
        setExplains(nextExplains);
        setWaiting(count);
        setRejected(await allRejected());
        setCloudOn(!!cloudSession());
        try {
          setPlanNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || "[]") as { name: string; reason: string }[]);
        } catch {
          setPlanNotes([]);
        }
        const rows = await everyProgress();
        setProgress(rows);
        const preferred = nextPlans.find((r) => r.valid && r.plan_id === loadProfile().lastPlanId) ?? nextPlans.find((r) => r.valid);
        if (preferred) serverRef.current = await loadServer(preferred.plan_id);
      } catch {
        /* storage unavailable */
      }
      if (!gone) setLoaded(true);
      if ("serviceWorker" in navigator) {
        const warm = () => {
          if (!navigator.serviceWorker.controller) return;
          const urls = [...document.querySelectorAll("script[src], link[rel='stylesheet'], link[rel='modulepreload']")]
            .map((el) => (el instanceof HTMLScriptElement ? el.src : el instanceof HTMLLinkElement ? el.href : ""))
            .filter((url) => url.startsWith(location.origin));
          void Promise.all(urls.map((url) => fetch(url).catch(() => undefined)));
        };
        navigator.serviceWorker.addEventListener("controllerchange", warm);
        navigator.serviceWorker.register("/sw.js").then((reg) => {
          if (reg.active) setOffline(true);
        }).catch(() => {});
        navigator.serviceWorker.ready.then((reg) => {
          if (reg.active) setOffline(true);
          warm();
        }).catch(() => {});
      }
    })();
    return () => {
      gone = true;
      window.clearTimeout(min);
    };
  }, []);

  useEffect(() => {
    const el = document.getElementById("sq-haptic");
    el?.setAttribute("switch", "");
    const reduce = profile.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.dataset.reduce = reduce ? "1" : "0";
    setSoundEnabled(profile.sound);
  }, [profile.reduceMotion, profile.sound]);

  const openSheet = useCallback((item: Sheet) => {
    setSheetQ((queue) => pushModal(queue, item));
  }, []);
  const shutSheet = useCallback(() => {
    setSheetQ((queue) => closeModal(queue));
  }, []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") shutSheet();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet, shutSheet]);
  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timer);
  }, [banner]);

  const toastMsg = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const updateProfile = useCallback((next: Profile) => {
    setProfile(next);
    saveProfile(next);
  }, []);

  const tiers = useMemo(() => (plan ? buildTiers(plan, progress, profile.bossesBeaten) : []), [plan, progress, profile.bossesBeaten]);
  const bossesNow = plan ? bossFlags(plan, profile.bossesBeaten) : [];
  const reviewRows = Object.entries(profile.reviews ?? {})
    .filter(([key]) => key.startsWith(`${plan?.plan_id}|`))
    .map(([key, slot]) => ({ key, due: slot.due, levelId: key.split("|")[1] ?? "", title: key }));
  const upcoming = plan ? nextFromPlan(plan, tiers, bossesNow, reviewRows, todayISO()) : null;

  useEffect(() => {
    setOnLine(navigator.onLine);
    const up = () => setOnLine(true);
    const down = () => setOnLine(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  useEffect(() => {
    const saved = readLoadout();
    if (!saved) return;
    setProfile((prev) => ({ ...prev, lastHero: saved.hero as HeroId, lastMain: saved.main as PerkId, lastBackup: saved.backup as PerkId }));
  }, []);

  useEffect(() => {
    const prev = prevScreen.current;
    prevScreen.current = screen.name;
    if (prev !== "map" || screen.name === "map" || !plan) return;
    const unit = plan.units.find((item) => !profileRef.current.seenBeats[`${plan.plan_id}|${item.unit_id}`]);
    if (!unit) return;
    const key = `${plan.plan_id}|${unit.unit_id}`;
    updateProfile({ ...profileRef.current, seenBeats: { ...profileRef.current.seenBeats, [key]: true } });
  }, [screen.name, plan, updateProfile]);

  useEffect(() => {
    if (screen.name !== "map" || !upcoming) return;
    const id = upcoming.kind === "boss" ? `sq-boss-${upcoming.unitId}` : `sq-node-${upcoming.levelId}`;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(id);
      const chip = document.querySelector(".sq-map .sq-world-chip");
      if (!el || !chip) return;
      const target = el.querySelector(":scope > .sq-node") ?? el;
      const rect = target.getBoundingClientRect();
      const delta = mapScrollDelta(rect.top, rect.bottom, chip.getBoundingClientRect().top, window.innerHeight);
      if (delta) window.scrollBy(0, delta);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [screen.name, upcoming?.kind, upcoming?.levelId, upcoming?.unitId]);

  const push = (next: Screen) => {
    scrollMem.current.push(window.scrollY);
    window.scrollTo(0, 0);
    setStack((s) => [...s, screen]);
    setScreen(next);
  };
  const back = () => {
    if (screen.name === "play" || screen.name === "quick") {
      openSheet({ type: "leave" });
      return;
    }
    const y = scrollMem.current.pop() ?? 0;
    setStack((s) => {
      const copy = s.slice();
      const prev = copy.pop();
      if (prev) setScreen(prev);
      else setScreen(tab === "map" ? { name: "map" } : tab === "me" ? { name: "profile" } : { name: "hub" });
      return copy;
    });
    window.requestAnimationFrame(() => window.scrollTo(0, y));
  };
  const goTab = (next: Tab) => {
    if (screen.name === "play" || screen.name === "quick") {
      openSheet({ type: "leave" });
      return;
    }
    scrollMem.current = [];
    window.scrollTo(0, 0);
    setTab(next);
    setStack([]);
    setSheetQ(emptyQueue());
    setBanner(null);
    setScreen(next === "map" ? { name: "map" } : next === "me" ? { name: "profile" } : { name: "hub" });
    blip("tap");
  };

  const touchServer = useCallback(() => {
    if (!plan) return;
    const copy = {
      history: serverRef.current.history.slice(),
      bags: { ...serverRef.current.bags },
      missLock: { ...serverRef.current.missLock },
      lastServed: { ...serverRef.current.lastServed },
      lastType: { ...serverRef.current.lastType },
    };
    void saveServer(plan.plan_id, copy);
  }, [plan]);

  const finishRun = useCallback(
    async (draft: RunDraft, modeId: string, scope: Scope, reviewKeys?: string[]) => {
      if (!plan) return;
      const runId = opId();
      const key = scopeKey(modeId, plan.plan_id, scope);
      const unit = scope.unitId ? findUnit(plan, scope.unitId) : scope.levelId ? findLevel(plan, scope.levelId)?.unit : undefined;
      const run: RunRecord = {
        run_id: runId,
        mode: modeId,
        plan_id: plan.plan_id,
        unit_id: unit?.unit_id ?? "",
        level_id: scope.levelId,
        scope_kind: scope.kind,
        scope_key: key,
        hero: profile.lastHero,
        main_perk: profile.lastMain,
        backup_perk: profile.lastBackup,
        result: draft.result,
        score: draft.score,
        accuracy: draft.accuracy,
        best_combo: draft.best_combo,
        damage: draft.damage,
        fastest_ms: draft.fastest_ms,
        duration_s: draft.duration_s,
        waves: draft.waves,
        xp: draft.result === "quit" ? 0 : Math.round(draft.xp * labMultiplier(profile.base?.lab ?? 0)),
        coins: draft.result === "quit" ? 0 : Math.round(draft.coins * (1 + (profile.gear?.id === "charm" ? gearStat("charm", profile.gear.rarity) : 0))),
        timeline: draft.timeline,
        missed: draft.missed,
        lives: draft.lives,
        towers: draft.towers,
        overdrives: draft.overdrives,
        leaks: draft.leaks,
        score_per_wave: draft.score_per_wave,
        answered: draft.answered,
        correct: draft.correct,
        waves_cleared: draft.waves_cleared,
        ts: new Date().toISOString(),
        parries: draft.parries,
        hit_rate: draft.hit_rate,
        note: draft.note,
        picks: draft.picks,
        gear_id: profile.gear ? `${profile.gear.id}:${profile.gear.rarity}` : "",
        pace: draft.pace,
        breakdown: draft.breakdown,
        zoneReached: draft.zoneReached,
        hitsTaken: draft.hitsTaken,
        contractDone: draft.contractDone,
        fullClear: draft.fullClear,
        extracted: draft.extracted,
        bossSeconds: draft.bossSeconds,
        maxLives: draft.maxLives,
      };
      if (draft.result !== "quit" && (modeId === "drop_zone" || modeId === "hold_the_line")) {
        const player = cloudUser() || "local";
        const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|${modeId}`;
        const rank =
          modeId === "drop_zone"
            ? dropMedal({
                result: draft.result,
                extracted: !!draft.extracted || !!draft.fullClear,
                fullClear: !!draft.fullClear,
                zone: draft.zoneReached ?? draft.waves,
                accuracy: draft.accuracy,
                hits: draft.hitsTaken ?? 0,
                contract: !!draft.contractDone,
              })
            : holdMedal({
                result: draft.result,
                lives: draft.lives,
                maxLives: draft.maxLives ?? draft.lives,
                accuracy: draft.accuracy,
                bossSeconds: draft.bossSeconds ?? 0,
              });
        const prev = readMedals(player)[slot];
        run.medalRank = rank;
        run.pbNew = draft.score > (prev?.pb ?? 0);
        writeMedal(player, slot, { best: rank, pb: draft.score, pbTimeline: draft.timeline.map((row) => row.score) });
      }
      await saveRun(run);
      await pushOutbox(
        makeRun({
          run_id: runId,
          mode: modeId,
          plan_id: plan.plan_id,
          unit_id: run.unit_id,
          level_id: run.level_id,
          hero: run.hero,
          main_perk: run.main_perk,
          backup_perk: run.backup_perk,
          result: run.result,
          score: run.score,
          accuracy: run.accuracy,
          best_combo: run.best_combo,
          damage: run.damage,
          fastest_ms: run.fastest_ms,
          duration_s: run.duration_s,
          waves: run.waves,
          xp: run.xp,
          coins: run.coins,
        }),
      );
      let nextProgress = progress.slice();
      const touched = new Set<string>();
      for (const attempt of draft.attempts) {
        const keyP = `${attempt.level_id}|${attempt.check_id}`;
        let row = nextProgress.find((p) => p.level_id === attempt.level_id && p.check_id === attempt.check_id);
        if (!row) {
          row = { plan_id: plan.plan_id, unit_id: attempt.unit_id, level_id: attempt.level_id, check_id: attempt.check_id, attempts: [] };
          nextProgress = [...nextProgress, row];
        }
        row.attempts = [...row.attempts, { correct: attempt.correct, ts: run.ts, version_id: attempt.version_id }];
        await saveProgress(row);
        await pushOutbox(
          makeAttempt({
            plan_id: plan.plan_id,
            plan_version: plan.plan_version,
            unit_id: attempt.unit_id,
            level_id: attempt.level_id,
            check_id: attempt.check_id,
            version_id: attempt.version_id,
            qtype: attempt.qtype,
            mode: modeId,
            correct: attempt.correct,
            ms: attempt.ms,
            confidence: attempt.confidence ?? 0,
            hint_used: attempt.hint_used,
            perk: profile.lastMain,
            run_id: runId,
          }),
        );
        touched.add(keyP);
      }
      let nextProfile = profile;
      if (draft.result === "win" && (modeId === "hold_the_line" || modeId === "boss_raid") && unit) {
        nextProfile = {
          ...nextProfile,
          bossesBeaten: { ...nextProfile.bossesBeaten, [`${plan.plan_id}|${unit.boss.boss_id}`]: true },
        };
        const unitIndex = plan.units.findIndex((u) => u.unit_id === unit.unit_id);
        const nextUnit = plan.units[unitIndex + 1];
        if (modeId === "boss_raid") setBossBeat({ line: unit.boss.defeat_line, region: nextUnit ? nextUnit.region_name : "" });
        if (unitIndex === plan.units.length - 1 && !nextProfile.seenOutro[plan.plan_id]) {
          nextProfile = { ...nextProfile, seenOutro: { ...nextProfile.seenOutro, [plan.plan_id]: true } };
        }
      }
      if (draft.result !== "quit") {
        const granted = grantRewards(nextProfile, run.xp, run.coins, draft.result === "win", draft.answered, draft.correct, draft.result === "win" || draft.result === "done");
        nextProfile = granted.profile;
        if (granted.leveled) openSheet({ type: "levelup", level: nextProfile.level, unlocks: granted.unlocks });
      }
      nextProfile = { ...nextProfile, lastPlanId: plan.plan_id };
      setProgress(nextProgress);
      const oldTiers = buildTiers(plan, progress, profile.bossesBeaten);
      const newTiers = buildTiers(plan, nextProgress, nextProfile.bossesBeaten);
      for (let ui = 0; ui < plan.units.length; ui++) {
        const u = plan.units[ui]!;
        for (let li = 0; li < u.levels.length; li++) {
          const level = u.levels[li]!;
          if ((oldTiers[ui]?.[li] ?? 0) !== (newTiers[ui]?.[li] ?? 0)) {
            const attempts = level.checks.reduce((n, c) => n + (nextProgress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.length ?? 0), 0);
            const correct = level.checks.reduce((n, c) => n + (nextProgress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.filter((a) => a.correct).length ?? 0), 0);
            const tier = newTiers[ui]![li]!;
            const today = todayISO();
            const reviewKey = `${plan.plan_id}|${level.level_id}`;
            const oldTier = oldTiers[ui]?.[li] ?? 0;
            if (oldTier < 3 && tier >= 3 && !nextProfile.reviews?.[reviewKey]) {
              nextProfile = { ...nextProfile, reviews: { ...(nextProfile.reviews ?? {}), [reviewKey]: scheduleSilver(today, intervalsOf(plan)) } };
            }
            const slot = nextProfile.reviews?.[reviewKey];
            await pushOutbox(
              makeMastery({
                plan_id: plan.plan_id,
                unit_id: u.unit_id,
                level_id: level.level_id,
                tier,
                stars: starsForTier(tier),
                accuracy: attempts ? correct / attempts : 0,
                attempts,
                last_played: today,
                next_review: slot?.due ?? addDays(today, intervalsOf(plan)[0] ?? 7),
              }),
            );
          }
        }
      }
      if (reviewKeys?.length && draft.result !== "quit") {
        const today = todayISO();
        const reviews = { ...(nextProfile.reviews ?? {}) };
        for (const id of reviewKeys) {
          const slot = reviews[id];
          if (slot) reviews[id] = settleReview(slot, today, draft.accuracy);
        }
        const base = draft.accuracy >= 0.8 ? { ...nextProfile.base, boostUntil: Date.now() + 3_600_000 } : nextProfile.base;
        nextProfile = { ...nextProfile, reviews, base };
      }
      if (draft.result !== "quit") {
        const prior = runs.filter((r) => r.scope_key === key && r.result !== "quit");
        const best = prior.reduce((m, r) => Math.max(m, r.score), -1);
        const newPb = prior.length > 0 && draft.score > best;
        const bossKey = unit ? `${plan.plan_id}|${unit.boss.boss_id}` : "";
        const rarity = chestForWin(modeId, draft.result, draft.accuracy, {
          newPb,
          bossFirstKill: modeId === "boss_raid" && draft.result === "win" && !profile.bossesBeaten[bossKey],
        });
        if (rarity) {
          const piece = rollGear(rarity, Math.floor(Math.random() * 5));
          if (!nextProfile.gear) {
            nextProfile = { ...nextProfile, gear: piece };
            setChest({ label: gearName(piece), duplicate: false, coins: 0, piece, held: false });
          } else {
            const taken = takeGear(nextProfile.gear, piece);
            if (taken.duplicate) {
              nextProfile = { ...nextProfile, coins: nextProfile.coins + taken.coins };
              setChest({ label: gearName(piece), duplicate: true, coins: taken.coins, piece, held: false });
            } else {
              setChest({ label: gearName(piece), duplicate: false, coins: 0, piece, held: true });
            }
          }
        }
      }
      updateProfile(nextProfile);
      const freshRuns = [run, ...runs];
      setRuns(freshRuns);
      setWaiting(await countOutbox());
      setSheetQ(emptyQueue());
      setStack([]);
      setScreen({ name: "results", run, review: !!reviewKeys?.length });
      window.setTimeout(() => syncRef.current(), 30);
    },
    [plan, profile, progress, runs, updateProfile],
  );

  useEffect(() => {
    if (!loaded) return;
    let stop = false;
    const runSync = async () => {
      if (stop || syncing.current || screenRef.current === "play" || screenRef.current === "defend") return;
      if (!cloudSession()) return;
      syncing.current = true;
      try {
        const snap = profileRef.current;
        const result = await syncPhone(
          snap,
          runsRef.current.map((r) => ({ mode: r.mode, score: r.score, result: r.result, ts: r.ts, plan_id: r.plan_id })),
          progressRef.current.map((row) => ({ plan_id: row.plan_id, level_id: row.level_id, check_id: row.check_id, attempts: row.attempts })),
          {},
        );
        if (stop || !result) return;
        setOfflineDot(result.offline);
        if (result.sessionCleared) {
          setCloudOn(false);
          setSyncMsg("Sign in again");
        } else setCloudOn(true);
        if (result.message) setSyncMsg(result.message);
        if (result.save === "conflict" && result.conflict) openSheet({ type: "conflict", date: result.conflict.updatedAt, data: result.conflict.data });
        const xp = result.grades.reduce((n, g) => n + g.xp, 0);
        if (xp > 0) {
          const gained = addXp(profileRef.current, xp);
          updateProfile(gained.profile);
          if (gained.leveled) openSheet({ type: "levelup", level: gained.profile.level, unlocks: gained.unlocks });
        }
        if (result.grades.length) setExplains(await allExplains());
        setRecords(await listPlanRecords());
        const notice = result.notices?.find((row) => row.kind === "new") ?? result.notices?.[0];
        if (notice) setBanner(notice);
        setWaiting(await countOutbox());
        setRejected(await allRejected());
        try {
          setPlanNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || "[]") as { name: string; reason: string }[]);
        } catch {
          setPlanNotes([]);
        }
        setLastSync(new Date().toLocaleTimeString());
      } catch {
        setOfflineDot(true);
      } finally {
        syncing.current = false;
      }
    };
    syncRef.current = () => void runSync();
    void runSync();
    if (profileRef.current.totals.runs === 0 && profileRef.current.xp === 0 && profileRef.current.coins === 0 && cloudSession()) {
      void peekCloudSave().then((save) => {
        if (save.exists) openSheet({ type: "restore", date: save.updatedAt, data: save.data });
      });
    }
    const onOnline = () => void runSync();
    window.addEventListener("online", onOnline);
    const timer = window.setInterval(() => void runSync(), 10 * 60 * 1000);
    return () => {
      stop = true;
      window.removeEventListener("online", onOnline);
      window.clearInterval(timer);
    };
  }, [loaded, updateProfile]);

  function saveLoadout(hero: HeroId, main: PerkId, backup: PerkId) {
    localStorage.setItem(UI_LOADOUT, JSON.stringify({ hero, main, backup }));
    updateProfile({ ...profileRef.current, lastHero: hero, lastMain: main, lastBackup: backup });
  }

  function chooseWorld(id: string) {
    const next = applyWorldTap({ currentWorld: uiWorld || profileRef.current.lastPlanId, pendingIntro: "stale" }, id);
    setUiWorld(next.currentWorld);
    localStorage.setItem(UI_WORLD, next.currentWorld);
    updateProfile({ ...profileRef.current, lastPlanId: next.currentWorld });
    setSheetQ(emptyQueue());
  }

  function beginRun(modeId: string, scope: Scope, reviewKeys?: string[]) {
    setQuitSignal(0);
    setBrief(null);
    setSheetQ(emptyQueue());
    scrollMem.current.push(window.scrollY);
    window.scrollTo(0, 0);
    setStack((s) => [...s, { name: "hub" }]);
    setScreen({ name: "play", modeId, scope, reviewKeys });
  }

  function armBrief(levelId: string, entry: BriefEntry, start: () => void) {
    if (!levelId || !shouldBrief(levelId, briefed, entry)) {
      start();
      return;
    }
    setBrief({ levelId, index: 0, start });
  }

  function closeBrief(kind: "skip" | "play") {
    if (!brief) return;
    const next = markBriefed(brief.levelId, briefed);
    setBriefed(next);
    localStorage.setItem(UI_BRIEFED, JSON.stringify(next));
    const start = brief.start;
    setBrief(null);
    if (kind === "skip" || kind === "play") start();
  }

  function launch(target: NextPlay, modeId: string, entry: BriefEntry) {
    if (!plan) return;
    if (modeId === "idle_base") {
      push({ name: "base" });
      return;
    }
    if (modeId === "boss_raid") {
      const allowed = bossAllowed(entry === "tile" ? "arcade" : entry === "next" ? "next" : "card", target.unitIndex, tiers, bossesNow);
      if (!allowed) {
        const block = blockingLevel(target.unitIndex, "boss", tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
        openSheet({ type: "gate", unitIndex: block.unitIndex, levelIndex: block.levelIndex, title: block.title });
        return;
      }
      beginRun("boss_raid", { kind: "boss", unitId: target.unitId, levelId: "" });
      return;
    }
    if (modeId === "quick_check") {
      armBrief(target.levelId, entry, () => push({ name: "quick", levelId: target.levelId }));
      return;
    }
    if (entry === "next" && target.kind === "review") {
      beginRun("drop_zone", { kind: "world", unitId: "", levelId: "" }, reviewRows.filter((row) => row.due <= todayISO()).map((row) => row.key));
      return;
    }
    if (entry === "next" && target.kind === "lap") {
      beginRun("drop_zone", { kind: "world", unitId: "", levelId: "" });
      return;
    }
    const scope: Scope = { kind: "level", unitId: target.unitId, levelId: target.levelId };
    armBrief(target.levelId, entry, () => beginRun(modeId, scope));
  }

  function openMore(id: string) {
    if (!readTaught().includes(id)) {
      setScreen({ name: "teach", gameId: id });
      return;
    }
    if (upcoming) launch(upcoming, id, "tile");
  }

  function quitDefend() {
    clearPathRun();
    forgetBootPathRun();
    if (readCoreClears() >= 1) setScreen({ name: "hub" });
    else setScreen({ name: "defend", mission: 0, nonce: Date.now() });
  }

  function nextDefend(summary: DefendSummary) {
    if (summary.mission <= 0 || summary.result === "done") {
      setScreen({ name: "defend", mission: 1, nonce: Date.now() });
      return;
    }
    if (summary.result === "loss") {
      setScreen({ name: "defend", mission: summary.mission, nonce: Date.now() });
      return;
    }
    setScreen({ name: "defend", mission: summary.mission + 1, nonce: Date.now() });
  }

  function settleDefend(summary: DefendSummary) {
    clearPathRun();
    forgetBootPathRun();
    writeBestScore(summary.score);
    if (summary.mission > 0 && summary.result === "win") {
      const next = readCoreClears() + 1;
      writeCoreClears(next);
      setCoreClears(next);
    }
    const first = summary.attempts[0]?.card;
    const planId = first?.packId || plan?.plan_id || "how-engines-work";
    const unitId = first?.unitId || plan?.units[0]?.unit_id || "u1";
    const levelId = first?.levelId || plan?.units[0]?.levels[0]?.level_id || "u1-l1";
    const xp = summary.result === "win" ? 12 : 4;
    const coins = summary.result === "win" ? 8 : 2;
    const runId = opId();
    const result = summary.result === "done" ? "done" : summary.result;
    void (async () => {
      for (const attempt of summary.attempts) {
        await pushOutbox(
          makeAttempt({
            plan_id: attempt.card.packId,
            plan_version: plan?.plan_version || 1,
            unit_id: attempt.card.unitId,
            level_id: attempt.card.levelId,
            check_id: attempt.card.checkId,
            version_id: attempt.card.id,
            qtype: attempt.card.version.type,
            mode: "path_defend",
            correct: attempt.correct,
            ms: Math.round(attempt.ms),
            confidence: 0,
            hint_used: false,
            perk: profileRef.current.lastMain,
            run_id: runId,
          }),
        );
        const prev = await getProgress(attempt.card.packId, attempt.card.levelId, attempt.card.checkId);
        const attempts = [...(prev?.attempts ?? []), { correct: attempt.correct, ts: new Date().toISOString(), version_id: attempt.card.id }];
        await saveProgress({
          plan_id: attempt.card.packId,
          unit_id: attempt.card.unitId,
          level_id: attempt.card.levelId,
          check_id: attempt.card.checkId,
          attempts,
        });
      }
      await pushOutbox(
        makeRun({
          run_id: runId,
          mode: "path_defend",
          plan_id: planId,
          unit_id: unitId,
          level_id: levelId,
          hero: profileRef.current.lastHero,
          main_perk: profileRef.current.lastMain,
          backup_perk: profileRef.current.lastBackup,
          result,
          score: summary.score,
          accuracy: summary.accuracy,
          best_combo: summary.correct,
          damage: summary.score,
          fastest_ms: Math.round(summary.attempts.reduce((best, item) => (item.correct ? Math.min(best, item.ms) : best), 99999)),
          duration_s: Math.round((summary.pace.qMs + summary.pace.gameMs) / 1000),
          waves: summary.waves,
          xp,
          coins,
        }),
      );
      await saveRun({
        run_id: runId,
        mode: "path_defend",
        plan_id: planId,
        unit_id: unitId,
        level_id: levelId,
        scope_kind: "level",
        scope_key: `${planId}|path|${summary.mission}`,
        hero: profileRef.current.lastHero,
        main_perk: profileRef.current.lastMain,
        backup_perk: profileRef.current.lastBackup,
        result,
        score: summary.score,
        accuracy: summary.accuracy,
        best_combo: summary.correct,
        damage: summary.score,
        fastest_ms: Math.round(summary.attempts[0]?.ms ?? 0),
        duration_s: Math.round((summary.pace.qMs + summary.pace.gameMs) / 1000),
        waves: summary.waves,
        xp,
        coins,
        timeline: [{ t: 0, score: summary.score }],
        missed: [],
        lives: summary.hearts,
        towers: 1,
        overdrives: 0,
        leaks: summary.leaks,
        score_per_wave: [],
        answered: summary.asked,
        correct: summary.correct,
        waves_cleared: summary.waves,
        ts: new Date().toISOString(),
        pace: summary.pace,
        medalRank: summary.medal,
      });
      const gained = grantRewards(profileRef.current, xp, coins, summary.result === "win", summary.asked, summary.correct, summary.result === "win");
      updateProfile(gained.profile);
    })();
  }

  if (!booted) {
    return (
      <div className="sq-splash">
        <img src="/icon-512.png" alt="" width={168} height={168} />
        <h1 className="sq-wordmark">Side Quest</h1>
      </div>
    );
  }

  const listing = arcadeListing(coreClears);
  const immersive = screen.name === "play" || screen.name === "quick" || screen.name === "defend";
  const showTabs = coreClears >= 1 && !immersive;
  const inMatch = screen.name === "play" || screen.name === "quick";
  const accent = plan ? accentOf(plan) : accentHex("ember");
  const picker = worldPicker(
    plans.map((world) => ({
      plan: world,
      stars: tierGrid(world, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(world, profile.bossesBeaten)).flat().reduce((n, t) => n + starsForTier(t), 0),
      lastPlayed: runs.find((r) => r.plan_id === world.plan_id)?.ts ?? world.created_at,
    })),
  );
  const rootTab = screen.name === "hub" || screen.name === "map" || screen.name === "profile";
  const showBack = !immersive && !rootTab;

  return (
    <div className={`sq-app ${inMatch ? "in-match" : ""} ${screen.name === "defend" ? "is-defend" : ""} ${showTabs ? "has-tabs" : ""} ${showBack ? "pushed" : ""}`} onPointerDown={() => unlockSound()} style={{ ["--accent" as string]: accent }}>
      <label id="sq-haptic-label" htmlFor="sq-haptic" className="sq-haptic-label" aria-hidden="true" />
      <input id="sq-haptic" type="checkbox" aria-hidden="true" tabIndex={-1} />
      {showBack ? (
        <button className="sq-back sq-press" onClick={back}>
          Back
        </button>
      ) : null}
      {inMatch ? (
        <button className="sq-back sq-press sq-back-match" onClick={() => openSheet({ type: "leave" })}>
          Quit
        </button>
      ) : null}
      {banner && screen.name !== "play" && screen.name !== "defend" ? (
        <div className="sq-banner">
          <p>{banner.kind === "updated" ? `Updated to v${banner.version}` : `New world unlocked: ${banner.title}`}</p>
          <button
            className="sq-gold sq-press"
            onClick={() => {
              const id = banner.planId;
              setBanner(null);
              chooseWorld(id);
              setTab("hub");
              setScreen({ name: "hub" });
            }}
          >
            Play
          </button>
        </div>
      ) : null}
      {screen.name === "hub" ? (
        <section className="sq-screen sq-scroll sq-hub" ref={scrollRef} data-qa="arcade">
          <h1>Arcade</h1>
          <button
            type="button"
            className="sq-gold sq-press sq-arcade-next"
            data-qa="play-next"
            onClick={() => setScreen({ name: "defend", mission: coreClears + 1, nonce: Date.now() })}
          >
            <strong>Play Next</strong>
            <span>{listing.play.title}</span>
            {coreClears >= 1 ? (
              <span data-qa="mission-ready">Mission {coreClears + 1} ready</span>
            ) : null}
            {readBestScore() > 0 ? (
              <span className="sq-num" data-qa="best-score">Best {readBestScore()}</span>
            ) : null}
            {coreClears >= 1 ? (
              <svg className="sq-arcade-still" viewBox="0 0 64 80" aria-hidden="true">
                <path d="M40 4c3 10-2 14 2 24s-2 16 2 26-2 14 2 22" fill="none" stroke="var(--sq-ink)" strokeWidth="8" strokeLinecap="round" />
                <path d="M40 4c3 10-2 14 2 24s-2 16 2 26-2 14 2 22" fill="none" stroke="var(--sq-sand)" strokeWidth="4" strokeLinecap="round" />
                <rect x="8" y="28" width="16" height="20" rx="3" fill="var(--sq-teal)" stroke="var(--sq-ink)" strokeWidth="2" />
                <rect x="36" y="58" width="6" height="16" rx="2" fill="var(--sq-sand)" stroke="var(--sq-ink)" strokeWidth="2" />
                <path d="M42 60h14l-6 8H42z" fill="var(--sq-yellow)" stroke="var(--sq-ink)" strokeWidth="2" />
              </svg>
            ) : null}
          </button>
          {listing.more.length ? (
            <div className="sq-more-games" data-qa="more-games">
              <h2>More games</h2>
              {listing.more.map((game) => (
                <button key={game.id} type="button" className="sq-mini sq-press" onClick={() => openMore(game.id)}>
                  {game.title}
                </button>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
      {plan && screen.name === "map" ? (
        <MapScreen
          plan={plan}
          tiers={tiers}
          bosses={profile.bossesBeaten}
          onLevel={(id) => openSheet({ type: "level", levelId: id, modeId: findLevel(plan, id)?.level.mode_hints?.[0] || "drop_zone" })}
          onBoss={(unitId) => {
            const unitIndex = plan.units.findIndex((unit) => unit.unit_id === unitId);
            if (bossAllowed("map", unitIndex, tiers, bossesNow)) {
              const target = upcoming ? { ...upcoming, unitId, unitIndex, kind: "boss" as const, modeId: "boss_raid", levelId: plan.units[unitIndex]?.levels[0]?.level_id ?? "" } : null;
              if (target) launch(target, "boss_raid", "tile");
              return;
            }
            const block = blockingLevel(unitIndex, "boss", tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
            openSheet({ type: "gate", unitIndex: block.unitIndex, levelIndex: block.levelIndex, title: block.title });
          }}
          onLocked={(unitIndex, levelIndex) => {
            const block = blockingLevel(unitIndex, levelIndex, tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
            openSheet({ type: "gate", unitIndex: block.unitIndex, levelIndex: block.levelIndex, title: block.title });
          }}
          due={new Set(Object.entries(profile.reviews ?? {}).filter(([key, slot]) => key.startsWith(`${plan.plan_id}|`) && slot.due <= todayISO()).map(([key]) => key.split("|")[1] ?? ""))}
          intro={(() => {
            const unit = plan.units.find((item) => !profile.seenBeats[`${plan.plan_id}|${item.unit_id}`]);
            return unit ? { unitId: unit.unit_id, text: unit.story_beat } : null;
          })()}
          onOpenWorlds={() => openSheet({ type: "world" })}
          pulseId={upcoming?.kind === "boss" ? `boss:${upcoming.unitId}` : (upcoming?.levelId ?? "")}
        />
      ) : null}
      {plan && screen.name === "level" ? (
        <LevelSheet
          plan={plan}
          levelId={screen.levelId}
          tiers={tiers}
          bosses={profile.bossesBeaten}
          progress={progress}
          onLearn={() => push({ name: "learn", levelId: screen.levelId, index: 0 })}
          onQuick={() => push({ name: "quick", levelId: screen.levelId })}
          onMode={(modeId) => {
            const found = findLevel(plan, screen.levelId);
            if (!found) return;
            const mode = modeById(modeId);
            const scope: Scope =
              modeId === "hold_the_line"
                ? { kind: "unit", unitId: found.unit.unit_id, levelId: "" }
                : { kind: "level", unitId: found.unit.unit_id, levelId: found.level.level_id };
            if (mode && !mode.scopes.includes(scope.kind) && !mode.scopes.includes("level")) return;
            push({ name: "loadout", modeId, scope });
          }}
        />
      ) : null}
      {plan && screen.name === "learn" ? (
        <Learn
          plan={plan}
          levelId={screen.levelId}
          index={screen.index}
          onIndex={(index) => setScreen({ name: "learn", levelId: screen.levelId, index })}
        />
      ) : null}
      {plan && screen.name === "scope" ? (
        <ScopePick
          plan={plan}
          modeId={screen.modeId}
          tiers={tiers}
          bosses={profile.bossesBeaten}
          onPick={(scope) => push({ name: "loadout", modeId: screen.modeId, scope })}
        />
      ) : null}
      {plan && screen.name === "boss" ? (
        <BossSheet
          plan={plan}
          unitId={screen.unitId}
          open={isBossOpen(plan.units.findIndex((u) => u.unit_id === screen.unitId), tiers, bossFlags(plan, profile.bossesBeaten))}
          onLine={() => {
            const unit = findUnit(plan, screen.unitId);
            if (!unit) return;
            push({ name: "loadout", modeId: "hold_the_line", scope: { kind: "unit", unitId: unit.unit_id, levelId: "" } });
          }}
          onRaid={() => {
            const unit = findUnit(plan, screen.unitId);
            if (!unit) return;
            push({ name: "loadout", modeId: "boss_raid", scope: { kind: "boss", unitId: unit.unit_id, levelId: "" } });
          }}
        />
      ) : null}
      {plan && screen.name === "loadout" ? (
        <Loadout
          profile={profile}
          modeId={screen.modeId}
          onChange={(hero, main, backup) => updateProfile({ ...profile, lastHero: hero, lastMain: main, lastBackup: backup })}
          onDrop={() => {
            if (profile.lastMain === profile.lastBackup) {
              toastMsg("Pick two different perks.");
              return;
            }
            push({ name: "play", modeId: screen.modeId, scope: screen.scope });
          }}
        />
      ) : null}
      {plan && screen.name === "play" && screen.modeId === "drop_zone" ? (
        <DropZone
          plan={plan}
          scope={screen.scope}
          hero={profile.lastHero}
          main={profile.lastMain}
          backup={profile.lastBackup}
          server={serverRef.current}
          onServer={touchServer}
          ghost={ghostLine(runs, scopeKey("drop_zone", plan.plan_id, screen.scope))}
          quitSignal={quitSignal}
          haptics={profile.haptics}
          reduce={profile.reduceMotion}
          onShowCard={(cardId, levelId) => {
            const card = findCard(plan, cardId);
            if (card) openSheet({ type: "card", card, levelId });
          }}
          onFinish={(draft) => void finishRun(draft, "drop_zone", screen.scope, screen.reviewKeys)}
          bonusHealth={combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).health}
          bonusSeconds={combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).seconds}
          bonusFifty={combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).fifty}
          forge={Math.min(5, profile.base?.forge ?? 0)}
          booster={combatMods(profile.gear, 0, 0).booster}
          clockSeconds={screen.reviewKeys?.length ? 120 : 180}
          levelFilter={screen.reviewKeys?.filter((key) => key.startsWith(`${plan.plan_id}|`)).map((key) => key.split("|")[1] ?? "").filter(Boolean)}
          gear={profile.gear}
          player={cloudUser() || "local"}
        />
      ) : null}
      {plan && screen.name === "play" && screen.modeId === "hold_the_line" ? (
        <HoldLine
          plan={plan}
          scope={screen.scope}
          hero={profile.lastHero}
          main={profile.lastMain}
          backup={profile.lastBackup}
          server={serverRef.current}
          onServer={touchServer}
          quitSignal={quitSignal}
          haptics={profile.haptics}
          reduce={profile.reduceMotion}
          onShowCard={(cardId) => {
            const card = findCard(plan, cardId);
            if (card) openSheet({ type: "card", card, levelId: "" });
          }}
          onFinish={(draft) => void finishRun(draft, "hold_the_line", screen.scope)}
          gear={profile.gear}
          player={cloudUser() || "local"}
        />
      ) : null}
      {plan && screen.name === "play" && screen.modeId === "boss_raid" ? (
        <BossRaid
          plan={plan}
          scope={screen.scope}
          hero={profile.lastHero}
          main={profile.lastMain}
          backup={profile.lastBackup}
          server={serverRef.current}
          onServer={touchServer}
          quitSignal={quitSignal}
          haptics={profile.haptics}
          reduce={profile.reduceMotion}
          bonusHealth={combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).health}
          bonusSeconds={combatMods(profile.gear, 0, 0).seconds}
          forge={Math.min(5, profile.base?.forge ?? 0)}
          booster={combatMods(profile.gear, 0, 0).booster}
          onShowCard={(cardId, levelId) => {
            const card = findCard(plan, cardId);
            if (card) openSheet({ type: "card", card, levelId });
          }}
          onFinish={(draft) => void finishRun(draft, "boss_raid", screen.scope)}
        />
      ) : null}
      {plan && screen.name === "play" && screen.modeId === "pickem" ? (
        <Pickem
          plan={plan}
          scope={screen.scope}
          coins={profile.coins}
          quitSignal={quitSignal}
          server={serverRef.current}
          onServer={touchServer}
          onFinish={(draft) => void finishRun(draft, "pickem", screen.scope)}
        />
      ) : null}
      {screen.name === "base" ? (
        <IdleBase
          plans={plans.filter((p) => p.kind !== "review")}
          tierSum={plans.filter((p) => p.kind !== "review").reduce((n, world) => n + tierSum([tierGrid(world, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(world, profile.bossesBeaten))]), 0)}
          base={profile.base}
          coins={profile.coins}
          boosted={profile.base.boostUntil > Date.now()}
          reduce={profile.reduceMotion}
          server={serverRef.current}
          onServer={touchServer}
          onChange={(next, delta) => {
            const coins = Math.max(0, profile.coins + delta);
            if (delta < 0 && profile.coins + delta < 0) return;
            updateProfile({ ...profile, base: next, coins });
          }}
        />
      ) : null}
      {plan && screen.name === "results" && upcoming ? (
        <Results
          plan={plan}
          run={screen.run}
          runs={runs}
          action={resultsAction(upcoming, screen.review === true)}
          chest={chest}
          beat={bossBeat}
          reduce={profile.reduceMotion}
          onNext={() => {
            setBossBeat(null);
            setChest(null);
            launch(upcoming, upcoming.kind === "boss" ? "boss_raid" : upcoming.modeId, "next");
          }}
          onAgain={() => {
            setChest(null);
            beginRun(screen.run.mode, scopeFromRun(screen.run), screen.review ? reviewRows.filter((row) => row.due <= todayISO()).map((row) => row.key) : undefined);
          }}
          onMap={() => goTab("map")}
          onEquip={() => {
            if (chest?.piece) {
              updateProfile({ ...profile, gear: chest.piece });
              setChest({ ...chest, held: false });
            }
          }}
        />
      ) : null}
      {plan && screen.name === "quick" ? (
        <QuickCheck
          plan={plan}
          levelId={screen.levelId}
          server={serverRef.current}
          onServer={touchServer}
          haptics={profile.haptics}
          perk={profile.lastMain}
          onDone={(correct, total) => {
            const found = findLevel(plan, screen.levelId);
            void finishRun(
              {
                result: "done",
                score: correct,
                accuracy: total ? correct / total : 0,
                best_combo: 0,
                damage: 0,
                fastest_ms: 0,
                duration_s: 0,
                waves: 0,
                timeline: [],
                missed: [],
                lives: 0,
                towers: 0,
                overdrives: 0,
                leaks: 0,
                score_per_wave: [],
                answered: total,
                correct,
                waves_cleared: 0,
                xp: correct * 10,
                coins: 0,
                attempts: [],
              },
              "quick_check",
              { kind: "level", unitId: found?.unit.unit_id ?? "", levelId: screen.levelId },
            );
          }}
          onProgress={async (row, tierChanged) => {
            await saveProgress(row);
            setProgress((list) => {
              const rest = list.filter((p) => !(p.level_id === row.level_id && p.check_id === row.check_id));
              return [...rest, row];
            });
            if (tierChanged) setWaiting(await countOutbox());
          }}
          onExplain={async (event) => {
            await saveExplain(event);
            await pushOutbox(event);
            setExplains((list) => [event, ...list]);
            setWaiting(await countOutbox());
          }}
          bosses={profile.bossesBeaten}
          progress={progress}
        />
      ) : null}
      {screen.name === "profile" ? (
        <ProfileScreen plan={plan} profile={profile} runs={runs} explains={explains} waiting={waiting} tiers={tiers} onGear={() => openSheet({ type: "loadout" })} onBase={() => push({ name: "base" })} onTools={() => push({ name: "settings" })} onCloud={() => push({ name: "cloud" })} />
      ) : null}
      {screen.name === "cloud" ? (
        <CloudPanel
          lastSync={lastSync}
          syncMsg={syncMsg}
          onSync={() => syncRef.current()}
          onRefresh={async () => {
            setProfile(loadProfile());
            setRuns(await allRuns());
            setProgress(await everyProgress());
            setExplains(await allExplains());
            setWaiting(await countOutbox());
            setCloudOn(!!cloudSession());
          }}
        />
      ) : null}
      {screen.name === "settings" ? (
        <Settings
          profile={profile}
          records={records}
          offline={offline}
          cloudOn={cloudOn}
          lastSync={lastSync}
          syncMsg={syncMsg}
          offlineDot={offlineDot}
          rejected={rejected}
          notes={planNotes}
          walkMul={walkMul}
          onWalk={(mul) => setWalkMul(writeWalkMul(mul))}
          onChange={updateProfile}
          onReset={async () => {
            await clearGameData();
            clearLocalKeys();
            window.location.reload();
          }}
          onConnect={async (url, pin) => {
            const res = await connectCloud(url, pin);
            setCloudOn(res.ok);
            setSyncMsg(res.ok ? "" : res.message);
            if (res.ok) syncRef.current();
            return res;
          }}
          onSignOut={async () => {
            await signOutCloud();
            setCloudOn(false);
            setSyncMsg("");
          }}
          onSync={() => syncRef.current()}
          onCloud={() => push({ name: "cloud" })}
          onRefresh={async () => {
            setProfile(loadProfile());
            setRuns(await allRuns());
            setProgress(await everyProgress());
            setExplains(await allExplains());
            setWaiting(await countOutbox());
            setCloudOn(!!cloudSession());
          }}
          onImport={async (file) => {
            const name = file.name;
            if (file.size > 400 * 1024) {
              toastMsg("That file is over 400 KB.");
              return;
            }
            let parsed: unknown;
            try {
              parsed = JSON.parse(await file.text());
            } catch {
              toastMsg("This plan cannot be played.");
              return;
            }
            const id = parsed && typeof parsed === "object" && "plan_id" in parsed ? String((parsed as { plan_id: string }).plan_id) : "";
            const existing = records.find((r) => r.plan_id === id);
            const decision = decidePlanUpdate(name, file.size, parsed, existing ? { plan_version: existing.plan_version, plan: existing.plan } : null);
            if (!decision.ok) {
              toastMsg(decision.errors.length ? `${decision.message} ${decision.errors.slice(0, 3).join(" ")}` : decision.message);
              return;
            }
            if (decision.action === "noop") {
              toastMsg(decision.message);
              return;
            }
            await putPlan({
              plan_id: decision.plan.plan_id,
              plan_version: decision.plan.plan_version,
              plan: decision.plan,
              valid: true,
              errors: [],
            });
            setRecords(await listPlanRecords());
            const existed = !!existing;
            setBanner({
              kind: existed ? "updated" : "new",
              title: decision.plan.title,
              version: decision.plan.plan_version,
              planId: decision.plan.plan_id,
            });
          }}
        />
      ) : null}
      {screen.name === "defend" ? (
        <PathDefend
          key={screen.nonce}
          mission={screen.mission}
          plans={defendPlans}
          haptics={profile.haptics}
          reduce={profile.reduceMotion}
          walkMul={walkMul}
          onWalk={(mul) => setWalkMul(writeWalkMul(mul))}
          onSettled={settleDefend}
          onNext={nextDefend}
          onAgain={() => {
            if (screen.name === "defend") setScreen({ name: "defend", mission: Math.max(1, screen.mission), nonce: Date.now() });
          }}
          onQuit={() => openSheet({ type: "leave" })}
          paused={sheet?.type === "leave"}
          onMap={() => {
            if (readCoreClears() < 1) return;
            setTab("map");
            setScreen({ name: "map" });
          }}
        />
      ) : null}
      {screen.name === "teach" ? (
        <section className="sq-screen" data-qa="teach">
          <h1>{gameById(screen.gameId)?.title ?? "Game"}</h1>
          <p>{gameById(screen.gameId)?.teach}</p>
          <button
            type="button"
            className="sq-gold sq-press"
            onClick={() => {
              markTaught(screen.name === "teach" ? screen.gameId : "");
              const id = screen.name === "teach" ? screen.gameId : "";
              if (upcoming && id) launch(upcoming, id, "tile");
            }}
          >
            Play
          </button>
        </section>
      ) : null}
      {showTabs ? (
        <nav className="sq-tabs">
          {TABS.map((id) => (
            <button key={id} className={tab === id ? "on" : ""} onClick={() => goTab(id)}>
              <Icon name={id === "hub" ? "compass" : id === "map" ? "map" : "crown"} size={22} />
              <span>{id === "hub" ? "Arcade" : id === "map" ? "Map" : "Me"}</span>
            </button>
          ))}
        </nav>
      ) : null}
      {toast ? <div className="sq-toast">{toast}</div> : null}
      {sheet && openCount(sheetQ) === 1 ? <SheetHost sheet={sheet} /> : null}
      {brief && plan ? (
        <BriefingOverlay
          plan={plan}
          level={findLevel(plan, brief.levelId)?.level ?? plan.units[0]!.levels[0]!}
          index={brief.index}
          onIndex={(index) => setBrief({ ...brief, index })}
          onSkip={() => closeBrief("skip")}
          onPlay={() => closeBrief("play")}
        />
      ) : null}
    </div>
  );

  function SheetHost({ sheet: item }: { sheet: Sheet }) {
    if (!plan) return null;
    if (item.type === "world") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <section className="sq-sheet sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={shutSheet}>X</button>
            <h2>Worlds</h2>
            {picker.filter((world) => plans.find((p) => p.plan_id === world.plan_id)?.kind !== "review").map((world) => {
              const full = plans.find((p) => p.plan_id === world.plan_id);
              const grid = full ? tierGrid(full, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(full, profile.bossesBeaten)) : [];
              const cleared = grid.flat().filter((tier) => tier >= 2).length;
              const total = grid.flat().length;
              return (
                <button key={world.plan_id} className="sq-world sq-press" onClick={() => chooseWorld(world.plan_id)}>
                  <Icon name={world.emblem} size={42} />
                  <span className="sq-plate">
                    <strong>{world.title}</strong>
                    <span>{world.tagline}</span>
                    <span className="sq-num">{cleared} / {total} cleared</span>
                    <StarsRow stars={Math.min(3, world.stars)} />
                    {full ? <span>{full.story.intro}</span> : null}
                    {world.reviews.map((review) => (
                      <span key={review.plan_id}>{review.title}</span>
                    ))}
                  </span>
                </button>
              );
            })}
            <button className="sq-mini sq-press" onClick={shutSheet}>Close</button>
          </section>
        </div>
      );
    }
    if (item.type === "level") {
      const found = findLevel(plan, item.levelId);
      if (!found) return null;
      const ui = plan.units.findIndex((unit) => unit.unit_id === found.unit.unit_id);
      const li = found.unit.levels.findIndex((level) => level.level_id === item.levelId);
      const target: NextPlay = {
        ...(upcoming as NextPlay),
        kind: "level",
        unitId: found.unit.unit_id,
        unitIndex: ui,
        levelId: item.levelId,
        levelIndex: li,
        title: found.level.title,
        modeId: item.modeId,
        modeLabel: modeById(item.modeId)?.name ?? "Drop Zone",
      };
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <LevelCard
            level={found.level}
            stars={starsForTier(tiers[ui]?.[li] ?? 0)}
            strengths={found.level.checks.map((check) => ({ concept: check.concept, strength: checkStrength(progress.find((row) => row.level_id === item.levelId && row.check_id === check.check_id)?.attempts ?? []) }))}
            modeId={item.modeId}
            modes={MODES.filter((mode) => mode.status === "ready" && mode.scopes.includes("level") && mode.id !== "boss_raid").map((mode) => ({ id: mode.id, name: mode.name }))}
            onMode={(id) => setSheetQ({ current: { ...item, modeId: id }, rest: sheetQ.rest })}
            onPlay={() => {
              shutSheet();
              launch(target, item.modeId === "boss_raid" ? "boss_raid" : item.modeId, "card");
            }}
            onBrief={() => {
              shutSheet();
              const scope: Scope = { kind: "level", unitId: found.unit.unit_id, levelId: item.levelId };
              const modeId = item.modeId === "boss_raid" || item.modeId === "idle_base" ? "drop_zone" : item.modeId;
              setBrief({ levelId: item.levelId, index: 0, start: () => beginRun(modeId, scope) });
            }}
            onGear={() => setSheetQ({ current: { type: "loadout" }, rest: sheetQ.rest })}
            gear={profile.gear ? gearName(profile.gear) : "Gear"}
            onClose={shutSheet}
          />
        </div>
      );
    }
    if (item.type === "gate") {
      const unit = plan.units[item.unitIndex];
      const level = unit?.levels[item.levelIndex];
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <BossGate
            title={item.title}
            onClose={shutSheet}
            onPlay={() => {
              shutSheet();
              if (!level || !unit) return;
              launch(
                {
                  kind: "level",
                  planId: plan.plan_id,
                  unitId: unit.unit_id,
                  unitIndex: item.unitIndex,
                  levelId: level.level_id,
                  levelIndex: item.levelIndex,
                  title: level.title,
                  modeId: level.mode_hints?.[0] || "drop_zone",
                  modeLabel: "Drop Zone",
                  progressText: "",
                  progress: 0,
                  stars: 0,
                  due: false,
                  bossName: unit.boss.name,
                  regionName: unit.region_name,
                },
                level.mode_hints?.[0] || "drop_zone",
                "card",
              );
            }}
          />
        </div>
      );
    }
    if (item.type === "loadout") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <LoadoutSheet
            hero={profile.lastHero}
            main={profile.lastMain}
            backup={profile.lastBackup}
            level={profile.level}
            gear={profile.gear}
            onChange={saveLoadout}
            onClose={shutSheet}
          />
        </div>
      );
    }
    if (item.type === "leave") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <article className="sq-card sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={shutSheet}>X</button>
            <h2>Leave this run?</h2>
            <p>Answered checks stay. This run gives no rewards.</p>
            <button className="sq-gold sq-press" onClick={shutSheet}>Stay</button>
            <button
              className="sq-mini sq-press"
              onClick={() => {
                shutSheet();
                if (screen.name === "defend") {
                  quitDefend();
                  return;
                }
                if (screen.name === "quick" && plan) {
                const found = findLevel(plan, screen.levelId);
                void finishRun(
                  {
                    result: "quit",
                    score: 0,
                    accuracy: 0,
                    best_combo: 0,
                    damage: 0,
                    fastest_ms: 0,
                    duration_s: 0,
                    waves: 0,
                    timeline: [],
                    missed: [],
                    lives: 0,
                    towers: 0,
                    overdrives: 0,
                    leaks: 0,
                    score_per_wave: [],
                    answered: 0,
                    correct: 0,
                    waves_cleared: 0,
                    xp: 0,
                    coins: 0,
                    attempts: [],
                  },
                  "quick_check",
                  { kind: "level", unitId: found?.unit.unit_id ?? "", levelId: screen.levelId },
                );
                return;
              }
              setQuitSignal((n) => n + 1);
              }}
            >
              Leave
            </button>
          </article>
        </div>
      );
    }
    if (item.type === "conflict") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <article className="sq-card sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={shutSheet}>X</button>
            <h2>Another device saved progress on {item.date ? new Date(item.date).toLocaleString() : "another day"}.</h2>
            <button className="sq-gold sq-press" onClick={() => { void forcePhoneSave(profile, runs.map((r) => ({ mode: r.mode, score: r.score, result: r.result, ts: r.ts, plan_id: r.plan_id })), progress.map((row) => ({ plan_id: row.plan_id, level_id: row.level_id, check_id: row.check_id, attempts: row.attempts })), {}).then(() => shutSheet()); }}>Keep this phone</button>
            <button className="sq-mini sq-press" onClick={() => { void applyCloudCopy(item.data).then((ok) => { if (ok) window.location.reload(); }); }}>Use cloud copy</button>
          </article>
        </div>
      );
    }
    if (item.type === "restore") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <article className="sq-card sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={shutSheet}>X</button>
            <h2>Restore</h2>
            <p>A cloud save from {item.date ? new Date(item.date).toLocaleString() : "another device"} is waiting.</p>
            <button className="sq-gold sq-press" onClick={() => { void applyCloudCopy(item.data).then((ok) => { if (ok) window.location.reload(); }); }}>Restore</button>
            <button className="sq-mini sq-press" onClick={shutSheet}>Start fresh</button>
          </article>
        </div>
      );
    }
    if (item.type === "levelup") {
      return (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) shutSheet(); }}>
          <article className="sq-card sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={shutSheet}>X</button>
            <h2>Level {item.level}</h2>
            <p>{item.unlocks.length ? `Unlocked ${item.unlocks.join(", ")}` : "The trail gets steeper."}</p>
            <button className="sq-gold sq-press" onClick={shutSheet}>Nice</button>
          </article>
        </div>
      );
    }
    return (
      <div className="sq-modal">
        <article className="sq-card">
          <h2>{item.card.title}</h2>
          <CardVisual visual={item.card.visual} accent="var(--sq-cyan)" />
          <p>{item.card.body}</p>
          <button className="sq-gold sq-press" onClick={shutSheet}>Close</button>
        </article>
      </div>
    );
  }
}

function Hub({
  plan,
  profile,
  tiers,
  cards,
  worlds,
  onContinue,
  onOpenMap,
  onMode,
  onWorld,
  onCard,
  onRefresh,
}: {
  plan: Plan;
  profile: Profile;
  tiers: number[][];
  cards: { kind: string; title: string; detail: string; planId: string; levelId: string }[];
  worlds: { plan_id: string; title: string; tagline: string; emblem: string; stars: number; reviews: { plan_id: string; title: string }[] }[];
  onContinue: () => void;
  onOpenMap: () => void;
  onMode: (id: string) => void;
  onWorld: (id: string) => void;
  onCard: (card: { kind: string; planId: string; levelId: string }) => void;
  onRefresh: () => void;
}) {
  const need = xpToNext(profile.level);
  const stars = tiers.flat().reduce((n, t) => n + starsForTier(t), 0);
  const pull = useRef(0);
  return (
    <section
      className="sq-screen sq-hub"
      onPointerDown={(e) => {
        pull.current = e.clientY;
      }}
      onPointerUp={(e) => {
        if (e.clientY - pull.current > 72) onRefresh();
      }}
    >
      <header className="sq-player">
        <div>
          <div className="sq-kicker">Callsign</div>
          <h1>{profile.callsign}</h1>
          <div className="sq-num">Level {profile.level}</div>
          <div className="sq-xp">
            <span style={{ width: `${Math.min(100, (profile.xp / need) * 100)}%` }} />
          </div>
          <div className="sq-hud-row">
            <span className="sq-num">{profile.xp}/{need} xp</span>
            <span className="sq-num">{profile.coins} coins</span>
            <span className="sq-streak">{profile.streak > 0 ? <Icon name="flame" size={18} /> : null}{profile.streak}</span>
          </div>
        </div>
        <div className={profile.reduceMotion ? "sq-hero" : "sq-hero sq-bob"}>
          <HeroArt id={profile.lastHero} />
          {profile.gear ? <div className="sq-kicker">{gearName(profile.gear)}</div> : null}
        </div>
      </header>
      <div className="sq-perks-inline">
        <Icon name="bolt" size={18} /> {labelPerk(profile.lastMain)}
        <Icon name="shield" size={18} /> {labelPerk(profile.lastBackup)}
      </div>
      {cards.map((card) => (
        <button key={`${card.kind}-${card.levelId}`} className="sq-mini sq-press sq-wide" onClick={() => onCard(card)}>
          <strong>{card.title}</strong>
          <span>{card.detail}</span>
        </button>
      ))}
      <button className="sq-gold sq-press sq-wide" onClick={onContinue}>
        Continue
      </button>
      <h2>Worlds</h2>
      <div className="sq-worlds">
        {(worlds.length ? worlds : [{ plan_id: plan.plan_id, title: plan.title, tagline: plan.tagline, emblem: plan.theme.emblem, stars, reviews: [] }]).map((world) => (
          <button key={world.plan_id} className="sq-world sq-press" onClick={() => (world.plan_id === plan.plan_id ? onOpenMap() : onWorld(world.plan_id))}>
            <Icon name={world.emblem} size={42} />
            <div>
              <strong>{world.title}</strong>
              <div>{world.tagline}</div>
              <div className="sq-num">{world.stars} stars</div>
              {world.reviews.map((review) => (
                <div key={review.plan_id}>{review.title}</div>
              ))}
            </div>
          </button>
        ))}
      </div>
      <h2>Modes</h2>
      <div className="sq-mode-grid">
        {MODES.map((mode) => (
          <button key={mode.id} className={`sq-mode sq-press ${mode.status}`} onClick={() => onMode(mode.id)}>
            <Icon name={mode.emblem} size={36} />
            <strong>{mode.name}</strong>
            <span>{mode.status === "ready" ? mode.tagline : mode.lockNote}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function MapScreen({
  plan,
  tiers,
  bosses,
  due,
  intro,
  onLevel,
  onBoss,
  onLocked,
  onOpenWorlds,
  pulseId,
}: {
  plan: Plan;
  tiers: number[][];
  bosses: Record<string, boolean>;
  due: Set<string>;
  intro: { unitId: string; text: string } | null;
  onLevel: (id: string) => void;
  onBoss: (unitId: string) => void;
  onLocked: (unitIndex: number, levelIndex: number) => void;
  onOpenWorlds: () => void;
  pulseId: string;
}) {
  const flags = bossFlags(plan, bosses);
  const accent = accentOf(plan);
  return (
    <section className="sq-screen sq-map">
      <div className="sq-biome">
        <Biome name={plan.theme.biome} accent={accent} />
      </div>
      <header>
        <WorldChip title={plan.title} emblem={plan.theme.emblem} onOpen={onOpenWorlds} />
      </header>
      {plan.units.map((unit, ui) => {
        const open = isUnitOpen(ui, flags);
        return (
          <section key={unit.unit_id} className={open ? "sq-region" : "sq-region locked"}>
            <h2>{unit.region_name}</h2>
            {intro?.unitId === unit.unit_id ? <p className="sq-banner">{intro.text}</p> : open ? null : <p className="sq-plate">Locked until the previous boss falls.</p>}
            <div className="sq-trail">
              {unit.levels.map((level, li) => {
                const levelOpen = isLevelOpen(ui, li, tiers, flags);
                const tier = tiers[ui]?.[li] ?? 0;
                return (
                  <div key={level.level_id} className={`sq-node-wrap ${li % 2 ? "right" : "left"}`} id={`sq-node-${level.level_id}`}>
                    <button className={`sq-node ${due.has(level.level_id) ? "sq-due" : ""} ${pulseId === level.level_id ? "sq-pulse" : ""}`} onClick={() => (levelOpen ? onLevel(level.level_id) : onLocked(ui, li))}>
                      <span className="sq-node-disc" style={{ background: levelOpen ? accent : "var(--sq-muted)" }}>
                        {li + 1}
                      </span>
                    </button>
                    <span className="sq-plate">
                      <strong>{level.title}</strong>
                      <Stars tier={tier} />
                    </span>
                  </div>
                );
              })}
              <button id={`sq-boss-${unit.unit_id}`} className={`sq-boss-node ${pulseId === `boss:${unit.unit_id}` ? "sq-pulse" : ""}`} onClick={() => onBoss(unit.unit_id)}>
                <span className="sq-boss-face">
                  <Glyph name="crown" />
                </span>
                <span className="sq-plate">
                  <strong>{unit.boss.name}</strong>
                  <span>{unit.boss.title}</span>
                </span>
                {bosses[`${plan.plan_id}|${unit.boss.boss_id}`] ? <Stars tier={5} /> : null}
              </button>
            </div>
          </section>
        );
      })}
    </section>
  );
}

function LevelSheet({
  plan,
  levelId,
  tiers,
  bosses,
  progress,
  onLearn,
  onQuick,
  onMode,
}: {
  plan: Plan;
  levelId: string;
  tiers: number[][];
  bosses: Record<string, boolean>;
  progress: CheckProgress[];
  onLearn: () => void;
  onQuick: () => void;
  onMode: (id: string) => void;
}) {
  const found = findLevel(plan, levelId);
  if (!found) return null;
  const ui = plan.units.findIndex((u) => u.unit_id === found.unit.unit_id);
  const li = found.unit.levels.findIndex((l) => l.level_id === levelId);
  const tier = tiers[ui]?.[li] ?? 0;
  const modes = MODES.filter((m) => m.status === "ready" && m.scopes.includes("level"));
  return (
    <section className="sq-screen">
      <div className="sq-kicker">{found.unit.region_name}</div>
      <h1>{found.level.title}</h1>
      <p>{found.level.objective}</p>
      <div className="sq-tier">
        {TIER_NAME[tier]} <Stars tier={tier} />
      </div>
      <ul className="sq-checks">
        {found.level.checks.map((check) => {
          const row = progress.find((p) => p.level_id === levelId && p.check_id === check.check_id);
          const strength = checkStrength(row?.attempts ?? []);
          return (
            <li key={check.check_id}>
              <span>{check.concept}</span>
              <span className="sq-num">{strength}/3</span>
            </li>
          );
        })}
      </ul>
      <button className="sq-gold sq-press sq-wide" onClick={onLearn}>
        Learn
      </button>
      <button className="sq-mini sq-press sq-wide" onClick={onQuick}>
        Quick Check
      </button>
      {modes.map((mode) => (
        <button key={mode.id} className="sq-mode sq-press sq-wide" onClick={() => onMode(mode.id)}>
          <Icon name={mode.emblem} size={28} />
          <strong>{mode.name}</strong>
          <span>{mode.tagline}</span>
        </button>
      ))}
      <span className="sq-sr">{bosses[plan.plan_id] ? "" : ""}</span>
    </section>
  );
}

function Learn({ plan, levelId, index, onIndex }: { plan: Plan; levelId: string; index: number; onIndex: (n: number) => void }) {
  const found = findLevel(plan, levelId);
  const [openSource, setOpenSource] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!found) return null;
  const cards = found.level.cards;
  const card = cards[Math.min(index, cards.length - 1)]!;
  const source = plan.sources.find((s) => s.source_id === card.source_ids[0]);
  const start = useRef(0);
  return (
    <section
      className="sq-screen sq-learn"
      onPointerDown={(e) => {
        start.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const dx = e.clientX - start.current;
        if (dx < -40 && index < cards.length - 1) onIndex(index + 1);
        if (dx > 40 && index > 0) onIndex(index - 1);
      }}
    >
      <div className="sq-kicker">
        Card {index + 1} / {cards.length}
      </div>
      <h1>{card.title}</h1>
      <CardVisual visual={card.visual} accent={accentOf(plan)} />
      <p>{card.body}</p>
      {source ? (
        <button className="sq-source sq-press" onClick={() => setOpenSource((v) => !v)}>
          {source.publisher} · {source.title}
        </button>
      ) : null}
      {openSource && source ? (
        <div className="sq-url">
          <p>{source.url}</p>
          <button
            className="sq-mini sq-press"
            onClick={() => {
              void navigator.clipboard?.writeText(source.url).then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      ) : null}
      <div className="sq-qtools">
        <button className="sq-mini sq-press" disabled={index === 0} onClick={() => onIndex(index - 1)}>
          Prev
        </button>
        <button className="sq-mini sq-press" disabled={index >= cards.length - 1} onClick={() => onIndex(index + 1)}>
          Next
        </button>
      </div>
    </section>
  );
}

function ScopePick({
  plan,
  modeId,
  tiers,
  bosses,
  onPick,
}: {
  plan: Plan;
  modeId: string;
  tiers: number[][];
  bosses: Record<string, boolean>;
  onPick: (scope: Scope) => void;
}) {
  const mode = modeById(modeId);
  const flags = bossFlags(plan, bosses);
  if (!mode) return null;
  return (
    <section className="sq-screen">
      <h1>{mode.name}</h1>
      <p>{mode.tagline}</p>
      {mode.scopes.includes("world") ? (
        <button className="sq-gold sq-press sq-wide" onClick={() => onPick({ kind: "world", unitId: "", levelId: "" })}>
          Whole world
        </button>
      ) : null}
      {plan.units.map((unit, ui) =>
        isUnitOpen(ui, flags) && mode.scopes.includes("unit") ? (
          <button key={unit.unit_id} className="sq-mini sq-press sq-wide" onClick={() => onPick({ kind: "unit", unitId: unit.unit_id, levelId: "" })}>
            {unit.region_name}
          </button>
        ) : null,
      )}
      {mode.scopes.includes("boss")
        ? plan.units.map((unit, ui) =>
            isBossOpen(ui, tiers, flags) ? (
              <button key={unit.boss.boss_id} className="sq-mini sq-press sq-wide" onClick={() => onPick({ kind: "boss", unitId: unit.unit_id, levelId: "" })}>
                {unit.boss.name}
              </button>
            ) : null,
          )
        : null}
      {mode.scopes.includes("level")
        ? plan.units.flatMap((unit, ui) =>
            unit.levels.map((level, li) =>
              isLevelOpen(ui, li, tiers, flags) ? (
                <button key={level.level_id} className="sq-mini sq-press sq-wide" onClick={() => onPick({ kind: "level", unitId: unit.unit_id, levelId: level.level_id })}>
                  {level.title}
                </button>
              ) : null,
            ),
          )
        : null}
    </section>
  );
}

function BossSheet({ plan, unitId, open, onLine, onRaid }: { plan: Plan; unitId: string; open: boolean; onLine: () => void; onRaid: () => void }) {
  const unit = findUnit(plan, unitId);
  if (!unit) return null;
  return (
    <section className="sq-screen">
      <div className="sq-boss-face big">
        <Glyph name="crown" />
      </div>
      <h1>{unit.boss.name}</h1>
      <p>{unit.boss.title}</p>
      <p>{open ? unit.boss.intro_line : "The boss is still locked."}</p>
      <button className="sq-gold sq-press sq-wide" disabled={!open} onClick={onLine}>
        Hold the Line
      </button>
      <button className="sq-gold sq-press sq-wide" disabled={!open} onClick={onRaid}>
        Boss Raid
      </button>
    </section>
  );
}

function Loadout({
  profile,
  modeId,
  onChange,
  onDrop,
}: {
  profile: Profile;
  modeId: string;
  onChange: (hero: HeroId, main: PerkId, backup: PerkId) => void;
  onDrop: () => void;
}) {
  const mode = modeById(modeId);
  return (
    <section className="sq-screen">
      <h1>{mode?.name ?? "Loadout"}</h1>
      <div className="sq-hero-row">
        {HEROES.map((hero) => {
          const unlocked = heroUnlocked(hero.id, profile.level);
          return (
            <button
              key={hero.id}
              className={`sq-hero-pick sq-press ${profile.lastHero === hero.id ? "is-picked" : ""}`}
              disabled={!unlocked}
              onClick={() => onChange(hero.id, profile.lastMain, profile.lastBackup)}
            >
              <div className={profile.reduceMotion ? "sq-hero" : "sq-hero sq-bob"}>
                <HeroArt id={hero.id} />
              </div>
              <strong className="sq-hero-name">{hero.name}</strong>
              <span className="sq-hero-ult">{ultName(hero.id)}</span>
              <span className="sq-hero-blurb">{unlocked ? hero.blurb : `Locked until level ${hero.unlockLevel}`}</span>
            </button>
          );
        })}
      </div>
      <h2>Main</h2>
      <div className="sq-perk-grid">
        {PERKS.map((perk) => (
          <button key={perk.id} className={`sq-mini sq-press ${profile.lastMain === perk.id ? "is-picked" : ""}`} onClick={() => onChange(profile.lastHero, perk.id, profile.lastBackup === perk.id ? profile.lastMain : profile.lastBackup)}>
            {perk.name}
          </button>
        ))}
      </div>
      <h2>Backup</h2>
      <div className="sq-perk-grid">
        {PERKS.map((perk) => (
          <button
            key={perk.id}
            className={`sq-mini sq-press ${profile.lastBackup === perk.id ? "is-picked" : ""}`}
            disabled={perk.id === profile.lastMain}
            onClick={() => onChange(profile.lastHero, profile.lastMain, perk.id)}
          >
            {perk.name}
          </button>
        ))}
      </div>
      <p className="sq-kicker">Backup works at half strength.</p>
      <h2>Gear</h2>
      <div className="sq-panel">
        <div>{profile.gear ? gearName(profile.gear) : "Empty slot"}</div>
        {profile.gear ? <p>{gearEffectLine(profile.gear)}</p> : null}
      </div>
      <button className="sq-gold sq-press sq-wide" onClick={onDrop}>
        Drop in
      </button>
    </section>
  );
}

function Results({
  plan,
  run,
  action,
  chest,
  beat,
  reduce,
  onNext,
  onAgain,
  onMap,
  onEquip,
}: {
  plan: Plan;
  run: RunRecord;
  runs: RunRecord[];
  action: { label: string; preview: string };
  chest: { label: string; duplicate: boolean; coins: number; piece: GearPiece | null; held: boolean } | null;
  beat: { line: string; region: string } | null;
  reduce: boolean;
  onNext: () => void;
  onAgain: () => void;
  onMap: () => void;
  onEquip: () => void;
}) {
  const [showBeat, setShowBeat] = useState(!!beat?.line);
  useEffect(() => {
    if (!beat?.line) return;
    const timer = window.setTimeout(() => setShowBeat(false), reduce ? 200 : 1500);
    return () => window.clearTimeout(timer);
  }, [beat, reduce]);
  const banner = run.result === "win" ? "Clear" : run.result === "loss" ? "Down" : run.result === "quit" ? "Left early" : "Done";
  const focus = run.mode === "drop_zone" || run.mode === "hold_the_line";
  if (showBeat && beat?.line) {
    return (
      <section className={`sq-screen sq-beat ${reduce ? "still" : ""}`}>
        <p className="sq-plate">{beat.line}</p>
        {beat.region ? <h2 className="sq-display">REGION UNLOCKED: {beat.region}</h2> : null}
      </section>
    );
  }
  if (focus) {
    return (
      <section className="sq-screen sq-results">
        <div className="sq-results-top">
          <ResultsExtra run={run} reduce={reduce} />
        </div>
        <div className="sq-results-more">
          <div className={`sq-banner ${run.result}`}>{banner}</div>
          <div className="sq-statgrid">
            <div className="sq-plate"><span>Score</span><span className="sq-num">{run.score}</span></div>
            <div className="sq-plate"><span>Accuracy</span><span className="sq-num">{Math.round(run.accuracy * 100)}%</span></div>
            <div className="sq-plate"><span>XP</span><span className="sq-num">{run.xp}</span></div>
            <div className="sq-plate"><span>Coins</span><span className="sq-num">{run.coins}</span></div>
          </div>
          {chest ? (
            <article className={`sq-card sq-chest ${reduce ? "" : "sq-shake"}`}>
              <h2>{chest.duplicate ? "Duplicate" : "Chest"}</h2>
              <p>{chest.label}</p>
              {chest.duplicate ? <p className="sq-num">+{chest.coins} coins</p> : chest.held ? <button className="sq-mini sq-press" onClick={onEquip}>Equip</button> : <p>Equipped</p>}
            </article>
          ) : null}
          {run.missed.length ? (
            <details className="sq-miss">
              <summary>Missed</summary>
              {run.missed.map((miss, i) => (
                <p key={`${miss.version_id}-${i}`}>{miss.why}</p>
              ))}
            </details>
          ) : null}
          <p className="sq-next">{action.preview}</p>
          <button className="sq-mini sq-press" onClick={onMap}>Map</button>
          <span className="sq-sr">{plan.title}</span>
        </div>
        <div className="sq-results-dock">
          <button className="sq-gold sq-press sq-dock" data-qa="results-next" onClick={onNext}>{action.label}</button>
          <button className="sq-replay sq-press" data-qa="results-replay" onClick={onAgain}>{replayLabel(run.medalRank ?? 0)}</button>
        </div>
      </section>
    );
  }
  return (
    <section className="sq-screen">
      <div className={`sq-banner ${run.result}`}>{run.mode === "boss_raid" && run.result === "win" ? "Boss down" : banner}</div>
      <div className="sq-statgrid">
        <div className="sq-plate"><span>Score</span><span className="sq-num">{run.score}</span></div>
        <div className="sq-plate"><span>Accuracy</span><span className="sq-num">{Math.round(run.accuracy * 100)}%</span></div>
        <div className="sq-plate"><span>XP</span><span className="sq-num">{run.xp}</span></div>
        <div className="sq-plate"><span>Coins</span><span className="sq-num">{run.coins}</span></div>
      </div>
      {chest ? (
        <article className={`sq-card sq-chest ${reduce ? "" : "sq-shake"}`}>
          <h2>{chest.duplicate ? "Duplicate" : "Chest"}</h2>
          <p>{chest.label}</p>
          {chest.duplicate ? <p className="sq-num">+{chest.coins} coins</p> : chest.held ? <button className="sq-mini sq-press" onClick={onEquip}>Equip</button> : <p>Equipped</p>}
        </article>
      ) : null}
      {run.missed.length ? (
        <details className="sq-miss">
          <summary>Missed</summary>
          {run.missed.map((miss, i) => (
            <p key={`${miss.version_id}-${i}`}>{miss.why}</p>
          ))}
        </details>
      ) : null}
      <ResultsExtra run={run} reduce={reduce} />
      <button className="sq-gold sq-press sq-dock" onClick={onNext}>{action.label}</button>
      <p className="sq-next">{action.preview}</p>
      {run.mode === "drop_zone" || run.mode === "hold_the_line" ? (
        <button className="sq-replay sq-press" onClick={onAgain}>{replayLabel(run.medalRank ?? 0)}</button>
      ) : (
        <button className="sq-mini sq-press" onClick={onAgain}>Replay</button>
      )}
      <button className="sq-mini sq-press" onClick={onMap}>Map</button>
      <span className="sq-sr">{plan.title}</span>
    </section>
  );
}

function QuickCheck({
  plan,
  levelId,
  server,
  onServer,
  haptics,
  perk,
  progress,
  bosses,
  onDone,
  onProgress,
  onExplain,
}: {
  plan: Plan;
  levelId: string;
  server: ServerState;
  onServer: () => void;
  haptics: boolean;
  perk: string;
  progress: CheckProgress[];
  bosses: Record<string, boolean>;
  onDone: (correct: number, total: number) => void;
  onProgress: (row: CheckProgress, tierChanged: boolean) => Promise<void>;
  onExplain: (event: ReturnType<typeof makeExplain>) => Promise<void>;
}) {
  const found = findLevel(plan, levelId);
  const queue = useMemo(() => {
    const located = findLevel(plan, levelId);
    if (!located) return [];
    const list: { checkId: string; explain: boolean }[] = [];
    for (const check of located.level.checks) {
      list.push({ checkId: check.check_id, explain: false });
      if (check.versions.some((v) => v.type === "explain")) list.push({ checkId: check.check_id, explain: true });
    }
    return list;
  }, [plan, levelId]);
  const [step, setStep] = useState(0);
  const [why, setWhy] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [waitingNote, setWaitingNote] = useState(false);
  const [correctN, setCorrectN] = useState(0);
  const [asked, setAsked] = useState(0);
  const [served, setServed] = useState<import("../plan/types.ts").Version | null>(null);
  const rng = useRef(mulberry32(99));
  useEffect(() => {
    const located = findLevel(plan, levelId);
    if (!located) return;
    const itemNow = queue[step];
    const checkNow = itemNow ? located.level.checks.find((c) => c.check_id === itemNow.checkId) : undefined;
    if (!itemNow || !checkNow) {
      setServed(null);
      return;
    }
    if (itemNow.explain) setServed(checkNow.versions.find((v) => v.type === "explain") ?? null);
    else {
      setServed(serveCheck(checkNow, server, rng.current, { includeExplain: false }));
      onServer();
    }
  }, [step, plan, levelId, queue, server, onServer]);
  if (!found) return null;
  const item = queue[step];
  const gradedTotal = queue.filter((row) => !row.explain).length;
  const gradedPos = Math.min(gradedTotal, queue.slice(0, step).filter((row) => !row.explain).length + (item && !item.explain ? 1 : 0));
  const advance = () => {
    if (step + 1 >= queue.length) onDone(correctN, gradedTotal);
    else setStep((n) => n + 1);
  };
  const check = item ? found.level.checks.find((c) => c.check_id === item.checkId) : undefined;
  const version = served;
  const submit = async (response: Response) => {
    if (!check || !version || !item) return;
    if (version.type === "explain" && response.type === "explain") {
      const event = makeExplain({
        plan_id: plan.plan_id,
        unit_id: found.unit.unit_id,
        level_id: levelId,
        check_id: check.check_id,
        version_id: version.version_id,
        answer_text: response.text,
      });
      await onExplain(event);
      setWaitingNote(true);
      return;
    }
    const result = grade(version, response);
    if (!result.correct) noteMiss(server, check.check_id);
    onServer();
    const prev = progress.find((p) => p.level_id === levelId && p.check_id === check.check_id);
    const row: CheckProgress = {
      plan_id: plan.plan_id,
      unit_id: found.unit.unit_id,
      level_id: levelId,
      check_id: check.check_id,
      attempts: [...(prev?.attempts ?? []), { correct: result.correct, ts: new Date().toISOString(), version_id: version.version_id }],
    };
    const before = levelTierFor(plan, found.unit, found.level, progress, bosses);
    const merged = progress.filter((p) => !(p.level_id === levelId && p.check_id === check.check_id)).concat(row);
    const after = levelTierFor(plan, found.unit, found.level, merged, bosses);
    if (before !== after) {
      const attempts = found.level.checks.reduce((n, c) => n + (merged.find((p) => p.check_id === c.check_id && p.level_id === levelId)?.attempts.length ?? 0), 0);
      const correct = found.level.checks.reduce((n, c) => n + (merged.find((p) => p.check_id === c.check_id && p.level_id === levelId)?.attempts.filter((a) => a.correct).length ?? 0), 0);
      const today = todayISO();
      await pushOutbox(
        makeMastery({
          plan_id: plan.plan_id,
          unit_id: found.unit.unit_id,
          level_id: levelId,
          tier: after,
          stars: starsForTier(after),
          accuracy: attempts ? correct / attempts : 0,
          attempts,
          last_played: today,
          next_review: addDays(today, plan.review?.intervals_days?.[0] ?? 7),
        }),
      );
    }
    await pushOutbox(
      makeAttempt({
        plan_id: plan.plan_id,
        plan_version: plan.plan_version,
        unit_id: found.unit.unit_id,
        level_id: levelId,
        check_id: check.check_id,
        version_id: version.version_id,
        qtype: version.type,
        mode: "quick_check",
        correct: result.correct,
        ms: 0,
        confidence: 0,
        hint_used: false,
        perk,
        run_id: "quick",
      }),
    );
    await onProgress(row, before !== after);
    setOk(result.correct);
    setWhy(version.why);
    setAsked((n) => n + 1);
    if (result.correct) setCorrectN((n) => n + 1);
    blip(result.correct ? "ok" : "bad");
    buzz(result.correct ? 10 : 18, haptics);
  };
  if (!item) return null;
  return (
    <section className="sq-screen">
      <div className="sq-kicker">
        Quick check {gradedPos} / {gradedTotal}
      </div>
      {waitingNote ? (
        <div className="sq-why">
          <p>Waiting for Gandalf</p>
          <button className="sq-gold sq-press" onClick={() => { setWaitingNote(false); advance(); }}>
            Next
          </button>
        </div>
      ) : why ? (
        <div className={`sq-why ${ok ? "ok" : "bad"}`}>
          <p>{why}</p>
          <button className="sq-gold sq-press" onClick={() => { setWhy(null); advance(); }}>
            Next
          </button>
        </div>
      ) : version ? (
        <QuestionPanel version={version} accent={accentOf(plan)} onAnswer={(r) => void submit(r)} />
      ) : null}
    </section>
  );
}

function ProfileScreen({
  plan,
  profile,
  runs,
  explains,
  waiting,
  tiers,
  onGear,
  onBase,
  onTools,
  onCloud,
}: {
  plan: Plan | null;
  profile: Profile;
  runs: RunRecord[];
  explains: { answer_text: string; ts: string; check_id: string; grade?: string; feedback?: string }[];
  waiting: number;
  tiers: number[][];
  onGear: () => void;
  onBase: () => void;
  onTools: () => void;
  onCloud: () => void;
}) {
  const need = xpToNext(profile.level);
  const days = streakLine(dayStreak(runs.map((run) => run.ts), todayISO()));
  return (
    <section className="sq-screen">
      <h1>{profile.callsign}</h1>
      <div className="sq-strip">
        <HeroArt id={profile.lastHero} />
        <div className="sq-strip-copy">
          <span className="sq-num">Level {profile.level}</span>
          <span className="sq-num">{profile.xp}/{need} xp</span>
          <span className="sq-num">{coinLine(profile.coins)}</span>
          <span>{days}</span>
          {profile.gear ? <span>{gearName(profile.gear)}</span> : <span>Empty slot</span>}
        </div>
        <button type="button" className="sq-chip sq-press" onClick={onCloud}>Cloud</button>
      </div>
      <button className="sq-mini sq-press sq-wide" onClick={onTools}>Settings and tools</button>
      <button className="sq-gold sq-press sq-dock" onClick={onGear}>Gear up</button>
      <h2>Stats</h2>
      <p className="sq-num">Runs {profile.totals.runs}</p>
      <p className="sq-num">Wins {profile.totals.wins}</p>
      <p className="sq-num">Answers {profile.totals.correct}/{profile.totals.answered}</p>
      {plan ? (
        <div>
          <h2>{plan.title}</h2>
          <div className="sq-xp">
            <span style={{ width: `${(tiers.flat().reduce((n, t) => n + t, 0) / Math.max(1, tiers.flat().length * 5)) * 100}%` }} />
          </div>
        </div>
      ) : null}
      <h2>Recent runs</h2>
      {runs.slice(0, 8).map((run) => (
        <div key={run.run_id} className="sq-statline">
          <span>{modeById(run.mode)?.name ?? (run.mode === "quick_check" ? "Quick Check" : run.mode)}</span>
          <span className="sq-num">
            {run.result} {run.score}
          </span>
        </div>
      ))}
      <h2>Explain answers</h2>
      {explains.length === 0 ? <p>None yet.</p> : null}
      {explains.slice(0, 6).map((ex) => (
        <article key={ex.ts + ex.check_id} className="sq-miss">
          <div className="sq-kicker">{ex.grade === "got_it" ? "Got it" : ex.grade === "partly" ? "Partly" : ex.grade === "not_yet" ? "Not yet" : "Waiting for Gandalf"}</div>
          <p>{ex.answer_text}</p>
          {ex.feedback ? <p>{ex.feedback}</p> : null}
        </article>
      ))}
      <p className="sq-num">{waiting} events waiting to sync</p>
      <button className="sq-mini sq-press sq-wide" onClick={onBase}>Idle Base</button>
    </section>
  );
}

function Settings({
  profile,
  records,
  offline,
  rejected,
  notes,
  walkMul,
  onWalk,
  onChange,
  onReset,
  onImport,
  onCloud,
}: {
  profile: Profile;
  records: PlanRecord[];
  offline: boolean;
  cloudOn: boolean;
  lastSync: string;
  syncMsg: string;
  offlineDot: boolean;
  rejected: { op_id: string; error: string; kind: string; ts: string }[];
  notes: { name: string; reason: string }[];
  walkMul: 1 | 1.5 | 2.3;
  onWalk: (mul: 1 | 1.5 | 2.3) => void;
  onChange: (p: Profile) => void;
  onReset: () => void;
  onConnect: (url: string, pin: string) => Promise<{ ok: boolean; message: string }>;
  onSignOut: () => void;
  onSync: () => void;
  onCloud: () => void;
  onImport: (file: File) => void;
  onRefresh: () => Promise<void> | void;
}) {
  const [resetText, setResetText] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  return (
    <section className="sq-screen sq-settings" data-qa="settings">
      <h1 className="sq-display">Settings</h1>
      <h2>Play</h2>
      <Toggle label="Sound" on={profile.sound} reduce={profile.reduceMotion} onChange={(sound) => onChange({ ...profile, sound })} />
      <Toggle label="Haptics" on={profile.haptics} reduce={profile.reduceMotion} onChange={(haptics) => onChange({ ...profile, haptics })} />
      <Toggle label="Reduce motion" on={profile.reduceMotion} reduce={profile.reduceMotion} onChange={(reduceMotion) => onChange({ ...profile, reduceMotion })} />
      <h2>Walk speed</h2>
      <div className="sq-speed-picks">
        {([1, 1.5, 2.3] as const).map((mul) => (
          <button key={mul} type="button" className={`sq-mini sq-press ${walkMul === mul ? "on" : ""}`} onClick={() => onWalk(mul)}>
            {speedLabel(mul)}
          </button>
        ))}
      </div>
      <label className="sq-field">
        Callsign
        <input
          maxLength={16}
          value={profile.callsign}
          onChange={(e) => onChange({ ...profile, callsign: e.target.value.slice(0, 16) })}
        />
      </label>
      <h2>Worlds</h2>
      <button type="button" className="sq-gold sq-press sq-wide" onClick={() => fileRef.current?.click()}>
        Import plan file
      </button>
      <input
        ref={fileRef}
        className="sq-sr"
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onImport(file);
        }}
      />
      {records.map((rec) => {
        const title = isPlanLike(rec.plan) ? rec.plan.title : rec.plan_id;
        return (
          <article key={rec.plan_id} className="sq-miss">
            <strong>{title}</strong>
            <div className="sq-num">v{rec.plan_version}</div>
            {rec.valid ? <div>Playable</div> : rec.errors.slice(0, 3).map((err) => <p key={err}>{err}</p>)}
          </article>
        );
      })}
      {notes.map((note) => (
        <article key={`${note.name}-${note.reason}`} className="sq-miss">
          <strong>{note.name}</strong>
          <p>{note.reason}</p>
        </article>
      ))}
      <button type="button" className="sq-mini sq-press sq-wide" onClick={onCloud}>Cloud</button>
      <h2>Sync log</h2>
      {rejected.length === 0 ? <p>No rejected events.</p> : null}
      {rejected.slice(0, 8).map((row) => (
        <article key={row.op_id} className="sq-miss">
          <strong>{row.kind}</strong>
          <p>{row.error}</p>
        </article>
      ))}
      <h2>Danger zone</h2>
      <input value={resetText} onChange={(e) => setResetText(e.target.value)} placeholder="Type RESET" />
      <button className="sq-mini sq-press" disabled={resetText !== "RESET"} onClick={onReset}>
        Reset
      </button>
      <h2>About</h2>
      <p className="sq-num">{BUILD_ID}</p>
      <div className="sq-chip">{offline ? "Ready offline" : "Offline cache warming"}</div>
    </section>
  );
}

function Stars({ tier }: { tier: number }) {
  const stars = starsForTier(tier);
  return (
    <span className="sq-stars">
      {[0, 1, 2].map((i) => (
        <i key={i} className={i < stars ? "on" : ""} />
      ))}
      {tier >= 5 ? <Icon name="crown" size={16} /> : null}
    </span>
  );
}

function Biome({ name, accent }: { name: string; accent: string }) {
  return (
    <svg className="sq-biome-svg" viewBox="0 0 360 220" aria-hidden="true">
      <rect width="360" height="220" fill={name === "ocean" ? "var(--sq-muted)" : "var(--sq-muted)"} />
      <circle cx="280" cy="40" r="24" fill="var(--sq-muted)" />
      {name === "forge" || name === "volcano" ? <path d="M0 160l60-50 40 30 70-70 50 40 140-40v90H0z" fill={accent} /> : null}
      {name === "forest" ? <path d="M30 180l30-70 30 70zm80 0l40-90 40 90zm140 0l30-60 30 60z" fill="var(--sq-muted)" /> : null}
      {name === "ocean" ? <path d="M0 150c40 20 60-10 100 0s60 20 100 0 70 10 160-10v80H0z" fill="var(--sq-muted)" /> : null}
      {name === "desert" ? <path d="M0 170c40-30 80-30 120 0s80 20 120-10 80-10 120 10v50H0z" fill="var(--sq-muted)" /> : null}
      {name === "tundra" ? <path d="M0 150h360v70H0z" fill="var(--sq-muted)" /> : null}
      {name === "city" ? <path d="M20 180V90h30v90zm50 0V60h40v120zm60 0V110h26v70zm50 0V70h36v110z" fill={accent} /> : null}
      {name === "space" || name === "sky" ? <circle cx="60" cy="50" r="3" fill="var(--sq-muted)" /> : null}
      {name === "ruins" ? <path d="M40 180V80h20v100h30V110h16v70h40V70h20v110z" fill="var(--sq-muted)" /> : null}
      {name === "lab" ? <rect x="40" y="90" width="80" height="80" fill="var(--sq-muted)" /> : null}
      {name === "stadium" ? <ellipse cx="180" cy="170" rx="120" ry="30" fill={accent} /> : null}
      <path d="M0 190h360" stroke="var(--sq-muted)" strokeWidth="8" />
    </svg>
  );
}

function buildTiers(plan: Plan, progress: CheckProgress[], bosses: Record<string, boolean>): number[][] {
  return plan.units.map((unit) =>
    unit.levels.map((level) => levelTierFor(plan, unit, level, progress, bosses)),
  );
}

function levelTierFor(plan: Plan, unit: Unit, level: Level, progress: CheckProgress[], bosses: Record<string, boolean>): number {
  const strengths = level.checks.map((check) => checkStrength(progress.find((p) => p.level_id === level.level_id && p.check_id === check.check_id)?.attempts ?? []));
  const count = level.checks.reduce((n, check) => n + (progress.find((p) => p.level_id === level.level_id && p.check_id === check.check_id)?.attempts.length ?? 0), 0);
  return levelTier(strengths, count, !!bosses[`${plan.plan_id}|${unit.boss.boss_id}`]);
}

function bossFlags(plan: Plan, bosses: Record<string, boolean>): boolean[] {
  return plan.units.map((unit) => !!bosses[`${plan.plan_id}|${unit.boss.boss_id}`]);
}

function nextLevel(plan: Plan, tiers: number[][], bosses: Record<string, boolean>): Level | null {
  const flags = bossFlags(plan, bosses);
  let fallback: Level | null = null;
  for (let ui = 0; ui < plan.units.length; ui++) {
    const unit = plan.units[ui]!;
    for (let li = 0; li < unit.levels.length; li++) {
      if (!isLevelOpen(ui, li, tiers, flags)) continue;
      const level = unit.levels[li]!;
      fallback = level;
      if ((tiers[ui]?.[li] ?? 0) < 4) return level;
    }
  }
  return fallback;
}

function scopeKey(mode: string, planId: string, scope: Scope): string {
  return [mode, planId, scope.kind, scope.unitId, scope.levelId].join("|");
}

function scopeFromRun(run: RunRecord): Scope {
  return { kind: run.scope_kind as Scope["kind"], unitId: run.unit_id, levelId: run.level_id };
}

function ghostLine(runs: RunRecord[], key: string): { t: number; score: number }[] {
  const best = runs.filter((r) => r.scope_key === key && r.result !== "quit").sort((a, b) => b.score - a.score)[0];
  return best?.timeline ?? [];
}

function findCard(plan: Plan, cardId: string): Card | null {
  for (const unit of plan.units) for (const level of unit.levels) for (const card of level.cards) if (card.card_id === cardId) return card;
  return null;
}

function firstUnseenBeat(plan: Plan, profile: Profile): Unit | null {
  const flags = bossFlags(plan, profile.bossesBeaten);
  for (let i = 0; i < plan.units.length; i++) {
    const unit = plan.units[i]!;
    if (!isUnitOpen(i, flags)) continue;
    if (!profile.seenBeats[`${plan.plan_id}|${unit.unit_id}`]) return unit;
  }
  return null;
}

function splitStory(text: string): string[] {
  const parts = text.split(/(?<=\.)\s+/).filter(Boolean);
  if (parts.length <= 3) return parts;
  return [parts[0]!, parts[1]!, parts.slice(2).join(" ")];
}

function labelPerk(id: string): string {
  return PERKS.find((p) => p.id === id)?.name ?? id;
}

function fieldValue(field: string, run: RunRecord, better: number, total: number, pb: boolean, best?: RunRecord): string {
  if (field === "result") return run.result;
  if (field === "accuracy") return `${Math.round(run.accuracy * 100)}%`;
  if (field === "best_combo") return String(run.best_combo);
  if (field === "damage") return String(Math.round(run.damage));
  if (field === "fastest") return run.fastest_ms ? `${(run.fastest_ms / 1000).toFixed(1)}s` : "-";
  if (field === "answered") return `${run.correct}/${run.answered}`;
  if (field === "waves") return String(run.waves_cleared);
  if (field === "xp") return String(run.xp);
  if (field === "coins") return String(run.coins);
  if (field === "score") return String(run.score);
  if (field === "lives") return String(run.lives);
  if (field === "towers") return String(run.towers);
  if (field === "overdrives") return String(run.overdrives);
  if (field === "leaks") return String(run.leaks);
  if (field === "rank") return run.result === "quit" ? "Unranked" : `#${better + 1} of ${Math.max(total, 1)} on this scope${pb ? "  PB" : ""}`;
  if (field === "wave_scores") {
    return run.score_per_wave.map((n, i) => `${i + 1}:${n}${best?.score_per_wave?.[i] !== undefined ? `/${best.score_per_wave[i]}` : ""}`).join(" ");
  }
  if (field === "missed") return String(run.missed.length);
  if (field === "time") return `${run.duration_s}s`;
  if (field === "parries") return String(run.parries ?? 0);
  if (field === "hit_rate") return `${Math.round((run.hit_rate ?? run.accuracy) * 100)}%`;
  if (field === "calibration") return run.note || "-";
  return "";
}

function isPlanLike(value: unknown): value is { title: string } {
  return typeof value === "object" && value !== null && "title" in value;
}
