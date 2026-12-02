import type { Version } from "../plan/types.ts";

export type Response =
  | { type: "mc"; index: number }
  | { type: "tf"; value: boolean }
  | { type: "order"; order: string[] }
  | { type: "match"; pairs: { left: string; right: string }[] }
  | { type: "fill"; text: string }
  | { type: "explain"; text: string };

export function normalizeFill(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

export function grade(version: Version, response: Response): { correct: boolean } {
  if (version.type === "mc" && response.type === "mc") {
    return { correct: response.index === version.answer };
  }
  if (version.type === "tf" && response.type === "tf") {
    return { correct: response.value === version.answer };
  }
  if (version.type === "order" && response.type === "order") {
    const expect = version.items_in_order ?? [];
    if (response.order.length !== expect.length) return { correct: false };
    for (let i = 0; i < expect.length; i++) {
      if (response.order[i] !== expect[i]) return { correct: false };
    }
    return { correct: true };
  }
  if (version.type === "match" && response.type === "match") {
    const expect = version.pairs ?? [];
    if (response.pairs.length !== expect.length) return { correct: false };
    const map = new Map(expect.map((p) => [p.left, p.right]));
    const seen = new Set<string>();
    for (const p of response.pairs) {
      if (seen.has(p.left)) return { correct: false };
      seen.add(p.left);
      if (map.get(p.left) !== p.right) return { correct: false };
    }
    return { correct: seen.size === expect.length };
  }
  if (version.type === "fill" && response.type === "fill") {
    const got = normalizeFill(response.text);
    const accepted = [version.answer, ...(version.accept ?? [])].filter((a): a is string => typeof a === "string");
    return { correct: accepted.some((a) => normalizeFill(a) === got) };
  }
  return { correct: false };
}
