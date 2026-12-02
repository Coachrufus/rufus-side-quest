import type { OutboxEvent } from "../sq/data/events.ts";
import { decidePlanUpdate, type StoredPlan } from "../sq/game/worlds.ts";
import type { Plan } from "../sq/plan/types.ts";

/** The only place the cloud host appears: a format check, not a real address. */
export const BACKEND_URL = /^https:\/\/script\.google\.com\/(macros|a\/macros\/[A-Za-z0-9.-]+)\/s\/[A-Za-z0-9_-]+\/exec$/;

/** The only cloud address in the app. Used when the phone has no saved override. */
export const DEFAULT_BACKEND_URL = "https://script.google.com/macros/s/AKfycbzmdtI0bEbVxPap91sCCJHwdzizpoHY-hiDU8ASHkHn35Yj4euXlKWaGorBNNarxL6rqg/exec";

const BACKEND_STORAGE_KEY = "sq.v1.backend";

export const NAME_RULE = /^[A-Za-z0-9_-]{3,24}$/;
export const INVITE_RULE = /^[A-Za-z0-9-]{6,32}$/;
export const NAME_MSG = "Use 3-24 letters, numbers, _ or -.";
export const INVITE_MSG = "Invite codes are 6-32 letters, numbers, or dashes.";

export function getBackendUrl(): string {
  try {
    const saved = localStorage.getItem(BACKEND_STORAGE_KEY) ?? "";
    if (saved && BACKEND_URL.test(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_BACKEND_URL;
}

export type Transport = (body: Record<string, unknown>) => Promise<Record<string, unknown>>;

export function messageFor(res: Record<string, unknown>): string {
  const error = String(res.error ?? "");
  if (error === "bad_pin") return `Wrong PIN (${Number(res.tries_left ?? 0)} tries left)`;
  if (error === "locked") return "Too many tries. Try again in 15 minutes.";
  if (error === "not_configured") return "Cloud setup isn't finished yet.";
  if (error === "bad_session") return "Sign in again";
  if (error === "conflict") return "Another device saved progress.";
  if (error === "taken") return "That name is taken.";
  if (error === "off") return "This player is turned off.";
  if (error === "not_admin") return "Admins only.";
  if (error === "self") return "You can't turn yourself off.";
  if (error === "bad_name") return NAME_MSG;
  if (error === "bad_pin_format") return "PIN is 4 digits.";
  if (error === "bad_url") return "That backend link is not a cloud script link.";
  if (error === "paused") return "Invites are paused.";
  if (error === "bad_invite") return "That invite code is wrong.";
  if (error === "offline") return "You are offline. Play still works on this phone.";
  return "";
}

export async function callBackend(transport: Transport, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  let last: Record<string, unknown> = { ok: false, error: "offline" };
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      last = await transport(body);
    } catch {
      return { ok: false, error: "offline" };
    }
    if (last.ok === false && last.error === "busy_try_again") {
      const wait = Number(last.retry_after_ms ?? 0);
      if (wait > 0 && attempt < 2) await new Promise((resolve) => setTimeout(resolve, wait));
      continue;
    }
    return last;
  }
  return last;
}

export function httpTransport(url: string): Transport {
  return async (body) => {
    if (!BACKEND_URL.test(url)) return { ok: false, error: "bad_url" };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      const json = (await res.json()) as Record<string, unknown>;
      return json && typeof json === "object" ? json : { ok: false, error: "offline" };
    } catch {
      return { ok: false, error: "offline" };
    } finally {
      clearTimeout(timer);
    }
  };
}

export interface LocalPlanRow {
  plan_id: string;
  plan_version: number;
  updated_at?: string;
  plan: unknown;
  valid: boolean;
}

export interface SyncInput {
  transport: Transport;
  session: string;
  outbox: OutboxEvent[];
  plans: LocalPlanRow[];
  explainOpIds: string[];
  saveJson: string;
  baseRev: number;
}

export interface RejectedRow {
  op_id: string;
  error: string;
  kind: string;
  ts: string;
}

export interface SyncOutput {
  ok: boolean;
  offline: boolean;
  sessionCleared: boolean;
  message: string;
  outbox: OutboxEvent[];
  rejected: RejectedRow[];
  plans: LocalPlanRow[];
  notes: { name: string; reason: string }[];
  skipped: { name: string; reason: string }[];
  grades: { op_id: string; check_id: string; version_id: string; grade: string; feedback: string; graded_at: string; xp: number }[];
  save: "ok" | "conflict" | "skipped" | "offline";
  rev: number;
  conflict?: { serverRev: number; updatedAt: string; data: string };
}

