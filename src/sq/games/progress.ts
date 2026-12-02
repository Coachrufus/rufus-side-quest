export const CORE_KEY = "sq.v1.ui.coreClears";
export const TAUGHT_KEY = "sq.v1.ui.taught";

export function readCoreClears(): number {
  try {
    const n = Number(localStorage.getItem(CORE_KEY) || "0");
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.floor(n);
  } catch {
    return 0;
  }
}

export function writeCoreClears(n: number): void {
  localStorage.setItem(CORE_KEY, String(Math.max(0, Math.floor(n))));
}

export function readTaught(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(TAUGHT_KEY) || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function markTaught(id: string): string[] {
  const next = readTaught();
  if (!next.includes(id)) next.push(id);
  localStorage.setItem(TAUGHT_KEY, JSON.stringify(next));
  return next;
}
