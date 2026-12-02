import { useEffect, useRef, useState } from "react";
import { checkInvite, checkName } from "../../sync/client.ts";
import {
  cloudInvite,
  cloudRole,
  cloudSession,
  cloudUrl,
  cloudUser,
  cloudUsers,
  enterCloud,
  mockEnabled,
  pauseInvite,
  refreshIdentity,
  resetBackendUrl,
  resetUserPin,
  rotateInvite,
  saveBackendOverride,
  setInvite,
  setUserActive,
  signOutCloud,
  MOCK_KEY,
} from "../../sync/phone.ts";
import { Toggle } from "./shell.tsx";

export function CloudPanel({
  lastSync,
  syncMsg,
  onSync,
  onRefresh,
}: {
  lastSync: string;
  syncMsg: string;
  onSync: () => void;
  onRefresh: () => Promise<void> | void;
}) {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [invite, setInviteCode] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(() => cloudUser());
  const [role, setRole] = useState(() => cloudRole());
  const [signed, setSigned] = useState(() => !!cloudSession());
  const [mock, setMock] = useState(() => mockEnabled());
  const [sheet, setSheet] = useState<"switch" | "reset" | "off" | "rotate" | null>(null);
  const [users, setUsers] = useState<{ username: string; role: string; active: boolean }[]>([]);
  const [code, setCode] = useState("");
  const [paused, setPaused] = useState(false);
  const [resetFor, setResetFor] = useState("");
  const [resetPin, setResetPin] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [offFor, setOffFor] = useState("");
  const [copied, setCopied] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [custom, setCustom] = useState(() => cloudUrl());
  const [linkNote, setLinkNote] = useState("");
  const screenRef = useRef<HTMLElement | null>(null);
  const noteTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!cloudSession()) return;
    void refreshIdentity().then(async (id) => {
      if (!id?.ok) {
        setSigned(false);
        setUser("");
        setRole("");
        return;
      }
      setSigned(true);
      setUser(id.username);
      setRole(id.role);
      if (id.role === "admin") await loadAdmin();
    });
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  useEffect(() => {
    if (screenRef.current) screenRef.current.scrollTop = 0;
  }, []);

  function reveal(event: { currentTarget: HTMLElement }) {
    event.currentTarget.scrollIntoView({ block: "center" });
  }

  function clearPins() {
    setPin("");
    setConfirm("");
    setResetPin("");
    setResetConfirm("");
  }

  function clearFields() {
    setUsername("");
    setPin("");
    setConfirm("");
    setInviteCode("");
    setResetPin("");
    setResetConfirm("");
  }

  async function loadAdmin() {
    setUsers(await cloudUsers());
    const card = await cloudInvite();
    if (card) {
      setCode(card.code);
      setPaused(card.paused);
    }
  }

  async function submit(nextMode: "login" | "signup") {
    const typed = pin;
    const named = username.trim();
    const typedInvite = invite;
    const again = confirm;
    setError("");
    setNote("");
    if (nextMode === "signup" && typed !== again) {
      setError("Those PINs do not match.");
      clearPins();
      return;
    }
    const nameError = checkName(named);
    if (nameError) {
      setError(nameError);
      clearPins();
      return;
    }
    if (nextMode === "signup" && typedInvite && checkInvite(typedInvite)) {
      setError(checkInvite(typedInvite));
      clearPins();
      return;
    }
    setBusy(true);
    const res = await enterCloud("", named, typed, nextMode, nextMode === "signup" ? typedInvite.trim() : "");
    setBusy(false);
    clearFields();
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setSigned(true);
    setUser(cloudUser());
    setRole(cloudRole());
    setSheet(null);
    if (cloudRole() === "admin") await loadAdmin();
    await onRefresh();
  }

  async function logOut() {
    await signOutCloud();
    setSigned(false);
    setUser("");
    setRole("");
    setSheet(null);
    setNote("");
    clearFields();
    await onRefresh();
  }

  const pinField = (value: string, setValue: (next: string) => void, shown: boolean, label: string, toggle: () => void, hideLabel: string) => {
    const showPin = shown;
    return (
    <label className="sq-field">
      <span>{label}</span>
      <span className="sq-pinrow">
        <input type={showPin ? "text" : "password"} inputMode="numeric" autoComplete="off" maxLength={4} value={value} onFocus={reveal} onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 4))} />
        <button type="button" className="sq-mini sq-press" onClick={toggle}>{hideLabel}</button>
      </span>
    </label>
    );
  };

  return (
    <section className="sq-screen sq-cloud" ref={screenRef}>
      <h1 className="sq-display">Cloud</h1>
      {signed ? (
        <>
          <div className="sq-strip">
            <strong>{user}</strong>
            <span className="sq-chip">{role === "admin" ? "Admin" : "Player"}</span>
          </div>
          {syncMsg ? <p>{syncMsg}</p> : null}
          {error ? <p role="alert" aria-live="assertive">{error}</p> : linkNote ? <p role="status">{linkNote}</p> : null}
          {note ? <p>{note}</p> : null}
          <p className="sq-num">{lastSync ? `Last synced ${lastSync}` : "Not synced yet"}</p>
          <button className="sq-gold sq-press sq-wide" onClick={onSync}>Sync now</button>
          <button className="sq-mini sq-press sq-wide" onClick={() => { setMode("login"); setError(""); clearFields(); setSheet("switch"); }}>Switch account</button>
          <button className="sq-mini sq-press sq-wide" onClick={() => void logOut()}>Log out</button>
          {role === "admin" ? (
            <section>
              <h2>Admin</h2>
              {users.map((row) => (
                <article key={row.username} className="sq-statline">
                  <span>{row.username}</span>
                  <span className="sq-chip">{row.role === "admin" ? "Admin" : "Player"}</span>
                  <span className="sq-chip">{row.active ? "On" : "Off"}</span>
                  {row.username !== user ? (
                    <>
                      <button className="sq-mini sq-press" onClick={() => {
                        if (row.active) {
                          setOffFor(row.username);
                          setError("");
                          setSheet("off");
                          return;
                        }
                        void setUserActive(row.username, true).then(async (msg) => { setError(msg); setUsers(await cloudUsers()); });
                      }}>
                        {row.active ? "Turn off" : "Turn on"}
                      </button>
                      <button className="sq-mini sq-press" onClick={() => { setResetFor(row.username); setResetPin(""); setResetConfirm(""); setError(""); setSheet("reset"); }}>
                        Reset PIN
                      </button>
                    </>
                  ) : null}
                </article>
              ))}
              <h3>Invite</h3>
              <p className="sq-num">{code}</p>
              <div className="sq-chips">
                <button className="sq-mini sq-press" onClick={() => { void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false)); }}>
                  {copied ? "Copied" : "Copy"}
                </button>
                <button className="sq-mini sq-press" onClick={() => { setError(""); setSheet("rotate"); }}>Rotate</button>
                <button className="sq-mini sq-press" onClick={() => void pauseInvite(!paused).then(async (msg) => { setError(msg); const card = await cloudInvite(); if (card) { setCode(card.code); setPaused(card.paused); } })}>
                  {paused ? "Resume" : "Pause"}
                </button>
              </div>
              <label className="sq-field">
                <span>Change invite</span>
                <input value={invite} autoCapitalize="off" onFocus={reveal} onChange={(e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))} />
              </label>
              <button className="sq-mini sq-press" onClick={() => {
                const next = invite;
                const bad = checkInvite(next);
                if (bad) {
                  setError(bad);
                  clearFields();
                  return;
                }
                void setInvite(next).then(async (msg) => {
                  setError(msg);
                  clearFields();
                  const card = await cloudInvite();
                  if (card) setCode(card.code);
                });
              }}>Save invite</button>
            </section>
          ) : null}
        </>
      ) : (
        <>
          <p>Side Quest Cloud ready</p>
          <div className="sq-chip">Not connected</div>
          <div className="sq-pick-row">
            <button className={`sq-mini sq-press ${mode === "login" ? "is-picked" : ""}`} onClick={() => { setMode("login"); setError(""); }}>Log in</button>
            <button className={`sq-mini sq-press ${mode === "signup" ? "is-picked" : ""}`} onClick={() => { setMode("signup"); setError(""); }}>Sign up</button>
          </div>
          {error ? <p role="alert" aria-live="assertive">{error}</p> : linkNote ? <p role="status">{linkNote}</p> : null}
          {import.meta.env.DEV ? (
            <Toggle
              label="Practice cloud"
              on={mock}
              onChange={(next) => {
                setMock(next);
                if (next) localStorage.setItem(MOCK_KEY, "1");
                else localStorage.removeItem(MOCK_KEY);
              }}
            />
          ) : null}
          <label className="sq-field">
            <span>Name</span>
            <input value={username} autoCapitalize="off" onFocus={reveal} onChange={(e) => setUsername(e.target.value.replace(/[^A-Za-z0-9_-]/g, ""))} />
          </label>
          {pinField(pin, setPin, showPin, "PIN", () => setShowPin((v) => !v), showPin ? "Hide" : "Show")}
          {mode === "signup" ? pinField(confirm, setConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show") : null}
          {mode === "signup" ? (
            <label className="sq-field">
              <span>Invite</span>
              <input value={invite} autoCapitalize="off" onFocus={reveal} onChange={(e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))} />
            </label>
          ) : null}
          <button className="sq-gold sq-press sq-wide" disabled={busy} onClick={() => void submit(mode)}>
            {mode === "signup" ? "Sign up" : "Log in"}
          </button>
          <button type="button" className="sq-mini sq-press" onClick={() => setAdvanced((v) => !v)}>Advanced: Server link</button>
          {advanced ? (
            <div className="sq-field">
              <span>Server link</span>
              <input type="url" placeholder="Using the default link" value={custom} autoCapitalize="off" autoCorrect="off" onFocus={reveal} onChange={(e) => setCustom(e.target.value.trim())} />
              <button type="button" className="sq-mini sq-press" onClick={() => {
                const msg = saveBackendOverride(custom);
                if (msg) {
                  setLinkNote("");
                  setError("That link doesn't look right. Check it and try again.");
                  return;
                }
                setError("");
                setCustom(cloudUrl());
              }}>Save link</button>
              <button type="button" className="sq-mini sq-press" onClick={() => {
                resetBackendUrl();
                setCustom("");
                setError("");
                setLinkNote("Reset to default link");
                if (noteTimer.current) window.clearTimeout(noteTimer.current);
                noteTimer.current = window.setTimeout(() => setLinkNote(""), 3000);
              }}>Reset to default</button>
            </div>
          ) : null}
        </>
      )}
      {sheet ? (
        <div className="sq-modal" onClick={(e) => { if (e.target === e.currentTarget) setSheet(null); }}>
          <section className="sq-sheet sq-sheet-fit">
            <button type="button" className="sq-x sq-press" aria-label="Close" onClick={() => setSheet(null)}>X</button>
            {sheet === "switch" ? (
              <>
                <h2>Switch account</h2>
                <p>This phone keeps one player at a time. The other player's progress is parked, not merged.</p>
                <div className="sq-pick-row">
                  <button type="button" className={`sq-mini sq-press ${mode === "login" ? "is-picked" : ""}`} onClick={() => setMode("login")}>Log in</button>
                  <button type="button" className={`sq-mini sq-press ${mode === "signup" ? "is-picked" : ""}`} onClick={() => setMode("signup")}>Sign up</button>
                </div>
                <label className="sq-field">
                  <span>Name</span>
                  <input value={username} onChange={(e) => setUsername(e.target.value.replace(/[^A-Za-z0-9_-]/g, ""))} />
                </label>
                {pinField(pin, setPin, showPin, "PIN", () => setShowPin((v) => !v), showPin ? "Hide" : "Show")}
                {mode === "signup" ? pinField(confirm, setConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show") : null}
                {mode === "signup" ? (
                  <label className="sq-field">
                    <span>Invite</span>
                    <input value={invite} autoCapitalize="off" onFocus={reveal} onChange={(e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))} />
                  </label>
                ) : null}
                <div className="sq-pick-row">
                  <button className="sq-gold sq-press" disabled={busy} onClick={() => void submit("login")}>Log in</button>
                  <button className="sq-mini sq-press" disabled={busy} onClick={() => void submit("signup")}>Sign up</button>
                </div>
              </>
            ) : null}
            {sheet === "reset" ? (
              <>
                <h2>Reset PIN</h2>
                <p>{resetFor}</p>
                {pinField(resetPin, setResetPin, showReset, "New PIN", () => setShowReset((v) => !v), showReset ? "Hide" : "Show")}
                {pinField(resetConfirm, setResetConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show")}
                <button
                  className="sq-gold sq-press sq-wide"
                  onClick={() => {
                    if (resetPin !== resetConfirm) {
                      setError("Those PINs do not match.");
                      setResetPin("");
                      setResetConfirm("");
                      return;
                    }
                    const next = resetPin;
                    const who = resetFor;
                    setResetPin("");
                    setResetConfirm("");
                    void resetUserPin(who, next).then((msg) => {
                      if (msg) setError(msg);
                      else {
                        setError("");
                        setNote(`PIN reset for ${who}. Tell them in person.`);
                        setSheet(null);
                      }
                    });
                  }}
                >
                  Save PIN
                </button>
              </>
            ) : null}
            {sheet === "off" ? (
              <>
                <h2>{users.find((row) => row.username === offFor)?.active ? "Turn off" : "Turn on"} {offFor}?</h2>
                <p>Nothing is sent until you confirm.</p>
                <button className="sq-gold sq-press" onClick={() => {
                  const row = users.find((item) => item.username === offFor);
                  const next = row ? !row.active : false;
                  setSheet(null);
                  void setUserActive(offFor, next).then(async (msg) => { setError(msg); setUsers(await cloudUsers()); });
                }}>Confirm</button>
              </>
            ) : null}
            {sheet === "rotate" ? (
              <>
                <h2>Rotate the invite?</h2>
                <p>Nothing is sent until you confirm.</p>
                <button className="sq-gold sq-press" onClick={() => {
                  setSheet(null);
                  void rotateInvite().then((card) => { if (card) { setCode(card.code); setPaused(card.paused); } });
                }}>Confirm</button>
              </>
            ) : null}
            {error ? <p role="alert" aria-live="assertive">{error}</p> : null}
            <button className="sq-mini sq-press" onClick={() => setSheet(null)}>Cancel</button>
          </section>
        </div>
      ) : null}
    </section>
  );
}