function xpForGrade(grade: string): number {
  if (grade === "got_it") return 30;
  if (grade === "partly") return 15;
  return 0;
}

export async function syncAll(input: SyncInput): Promise<SyncOutput> {
  const output: SyncOutput = {
    ok: false,
    offline: false,
    sessionCleared: false,
    message: "",
    outbox: input.outbox.slice(),
    rejected: [],
    plans: input.plans.slice(),
    notes: [],
    skipped: [],
    grades: [],
    save: "skipped",
    rev: input.baseRev,
  };
  const oldest = [...input.outbox].sort((a, b) => (a.ts < b.ts ? -1 : 1));
  for (let i = 0; i < oldest.length; i += 100) {
    const batch = oldest.slice(i, i + 100);
    const res = await callBackend(input.transport, { action: "progress_push", session: input.session, events: batch });
    if (res.error === "offline") {
      output.offline = true;
      output.save = "offline";
      return output;
    }
    if (res.error === "bad_session") {
      output.sessionCleared = true;
      output.message = messageFor(res);
      return output;
    }
    if (res.ok !== true) {
      output.message = messageFor(res);
      return output;
    }
    const accepted = new Set((res.accepted as string[]) ?? []);
    const duplicates = new Set((res.duplicates as string[]) ?? []);
    const rejected = (res.rejected as { op_id: string; error: string }[]) ?? [];
    const drop = new Set<string>([...accepted, ...duplicates, ...rejected.map((r) => r.op_id)]);
    for (const row of rejected) {
      const event = batch.find((e) => e.op_id === row.op_id);
      output.rejected.push({ op_id: row.op_id, error: row.error, kind: event?.kind ?? "event", ts: event?.ts ?? "" });
    }
    output.outbox = output.outbox.filter((e) => !drop.has(e.op_id));
  }

  const list = await callBackend(input.transport, { action: "plans_list", session: input.session });
  if (list.error === "offline") {
    output.offline = true;
    output.save = "offline";
    return output;
  }
  if (list.error === "bad_session") {
    output.sessionCleared = true;
    output.message = messageFor(list);
    return output;
  }
  if (list.ok === true) {
    output.skipped = (list.skipped as { name: string; reason: string }[]) ?? [];
    const remote = (list.plans as Record<string, unknown>[]) ?? [];
    for (const meta of remote) {
      const planId = String(meta.plan_id ?? "");
      const local = output.plans.find((p) => p.plan_id === planId);
      const remoteVersion = Number(meta.plan_version ?? 0);
      const remoteUpdated = String(meta.updated_at ?? "");
      if (local && local.valid && local.plan_version > remoteVersion) continue;
      if (local && local.plan_version === remoteVersion && local.updated_at === remoteUpdated) continue;
      const got = await callBackend(input.transport, {
        action: "plan_get",
        session: input.session,
        plan_id: planId,
        have_version: local?.plan_version ?? 0,
        have_updated_at: local?.updated_at ?? "",
      });
      if (got.not_modified === true) continue;
      if (got.ok !== true || !got.plan) continue;
      const decision = decidePlanUpdate(null, 0, got.plan, local ? { plan_version: local.plan_version, plan: local.plan } : null);
      if (!decision.ok) {
        output.notes.push({ name: planId, reason: decision.errors[0] || decision.message });
        continue;
      }
      if (decision.action === "noop") continue;
      const next: LocalPlanRow = {
        plan_id: decision.plan.plan_id,
        plan_version: decision.plan.plan_version,
        updated_at: String(got.updated_at ?? remoteUpdated),
        plan: got.plan,
        valid: true,
      };
      output.plans = output.plans.filter((p) => p.plan_id !== next.plan_id).concat(next);
    }
  }

  if (input.explainOpIds.length) {
    const graded = await callBackend(input.transport, { action: "explain_results", session: input.session, op_ids: input.explainOpIds });
    if (graded.ok === true && Array.isArray(graded.results)) {
      for (const row of graded.results as Record<string, unknown>[]) {
        const grade = String(row.grade ?? "");
        output.grades.push({
          op_id: String(row.op_id ?? ""),
          check_id: String(row.check_id ?? ""),
          version_id: String(row.version_id ?? ""),
          grade,
          feedback: String(row.feedback ?? ""),
          graded_at: String(row.graded_at ?? ""),
          xp: xpForGrade(grade),
        });
      }
    }
  }

  const put = await callBackend(input.transport, {
    action: "save_put",
    session: input.session,
    base_rev: input.baseRev,
    data: input.saveJson,
    device: "iPhone",
  });
  if (put.ok === true && typeof put.rev === "number") {
    output.save = "ok";
    output.rev = put.rev;
    output.ok = true;
    return output;
  }
  if (put.error === "conflict") {
    const server = await callBackend(input.transport, { action: "save_get", session: input.session });
    output.save = "conflict";
    output.conflict = {
      serverRev: Number(put.server_rev ?? server.rev ?? 0),
      updatedAt: String(server.updated_at ?? ""),
      data: String(server.data ?? ""),
    };
    output.ok = true;
    return output;
  }
  if (put.error === "offline") {
    output.offline = true;
    output.save = "offline";
    return output;
  }
  output.ok = true;
  return output;
}

