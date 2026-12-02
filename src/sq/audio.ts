let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean): void {
  enabled = on;
}

export function unlockSound(): void {
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
}

export function blip(kind: "ok" | "bad" | "tap" | "go"): void {
  if (!enabled || !ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "square";
  o.connect(g);
  g.connect(ctx.destination);
  const now = ctx.currentTime;
  const start = kind === "ok" ? 620 : kind === "bad" ? 160 : kind === "go" ? 480 : 360;
  o.frequency.setValueAtTime(start, now);
  if (kind === "ok") o.frequency.exponentialRampToValueAtTime(920, now + 0.1);
  if (kind === "bad") o.frequency.exponentialRampToValueAtTime(90, now + 0.12);
  g.gain.setValueAtTime(0.045, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  o.start(now);
  o.stop(now + 0.17);
}

export function buzz(ms: number, haptics: boolean): void {
  if (!haptics) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
  const label = document.getElementById("sq-haptic-label");
  if (label) label.click();
}

export type CueName = "place" | "thock" | "rise" | "buzz" | "chime" | "win" | "lose" | "shot" | "slip" | "wave" | "go" | "pick" | "streak" | "speed" | "spend" | "ink";

function note(channel: "cue" | "haptic", value: string): void {
  const key = channel === "cue" ? "__sqCue" : "__sqHaptic";
  const host = window as unknown as Record<string, string[] | undefined>;
  const prev = host[key] ?? [];
  host[key] = [...prev, value].slice(-16);
}

/** Local oscillator only. Silent when Sound is off. */
export function cue(kind: CueName): void {
  if (!enabled || !ctx) {
    note("cue", "off");
    return;
  }
  note("cue", kind);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = kind === "thock" || kind === "buzz" || kind === "lose" ? "sine" : "triangle";
  o.connect(g);
  g.connect(ctx.destination);
  const now = ctx.currentTime;
  const table: Record<CueName, [number, number, number]> = {
    place: [520, 700, 0.09],
    thock: [210, 90, 0.07],
    rise: [540, 920, 0.16],
    buzz: [150, 70, 0.14],
    chime: [660, 990, 0.22],
    win: [523, 784, 0.28],
    lose: [196, 90, 0.32],
    shot: [740, 420, 0.12],
    slip: [180, 60, 0.2],
    wave: [480, 760, 0.18],
    go: [420, 640, 0.1],
    pick: [560, 820, 0.14],
    streak: [640, 880, 0.12],
    speed: [480, 720, 0.08],
    spend: [500, 680, 0.12],
    ink: [420, 640, 0.1],
  };
  const [from, to, dur] = table[kind];
  o.frequency.setValueAtTime(from, now);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, to), now + dur * 0.85);
  g.gain.setValueAtTime(0.04, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.start(now);
  o.stop(now + dur + 0.02);
}

/** Silent when Haptics is off. Patterns are a single pulse or light-medium-heavy steps. */
export function feel(pattern: number | number[], haptics: boolean, name: string): void {
  if (!haptics) {
    note("haptic", `off:${name}`);
    return;
  }
  note("haptic", `on:${name}`);
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
  const label = document.getElementById("sq-haptic-label");
  if (label) label.click();
}
