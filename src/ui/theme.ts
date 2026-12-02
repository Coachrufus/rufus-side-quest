/** Action Toon tokens. The only file that hard-codes a color. */

export const COLORS = {
  navy: "#0B1630",
  panel: "#16244A",
  edge: "#22335F",
  yellow: "#FFD60A",
  cyan: "#2EC5FF",
  hot: "#FF4D4D",
  green: "#22D36B",
  white: "#FFFFFF",
  secondary: "#C9D3F0",
  muted: "#8FA3D9",
  ink: "#05070F",
  sand: "#E4C07A",
  cream: "#FFF4DE",
  coral: "#FF6B57",
} as const;

export const WORLD_ACCENTS: Record<string, string> = {
  ember: "#FF7A2F",
  teal: "#18B6A4",
  violet: "#7B5CFF",
  gold: "#FFC531",
  lime: "#8FD14F",
  sky: "#36B8F5",
  rose: "#FF5C8A",
};

export interface ContrastPair {
  name: string;
  fg: string;
  bg: string;
  /** True when the text is 24px+ or 18.66px+ bold, so 3:1 is enough. */
  large?: boolean;
}

export const PAIRS: ContrastPair[] = [
  { name: "white on navy", fg: COLORS.white, bg: COLORS.navy },
  { name: "white on panel", fg: COLORS.white, bg: COLORS.panel },
  { name: "secondary on panel", fg: COLORS.secondary, bg: COLORS.panel },
  { name: "muted on panel", fg: COLORS.muted, bg: COLORS.panel },
  { name: "navy on yellow", fg: COLORS.navy, bg: COLORS.yellow },
  { name: "navy on green", fg: COLORS.navy, bg: COLORS.green },
  { name: "cyan on navy", fg: COLORS.cyan, bg: COLORS.navy },
  { name: "hot on navy", fg: COLORS.hot, bg: COLORS.navy, large: true },
  { name: "white on edge", fg: COLORS.white, bg: COLORS.edge },
  { name: "yellow on navy", fg: COLORS.yellow, bg: COLORS.navy, large: true },
];

function channel(hex: string, index: number): number {
  const h = hex.replace("#", "");
  const n = parseInt(h.slice(index * 2, index * 2 + 2), 16) / 255;
  return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

export function contrast(fg: string, bg: string): number {
  const L = (hex: string) => 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
  const a = L(fg);
  const b = L(bg);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pairOk(pair: ContrastPair): boolean {
  const ratio = contrast(pair.fg, pair.bg);
  return ratio >= (pair.large ? 3 : 4.5);
}

export function accentHex(name: string): string {
  return WORLD_ACCENTS[name] ?? WORLD_ACCENTS.ember!;
}

/** Emblem fill only. Darken toward navy if it would fail as a large label on navy. */
export function accentSafe(name: string): string {
  const hex = accentHex(name);
  if (contrast(hex, COLORS.navy) >= 3) return hex;
  return COLORS.cyan;
}

export function rootCss(): string {
  const c = COLORS;
  return `:root{--sq-top:calc(env(safe-area-inset-top, 0px) + 56px);--sq-navy:${c.navy};--sq-panel:${c.panel};--sq-edge:${c.edge};--sq-yellow:${c.yellow};--sq-cyan:${c.cyan};--sq-hot:${c.hot};--sq-green:${c.green};--sq-white:${c.white};--sq-secondary:${c.secondary};--sq-muted:${c.muted};--sq-ink:${c.ink};--sq-sand:${c.sand};--sq-cream:${c.cream};--sq-coral:${c.coral};--sq-teal:${accentHex("teal")};--sq-skew:-8deg;--sq-title-skew:-6deg;--sq-radius:12px;--sq-shadow:4px 4px 0 var(--sq-ink);--sq-outline:3px solid var(--sq-ink);--sq-press:160ms;--sq-enter:220ms;--sq-font:ui-rounded,"SF Pro Rounded",-apple-system,system-ui,sans-serif;}`;
}
