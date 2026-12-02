import { allExplains, allOutbox, allRuns, everyProgress, idbClear, listPlanRecords, pushOutbox, pushRejected, putPlan, removeOutbox, saveExplain, saveProgress, saveRun } from "../sq/data/db.ts";
import { defaultProfile, loadProfile, mergeProfile, saveProfile, type Profile } from "../sq/data/profile.ts";
import { checkInvite, checkName, callBackend, compactSave, fetchSave, forceSave, getBackendUrl, httpTransport, loginPin, loginUser, logoutSession, signupUser, syncAll, whoami, BACKEND_URL, DEFAULT_BACKEND_URL, messageFor, type Identity, type Transport } from "./client.ts";
import { createMockBackend } from "./mockBackend.ts";
import { practicePlans } from "./practicePlan.ts";
import { swapOwner, type OwnerVault } from "./accounts.ts";

export const SESSION_KEY = "sq.v1.session";
export const BACKEND_KEY = "sq.v1.backend";
export const REV_KEY = "sq.v1.rev";
export const MOCK_KEY = "sq.v1.mock";
export const NOTES_KEY = "sq.v1.plannotes";
const USER_KEY = "sq.v1.clouduser";
const ROLE_KEY = "sq.v1.cloudrole";
const ARCHIVE_KEY = "sq.v1.owners";

let devMock: ReturnType<typeof createMockBackend> | null = null;

export function cloudUrl(): string {
  try {
    return localStorage.getItem(BACKEND_KEY) ?? "";
  } catch {
    return "";
  }
}

