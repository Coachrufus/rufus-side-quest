export interface ModalQueue<T> {
  current: T | null;
  rest: T[];
}

export function emptyQueue<T>(): ModalQueue<T> {
  return { current: null, rest: [] };
}

export function pushModal<T>(queue: ModalQueue<T>, item: T): ModalQueue<T> {
  if (!queue.current) return { current: item, rest: queue.rest };
  return { current: queue.current, rest: [...queue.rest, item] };
}

export function closeModal<T>(queue: ModalQueue<T>): ModalQueue<T> {
  const [next, ...rest] = queue.rest;
  return { current: next ?? null, rest };
}

export function openCount<T>(queue: ModalQueue<T>): number {
  return queue.current ? 1 : 0;
}

/** Boss win, chest, and region intro are one sequence, never stacked. */
export function bossPresentation(opts: { chest: boolean; region: boolean }): string[] {
  const steps = ["beat"];
  if (opts.chest) steps.push("chest");
  if (opts.region) steps.push("region");
  return steps;
}

export function playSequence<T>(items: T[]): T[] {
  let queue = emptyQueue<T>();
  for (const item of items) queue = pushModal(queue, item);
  const seen: T[] = [];
  while (queue.current) {
    if (openCount(queue) !== 1) break;
    seen.push(queue.current);
    queue = closeModal(queue);
  }
  return seen;
}