export async function loginPin(transport: Transport, pin: string): Promise<{ ok: boolean; session: string; message: string }> {
  const res = await callBackend(transport, { action: "login", pin, device: "iPhone" });
  if (res.ok === true && typeof res.session === "string") return { ok: true, session: res.session, message: "" };
  return { ok: false, session: "", message: messageFor(res) || "Could not connect." };
}

export async function logoutSession(transport: Transport, session: string): Promise<void> {
  await callBackend(transport, { action: "logout", session });
}

export async function forceSave(transport: Transport, session: string, data: string, baseRev: number): Promise<number | null> {
  const res = await callBackend(transport, { action: "save_put", session, base_rev: baseRev, data, device: "iPhone", force: true });
  return res.ok === true && typeof res.rev === "number" ? res.rev : null;
}

export async function fetchSave(transport: Transport, session: string): Promise<{ exists: boolean; rev: number; updatedAt: string; data: string }> {
  const res = await callBackend(transport, { action: "save_get", session });
  if (res.ok !== true || res.exists !== true) return { exists: false, rev: 0, updatedAt: "", data: "" };
  return { exists: true, rev: Number(res.rev ?? 0), updatedAt: String(res.updated_at ?? ""), data: String(res.data ?? "") };
}

export function compactSave(data: Record<string, unknown>): string {
  const json = JSON.stringify(data);
  if (json.length <= 180000) return json;
  const copy = { ...data, runs: [] };
  return JSON.stringify(copy).slice(0, 180000);
}

export function isPlan(value: unknown): value is Plan {
  return typeof value === "object" && value !== null && (value as Plan).schema === "sq-plan/1";
}

export function storedFromPlan(plan: Plan, raw: unknown, updatedAt = ""): StoredPlan {
  return { plan_version: plan.plan_version, plan: raw };
}

export function checkName(username: string): string {
  return NAME_RULE.test(username) ? "" : NAME_MSG;
}

export function checkInvite(code: string): string {
  return INVITE_RULE.test(code) ? "" : INVITE_MSG;
}

export function checkCloudForm(input: { url: string; pin: string; username: string; mode: "login" | "signup" }): string {
  if (input.pin && !/^\d{4}$/.test(input.pin)) return "PIN is 4 digits.";
  if (input.username) {
    const name = checkName(input.username);
    if (name) return name;
  }
  if (!input.pin && !input.username && !input.url.trim()) return "Paste your cloud script link.";
  if (input.url.trim() && !BACKEND_URL.test(input.url)) return "That backend link is not a cloud script link.";
  return "";
}

export interface Identity {
  ok: boolean;
  session: string;
  username: string;
  role: "admin" | "player" | "";
  message: string;
}

export async function loginUser(transport: Transport, username: string, pin: string): Promise<Identity> {
  const res = await callBackend(transport, { action: "login", username, pin, device: "iPhone" });
  return identityFrom(res);
}

export async function signupUser(transport: Transport, username: string, pin: string, invite: string): Promise<Identity> {
  const res = await callBackend(transport, { action: "signup", username, pin, invite, device: "iPhone" });
  return identityFrom(res);
}

export async function whoami(transport: Transport, session: string): Promise<Identity> {
  const res = await callBackend(transport, { action: "whoami", session });
  if (res.ok !== true) return { ok: false, session: "", username: "", role: "", message: messageFor(res) || "Sign in again" };
  return { ok: true, session, username: String(res.username ?? ""), role: res.role === "admin" ? "admin" : "player", message: "" };
}

function identityFrom(res: Record<string, unknown>): Identity {
  if (res.ok === true && typeof res.session === "string") {
    return {
      ok: true,
      session: res.session,
      username: String(res.username ?? ""),
      role: res.role === "admin" ? "admin" : "player",
      message: "",
    };
  }
  return { ok: false, session: "", username: "", role: "", message: messageFor(res) || "Could not connect." };
}
