/** Park one player and restore another. Never adds their coins, runs, or outbox together. */

export interface OwnerVault<T = unknown> {
  profile: T;
  progress: unknown[];
  runs: unknown[];
  outbox: { op_id: string }[];
  explains: unknown[];
}

export function emptyVault<T>(profile: T): OwnerVault<T> {
  return { profile, progress: [], runs: [], outbox: [], explains: [] };
}

export function swapOwner<T>(
  archives: Record<string, OwnerVault<T>>,
  from: string,
  to: string,
  live: OwnerVault<T>,
  fresh: T,
): { archives: Record<string, OwnerVault<T>>; live: OwnerVault<T> } {
  const next = { ...archives, [from]: live };
  const parked = next[to];
  return { archives: next, live: parked ?? emptyVault(fresh) };
}
