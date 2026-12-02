import type { ServerState } from "../engine/serve.ts";
import { createServer } from "../engine/serve.ts";

const DB_NAME = "sidequest";
const VERSION = 2;
const STORES = ["plans", "progress", "runs", "outbox", "explains", "rejected"] as const;

export interface PlanRecord {
  plan_id: string;
  plan_version: number;
  plan: unknown;
  valid: boolean;
  errors: string[];
}

export interface AttemptMark {
  correct: boolean;
  ts: string;
  version_id: string;
}

export interface CheckProgress {
  plan_id: string;
  unit_id: string;
  level_id: string;
  check_id: string;
  attempts: AttemptMark[];
}

export interface RunRecord {
  run_id: string;
  mode: string;
  plan_id: string;
  unit_id: string;
  level_id: string;
  scope_kind: string;
  scope_key: string;
  hero: string;
  main_perk: string;
  backup_perk: string;
  result: "win" | "loss" | "quit" | "done";
  score: number;
  accuracy: number;
  best_combo: number;
  damage: number;
  fastest_ms: number;
  duration_s: number;
  waves: number;
  xp: number;
  coins: number;
  timeline: { t: number; score: number }[];
  missed: { check_id: string; version_id: string; why: string; card_id: string; level_id: string }[];
  lives: number;
  towers: number;
  overdrives: number;
  leaks: number;
  score_per_wave: number[];
  answered: number;
  correct: number;
  waves_cleared: number;
  ts: string;
  parries?: number;
  hit_rate?: number;
  note?: string;
  picks?: { confidence: number; correct: boolean }[];
  gear_id?: string;
  pace?: { qMs: number; gameMs: number; bursts: number; beats: number };
  medalRank?: number;
  pbNew?: boolean;
  breakdown?: string;
  zoneReached?: number;
  hitsTaken?: number;
  contractDone?: boolean;
  fullClear?: boolean;
  extracted?: boolean;
  bossSeconds?: number;
  maxLives?: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function reqDone<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGet<T>(store: string, key: string): Promise<T | undefined> {
  const db = await openDb();
  const tx = db.transaction(store, "readonly");
  const result = await reqDone(tx.objectStore(store).get(key));
  return result as T | undefined;
}

export async function idbSet(store: string, key: string, value: unknown): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, "readwrite");
  tx.objectStore(store).put(value, key);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function idbAll<T>(store: string): Promise<T[]> {
  const db = await openDb();
  const tx = db.transaction(store, "readonly");
  const result = await reqDone(tx.objectStore(store).getAll());
  return (result as T[]) ?? [];
}

export async function idbClear(store: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, "readwrite");
  tx.objectStore(store).clear();
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearGameData(): Promise<void> {
  for (const store of STORES) await idbClear(store);
}

export async function putPlan(record: PlanRecord): Promise<void> {
  const existing = await idbGet<PlanRecord>("plans", record.plan_id);
  if (existing && existing.plan_version > record.plan_version) return;
  if (existing && existing.valid && !record.valid && existing.plan_version >= record.plan_version) return;
  await idbSet("plans", record.plan_id, record);
}

export async function listPlanRecords(): Promise<PlanRecord[]> {
  const rows = await idbAll<PlanRecord>("plans");
  return rows.sort((a, b) => a.plan_id.localeCompare(b.plan_id));
}

export function progressKey(planId: string, levelId: string, checkId: string): string {
  return `${planId}|${levelId}|${checkId}`;
}

export async function getProgress(planId: string, levelId: string, checkId: string): Promise<CheckProgress | undefined> {
  return idbGet<CheckProgress>("progress", progressKey(planId, levelId, checkId));
}

export async function allProgress(planId: string): Promise<CheckProgress[]> {
  const rows = await idbAll<CheckProgress>("progress");
  return rows.filter((r) => r.plan_id === planId && r.check_id);
}

export async function saveProgress(row: CheckProgress): Promise<void> {
  await idbSet("progress", progressKey(row.plan_id, row.level_id, row.check_id), row);
}

export async function loadServer(planId: string): Promise<ServerState> {
  const saved = await idbGet<ServerState>("progress", `fresh|${planId}`);
  if (!saved || !Array.isArray(saved.history)) return createServer();
  return {
    history: saved.history.slice(-12),
    bags: saved.bags ?? {},
    missLock: saved.missLock ?? {},
    lastServed: saved.lastServed ?? {},
    lastType: saved.lastType ?? {},
  };
}

export async function saveServer(planId: string, state: ServerState): Promise<void> {
  await idbSet("progress", `fresh|${planId}`, state);
}

export async function saveRun(run: RunRecord): Promise<void> {
  await idbSet("runs", run.run_id, run);
}

export async function allRuns(): Promise<RunRecord[]> {
  const rows = await idbAll<RunRecord>("runs");
  return rows.sort((a, b) => (a.ts < b.ts ? 1 : -1));
}

export async function pushOutbox(event: unknown & { op_id: string }): Promise<void> {
  await idbSet("outbox", event.op_id, event);
}

export async function countOutbox(): Promise<number> {
  const rows = await idbAll("outbox");
  return rows.length;
}

export async function saveExplain(event: { op_id: string; grade?: string; feedback?: string; graded_at?: string }): Promise<void> {
  await idbSet("explains", event.op_id, event);
}

export async function allExplains(): Promise<{ op_id: string; answer_text: string; ts: string; check_id: string; level_id: string; grade?: string; feedback?: string; graded_at?: string }[]> {
  return idbAll("explains");
}

export async function allOutbox(): Promise<{ op_id: string; ts: string; kind: string }[]> {
  const rows = await idbAll<{ op_id: string; ts: string; kind: string }>("outbox");
  return rows.sort((a, b) => (a.ts < b.ts ? -1 : 1));
}

export async function removeOutbox(opId: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction("outbox", "readwrite");
  tx.objectStore("outbox").delete(opId);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function pushRejected(row: { op_id: string; error: string; kind: string; ts: string }): Promise<void> {
  await idbSet("rejected", row.op_id, row);
}

export async function allRejected(): Promise<{ op_id: string; error: string; kind: string; ts: string }[]> {
  return idbAll("rejected");
}

export async function everyProgress(): Promise<CheckProgress[]> {
  const rows = await idbAll<CheckProgress>("progress");
  return rows.filter((r) => r && r.check_id && r.plan_id);
}
