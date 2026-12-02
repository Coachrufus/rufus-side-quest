export interface MockPlan {
  plan_id: string;
  plan_version: number;
  updated_at: string;
  title: string;
  tagline: string;
  kind: string;
  parent_plan_id?: string;
  emblem: string;
  accent: string;
  units: number;
  levels: number;
  plan: unknown;
  valid: boolean;
}

export interface MockExplain {
  op_id: string;
  check_id: string;
  version_id: string;
  grade: "got_it" | "partly" | "not_yet";
  feedback: string;
  graded_at: string;
}

export interface MockOptions {
  pin?: string;
  configured?: boolean;
  busyTimes?: number;
  plans?: MockPlan[];
  skipped?: { name: string; reason: string }[];
  rejectOpIds?: string[];
  explains?: MockExplain[];
  save?: { rev: number; updated_at: string; device: string; data: string } | null;
}

type Body = Record<string, unknown>;
type Role = "admin" | "player";
interface MockUser {
  username: string;
  pin: string;
  role: Role;
  active: boolean;
}

export function createMockBackend(opts: MockOptions = {}) {
  const pin = opts.pin ?? "";
  let configured = opts.configured !== false;
  let session = "";
  let tries = 0;
  let locked = false;
  let busyLeft = opts.busyTimes ?? 0;
  const plans = (opts.plans ?? []).map((p) => ({ ...p }));
  const skipped = opts.skipped ?? [];
  const accepted = new Set<string>();
  const reject = new Set(opts.rejectOpIds ?? []);
  const explains = opts.explains ?? [];
  let save = opts.save ? { ...opts.save } : null;
  const calls: Body[] = [];
  const users: MockUser[] = [];
  const sessions = new Map<string, string>();
  let invitePaused = false;
  let inviteN = 0;
  let invite = roll();

  function roll(): string {
    inviteN += 1;
    return `i${inviteN}${Math.random().toString(36).slice(2, 7)}`;
  }

  function who(body: Body): { username: string; role: Role } | null {
    const token = String(body.session ?? "");
    if (!token) return null;
    const name = sessions.get(token);
    if (name) {
      if (name === "owner") return { username: "owner", role: "admin" };
      const user = users.find((row) => row.username === name);
      if (!user || !user.active) return null;
      return { username: user.username, role: user.role };
    }
    if (token === session && session) return { username: "owner", role: "admin" };
    return null;
  }

  function openSession(username: string): Body {
    const user = users.find((row) => row.username === username);
    session = `sess-${username}-${sessions.size + 1}`;
    sessions.set(session, username);
    return { ok: true, session, username, role: user?.role ?? "player" };
  }

  function handle(body: Body): Body {
    calls.push(body);
    if (busyLeft > 0) {
      busyLeft -= 1;
      return { ok: false, error: "busy_try_again", retry_after_ms: 0 };
    }
    if (!configured) return { ok: false, error: "not_configured" };
    const action = String(body.action ?? "");
    if (action === "signup") {
      const username = String(body.username ?? "");
      const nextPin = String(body.pin ?? "");
      if (!/^[A-Za-z0-9_-]{3,24}$/.test(username)) return { ok: false, error: "bad_name" };
      if (!/^\d{4}$/.test(nextPin)) return { ok: false, error: "bad_pin_format" };
      if (users.some((row) => row.username.toLowerCase() === username.toLowerCase())) return { ok: false, error: "taken" };
      if (users.length > 0) {
        if (invitePaused) return { ok: false, error: "paused" };
        if (String(body.invite ?? "") !== invite) return { ok: false, error: "bad_invite" };
      }
      const role: Role = users.length === 0 ? "admin" : "player";
      users.push({ username, pin: nextPin, role, active: true });
      return openSession(username);
    }
    if (action === "login") {
      if (locked) return { ok: false, error: "locked" };
      if (typeof body.username === "string" && body.username) {
        const user = users.find((row) => row.username.toLowerCase() === String(body.username).toLowerCase());
        if (!user || user.pin !== body.pin) {
          tries += 1;
          if (tries >= 5) {
            locked = true;
            return { ok: false, error: "locked" };
          }
          return { ok: false, error: "bad_pin", tries_left: 5 - tries };
        }
        if (!user.active) return { ok: false, error: "off" };
        tries = 0;
        return openSession(user.username);
      }
      if (body.pin !== pin) {
        tries += 1;
        if (tries >= 5) {
          locked = true;
          return { ok: false, error: "locked" };
        }
        return { ok: false, error: "bad_pin", tries_left: 5 - tries };
      }
      tries = 0;
      session = "sess-mock-token";
      return { ok: true, session, username: "owner", role: "admin" };
    }
    const actor = who(body);
    if (!actor) return { ok: false, error: "bad_session" };
    if (action === "logout") {
      session = "";
      return { ok: true };
    }
    if (action === "whoami") return { ok: true, username: actor.username, role: actor.role };
    if (action === "users_list" || action === "user_active" || action === "pin_reset" || action === "invite_get" || action === "invite_set" || action === "invite_rotate" || action === "invite_pause") {
      if (actor.role !== "admin") return { ok: false, error: "not_admin" };
      if (action === "users_list") {
        return { ok: true, users: users.map((row) => ({ username: row.username, role: row.role, active: row.active })) };
      }
      if (action === "user_active") {
        if (String(body.username) === actor.username) return { ok: false, error: "self" };
        const user = users.find((row) => row.username === body.username);
        if (!user) return { ok: false, error: "missing" };
        user.active = body.active === true;
        return { ok: true };
      }
      if (action === "pin_reset") {
        if (String(body.username) === actor.username) return { ok: false, error: "self" };
        const user = users.find((row) => row.username === body.username);
        if (!user) return { ok: false, error: "missing" };
        if (!/^\d{4}$/.test(String(body.pin ?? ""))) return { ok: false, error: "bad_pin_format" };
        user.pin = String(body.pin);
        return { ok: true };
      }
      if (action === "invite_get") return { ok: true, code: invite, paused: invitePaused };
      if (action === "invite_set") {
        const code = String(body.code ?? "");
        if (!/^[A-Za-z0-9-]{6,32}$/.test(code)) return { ok: false, error: "bad_invite" };
        invite = code;
        return { ok: true, code: invite, paused: invitePaused };
      }
      if (action === "invite_rotate") {
        invite = roll();
        return { ok: true, code: invite, paused: invitePaused };
      }
      invitePaused = body.paused === true;
      return { ok: true, code: invite, paused: invitePaused };
    }
    if (action === "plans_list") {
      return {
        ok: true,
        plans: plans.map((p) => ({
          plan_id: p.plan_id,
          plan_version: p.plan_version,
          updated_at: p.updated_at,
          title: p.title,
          tagline: p.tagline,
          kind: p.kind,
          parent_plan_id: p.parent_plan_id ?? "",
          emblem: p.emblem,
          accent: p.accent,
          units: p.units,
          levels: p.levels,
        })),
        skipped,
      };
    }
    if (action === "plan_get") {
      const row = plans.find((p) => p.plan_id === body.plan_id);
      if (!row) return { ok: false, error: "missing" };
      if (body.have_version === row.plan_version && body.have_updated_at === row.updated_at) {
        return { ok: true, not_modified: true };
      }
      return { ok: true, plan: row.plan, plan_version: row.plan_version, updated_at: row.updated_at };
    }
    if (action === "progress_push") {
      const events = Array.isArray(body.events) ? (body.events as Body[]) : [];
      const acceptedIds: string[] = [];
      const duplicates: string[] = [];
      const rejected: { op_id: string; error: string }[] = [];
      for (const event of events.slice(0, 100)) {
        const op = String(event.op_id ?? "");
        if (!op) {
          rejected.push({ op_id: "", error: "missing op_id" });
          continue;
        }
        if (reject.has(op)) {
          rejected.push({ op_id: op, error: "rejected by sheet" });
          continue;
        }
        if (accepted.has(op)) duplicates.push(op);
        else {
          accepted.add(op);
          acceptedIds.push(op);
        }
      }
      return { ok: true, accepted: acceptedIds, duplicates, rejected };
    }
    if (action === "explain_results") {
      const ids = Array.isArray(body.op_ids) ? (body.op_ids as string[]) : null;
      const results = explains.filter((row) => !ids || ids.includes(row.op_id));
      return { ok: true, results };
    }
    if (action === "save_get") {
      if (!save) return { ok: true, exists: false };
      return { ok: true, exists: true, rev: save.rev, updated_at: save.updated_at, device: save.device, data: save.data };
    }
    if (action === "save_put") {
      const data = String(body.data ?? "");
      if (data.length > 180000) return { ok: false, error: "too_big" };
      const base = Number(body.base_rev ?? 0);
      const serverRev = save?.rev ?? 0;
      if (save && base !== serverRev && body.force !== true) {
        return { ok: false, error: "conflict", server_rev: serverRev };
      }
      const rev = serverRev + 1;
      save = { rev, updated_at: new Date().toISOString(), device: String(body.device ?? ""), data };
      return { ok: true, rev };
    }
    return { ok: false, error: "unknown_action" };
  }

  return {
    calls,
    handle,
    setConfigured(next: boolean) {
      configured = next;
    },
    lock() {
      locked = true;
    },
  };
}