export function cloudSession(): string {
  try {
    return localStorage.getItem(SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

export function cloudRev(): number {
  const n = Number(localStorage.getItem(REV_KEY) ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function setCloud(url: string, session: string): void {
  localStorage.setItem(BACKEND_KEY, url);
  localStorage.setItem(SESSION_KEY, session);
}

export function clearCloud(): void {
  localStorage.removeItem(BACKEND_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function cloudUser(): string {
  try {
    return localStorage.getItem(USER_KEY) ?? "";
  } catch {
    return "";
  }
}

export function cloudRole(): "admin" | "player" | "" {
  const role = localStorage.getItem(ROLE_KEY);
  return role === "admin" || role === "player" ? role : "";
}

function remember(url: string, id: Identity): void {
  localStorage.setItem(SESSION_KEY, id.session);
  localStorage.setItem(USER_KEY, id.username);
  localStorage.setItem(ROLE_KEY, id.role);
  if (url && url !== DEFAULT_BACKEND_URL && BACKEND_URL.test(url)) localStorage.setItem(BACKEND_KEY, url);
  else localStorage.removeItem(BACKEND_KEY);
}

export function resetBackendUrl(): void {
  localStorage.removeItem(BACKEND_KEY);
}

export function saveBackendOverride(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === DEFAULT_BACKEND_URL) {
    localStorage.removeItem(BACKEND_KEY);
    return "";
  }
  if (!BACKEND_URL.test(trimmed)) return "That backend link is not a cloud script link.";
  localStorage.setItem(BACKEND_KEY, trimmed);
  return "";
}

export function setRev(rev: number): void {
  localStorage.setItem(REV_KEY, String(rev));
}

export function mockEnabled(): boolean {
  return import.meta.env.DEV && localStorage.getItem(MOCK_KEY) === "1";
}

export function transportFor(): Transport | null {
  if (mockEnabled()) {
    if (!devMock) devMock = createMockBackend({ plans: practicePlans() });
    return (body) => Promise.resolve(devMock!.handle(body));
  }
  const url = getBackendUrl();
  if (!url) return null;
  return httpTransport(url);
}

export function buildSave(profile: Profile, runs: { mode: string; score: number; result: string; ts: string; plan_id: string }[], history: { plan_id: string; level_id: string; check_id: string; attempts: { correct: boolean }[] }[], tiers: Record<string, number[][]>): string {
  const byMode: Record<string, typeof runs> = {};
  for (const run of runs) {
    const list = byMode[run.mode] ?? [];
    if (list.length < 50) list.push(run);
    byMode[run.mode] = list;
  }
  return compactSave({
    profile: {
      level: profile.level,
      xp: profile.xp,
      coins: profile.coins,
      streak: profile.streak,
      callsign: profile.callsign,
      lastHero: profile.lastHero,
      lastMain: profile.lastMain,
      lastBackup: profile.lastBackup,
    },
    unlocks: profile.bossesBeaten,
    loadout: { hero: profile.lastHero, main: profile.lastMain, backup: profile.lastBackup },
    gear: profile.gear,
    coins: profile.coins,
    base: profile.base,
    history: history.map((row) => ({ ...row, attempts: row.attempts.slice(-3) })),
    tiers,
    reviews: profile.reviews,
    runs: byMode,
  });
}

export async function connectCloud(url: string, pin: string): Promise<{ ok: boolean; message: string }> {
  const transport = mockEnabled() ? transportFor() : BACKEND_URL.test(url) ? httpTransport(url) : null;
  if (!transport) return { ok: false, message: "That backend link is not a cloud script link." };
  const res = await loginPin(transport, pin);
  if (!res.ok) return { ok: false, message: res.message };
  setCloud(url, res.session);
  return { ok: true, message: "" };
}

export async function signOutCloud(): Promise<void> {
  const transport = transportFor();
  const session = cloudSession();
  if (transport && session) await logoutSession(transport, session);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export async function syncPhone(profile: Profile, runs: { mode: string; score: number; result: string; ts: string; plan_id: string }[], history: { plan_id: string; level_id: string; check_id: string; attempts: { correct: boolean }[] }[], tiers: Record<string, number[][]>) {
  const transport = transportFor();
  const session = cloudSession();
  if (!transport || !session) return null;
  const outbox = await allOutbox();
  const plans = await listPlanRecords();
  const explains = await allExplains();
  const result = await syncAll({
    transport,
    session,
    outbox: outbox as never,
    plans: plans.map((p) => ({ plan_id: p.plan_id, plan_version: p.plan_version, updated_at: "", plan: p.plan, valid: p.valid })),
    explainOpIds: explains.filter((e) => !e.grade).map((e) => e.op_id),
    saveJson: buildSave(profile, runs, history, tiers),
    baseRev: cloudRev(),
  });
  const keep = new Set(result.outbox.map((e) => e.op_id));
  for (const event of outbox) {
    if (!keep.has(event.op_id)) await removeOutbox(event.op_id);
  }
  for (const row of result.rejected) await pushRejected(row);
  for (const plan of result.plans) {
    await putPlan({ plan_id: plan.plan_id, plan_version: plan.plan_version, plan: plan.plan, valid: plan.valid, errors: [] });
  }
  if (result.sessionCleared) localStorage.removeItem(SESSION_KEY);
  if (result.save === "ok") setRev(result.rev);
  const notes = [...(JSON.parse(localStorage.getItem(NOTES_KEY) || "[]") as { name: string; reason: string }[]), ...result.notes, ...result.skipped];
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes.slice(-20)));
  for (const grade of result.grades) {
    const existing = explains.find((e) => e.op_id === grade.op_id);
    if (existing) await saveExplain({ ...existing, grade: grade.grade, feedback: grade.feedback, graded_at: grade.graded_at });
  }
  return { ...result, notices: noticesFor(plans, result.plans) };
}

export async function forcePhoneSave(profile: Profile, runs: { mode: string; score: number; result: string; ts: string; plan_id: string }[], history: { plan_id: string; level_id: string; check_id: string; attempts: { correct: boolean }[] }[], tiers: Record<string, number[][]>): Promise<number | null> {
  const transport = transportFor();
  const session = cloudSession();
  if (!transport || !session) return null;
  const rev = await forceSave(transport, session, buildSave(profile, runs, history, tiers), cloudRev());
  if (rev !== null) setRev(rev);
  return rev;
}

export async function applyCloudCopy(raw: string): Promise<boolean> {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return false;
  }
  const current = loadProfile();
  const incoming = (data.profile ?? {}) as Partial<Profile>;
  const loadout = (data.loadout ?? {}) as { hero?: Profile["lastHero"]; main?: Profile["lastMain"]; backup?: Profile["lastBackup"] };
  const next = mergeProfile({
    ...current,
    ...incoming,
    coins: typeof data.coins === "number" ? data.coins : (incoming.coins ?? current.coins),
    gear: (data.gear as Profile["gear"]) ?? current.gear,
    base: { ...current.base, ...((data.base as object) ?? {}) },
    reviews: (data.reviews as Profile["reviews"]) ?? current.reviews,
    bossesBeaten: (data.unlocks as Profile["bossesBeaten"]) ?? current.bossesBeaten,
    lastHero: loadout.hero ?? incoming.lastHero ?? current.lastHero,
    lastMain: loadout.main ?? incoming.lastMain ?? current.lastMain,
    lastBackup: loadout.backup ?? incoming.lastBackup ?? current.lastBackup,
  });
  saveProfile(next);
  const history = Array.isArray(data.history) ? data.history : [];
  for (const row of history) {
    if (!row || typeof row !== "object") continue;
    const item = row as { plan_id?: string; level_id?: string; check_id?: string; attempts?: { correct?: boolean }[] };
    if (!item.plan_id || !item.check_id || !item.level_id) continue;
    await saveProgress({
      plan_id: item.plan_id,
      unit_id: "",
      level_id: item.level_id,
      check_id: item.check_id,
      attempts: (item.attempts ?? []).slice(-3).map((mark) => ({
        correct: !!mark.correct,
        ts: new Date().toISOString(),
        version_id: "",
      })),
    });
  }
  return true;
}

export async function peekCloudSave(): Promise<{ exists: boolean; rev: number; updatedAt: string; data: string }> {
  const transport = transportFor();
  const session = cloudSession();
  if (!transport || !session) return { exists: false, rev: 0, updatedAt: "", data: "" };
  return fetchSave(transport, session);
}

export interface WorldNotice {
  kind: "new" | "updated";
  title: string;
  version: number;
  planId: string;
}

export function noticesFor(
  before: { plan_id: string; plan_version: number }[],
  after: { plan_id: string; plan_version: number; plan: unknown }[],
): WorldNotice[] {
  const out: WorldNotice[] = [];
  for (const plan of after) {
    const prev = before.find((row) => row.plan_id === plan.plan_id);
    const title = plan.plan && typeof plan.plan === "object" && "title" in plan.plan ? String((plan.plan as { title: unknown }).title) : plan.plan_id;
    if (!prev) out.push({ kind: "new", title, version: plan.plan_version, planId: plan.plan_id });
    else if (plan.plan_version > prev.plan_version) out.push({ kind: "updated", title, version: plan.plan_version, planId: plan.plan_id });
  }
  return out;
}

type Vault = OwnerVault<Profile>;

function readArchives(): Record<string, Vault> {
  try {
    const parsed = JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "{}") as Record<string, Vault>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function readVault(): Promise<Vault> {
  return { profile: loadProfile(), progress: await everyProgress(), runs: await allRuns(), outbox: await allOutbox(), explains: await allExplains() };
}

async function writeVault(vault: Vault): Promise<void> {
  saveProfile(mergeProfile(vault.profile));
  await idbClear("progress");
  await idbClear("runs");
  await idbClear("outbox");
  await idbClear("explains");
  for (const row of vault.progress) await saveProgress(row as never);
  for (const run of vault.runs) await saveRun(run as never);
  for (const event of vault.outbox) if (event.op_id) await pushOutbox(event as never);
  for (const row of vault.explains) await saveExplain(row as never);
}

function formProblem(pin: string, username: string, mode: "login" | "signup", invite: string): string {
  if (!/^\d{4}$/.test(pin)) return "PIN is 4 digits.";
  const name = checkName(username);
  if (name) return name;
  if (mode === "signup" && invite && checkInvite(invite)) return checkInvite(invite);
  return "";
}

export async function enterCloud(url: string, username: string, pin: string, mode: "login" | "signup", invite = ""): Promise<{ ok: boolean; message: string }> {
  const problem = formProblem(pin, username, mode, invite);
  if (problem) return { ok: false, message: problem };
  const transport = mockEnabled() ? transportFor() : httpTransport(url && BACKEND_URL.test(url) ? url : getBackendUrl());
  if (!transport) return { ok: false, message: "That backend link is not a cloud script link." };
  const id = mode === "signup" ? await signupUser(transport, username, pin, invite) : await loginUser(transport, username, pin);
  if (!id.ok) return { ok: false, message: id.message };
  const from = cloudUser();
  if (from && from !== id.username) {
    const swapped = swapOwner(readArchives(), from, id.username, await readVault(), defaultProfile());
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(swapped.archives));
    await writeVault(swapped.live);
  }
  remember(mockEnabled() ? "" : url, id);
  return { ok: true, message: "" };
}

export async function refreshIdentity(): Promise<Identity | null> {
  const transport = transportFor();
  const session = cloudSession();
  if (!transport || !session) return null;
  const id = await whoami(transport, session);
  if (!id.ok) {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ROLE_KEY);
    return id;
  }
  localStorage.setItem(USER_KEY, id.username);
  localStorage.setItem(ROLE_KEY, id.role);
  return id;
}

async function authed(action: string, extra: Record<string, unknown>): Promise<Record<string, unknown>> {
  const transport = transportFor();
  const session = cloudSession();
  if (!transport || !session) return { ok: false, error: "bad_session" };
  return callBackend(transport, { action, session, ...extra });
}

export async function cloudUsers(): Promise<{ username: string; role: string; active: boolean }[]> {
  const res = await authed("users_list", {});
  return Array.isArray(res.users) ? (res.users as { username: string; role: string; active: boolean }[]) : [];
}

export async function setUserActive(username: string, active: boolean): Promise<string> {
  const res = await authed("user_active", { username, active });
  return res.ok === true ? "" : messageFor(res);
}

export async function resetUserPin(username: string, pin: string): Promise<string> {
  if (!/^\d{4}$/.test(pin)) return "PIN is 4 digits.";
  const res = await authed("pin_reset", { username, pin });
  return res.ok === true ? "" : messageFor(res);
}

export async function cloudInvite(): Promise<{ code: string; paused: boolean } | null> {
  const res = await authed("invite_get", {});
  if (res.ok !== true) return null;
  return { code: String(res.code ?? ""), paused: res.paused === true };
}

export async function setInvite(code: string): Promise<string> {
  const res = await authed("invite_set", { code });
  return res.ok === true ? "" : messageFor(res);
}

export async function rotateInvite(): Promise<{ code: string; paused: boolean } | null> {
  const res = await authed("invite_rotate", {});
  if (res.ok !== true) return null;
  return { code: String(res.code ?? ""), paused: res.paused === true };
}

export async function pauseInvite(paused: boolean): Promise<string> {
  const res = await authed("invite_pause", { paused });
  return res.ok === true ? "" : messageFor(res);
}

