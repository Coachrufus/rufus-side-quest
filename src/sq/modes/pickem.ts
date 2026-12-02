export type Confidence = 1 | 2 | 3;

export const PAYOUT: Record<Confidence, { win: number; loss: number }> = {
  1: { win: 10, loss: 5 },
  2: { win: 20, loss: 15 },
  3: { win: 30, loss: 30 },
};

export const PRACTICE_UNDER = 30;

export interface SlipLeg {
  correct: boolean;
  confidence: Confidence;
}

export interface SlipSettle {
  practice: boolean;
  parlay: boolean;
  winnings: number;
  losses: number;
  profit: number;
  coins: number;
  score: number;
}

/** Practice chips under 30 coins: the slip does not change the coin balance. Otherwise coins never drop below 0. */
export function settleSlip(legs: SlipLeg[], coins: number): SlipSettle {
  const practice = coins < PRACTICE_UNDER;
  let winnings = 0;
  let losses = 0;
  for (const leg of legs) {
    const row = PAYOUT[leg.confidence];
    if (leg.correct) winnings += row.win;
    else losses += row.loss;
  }
  const parlay = legs.length >= 5 && legs.every((l) => l.correct);
  if (parlay) winnings = Math.round(winnings * 1.5);
  const profit = practice ? 0 : winnings - losses;
  const next = practice ? coins : Math.max(0, coins + profit);
  return {
    practice,
    parlay,
    winnings,
    losses,
    profit: practice ? 0 : next - coins,
    coins: next,
    score: Math.max(0, practice ? 0 : next - coins),
  };
}

export interface Calibration {
  lean: number;
  solid: number;
  lock: number;
  counts: { lean: number; solid: number; lock: number };
  line: string;
}

function rate(legs: SlipLeg[], confidence: Confidence): { rate: number; n: number } {
  const rows = legs.filter((l) => l.confidence === confidence);
  if (!rows.length) return { rate: 0, n: 0 };
  return { rate: rows.filter((l) => l.correct).length / rows.length, n: rows.length };
}

/** Highest hit rate wins. Ties prefer Lock, then Solid, then Lean. */
export function calibration(legs: SlipLeg[]): Calibration {
  const lean = rate(legs, 1);
  const solid = rate(legs, 2);
  const lock = rate(legs, 3);
  const bands: { name: "Leans" | "Solids" | "Locks"; rate: number; n: number; trust: string }[] = [
    { name: "Locks", rate: lock.rate, n: lock.n, trust: "Trust them." },
    { name: "Solids", rate: solid.rate, n: solid.n, trust: "Stay with them." },
    { name: "Leans", rate: lean.rate, n: lean.n, trust: "The big calls are shakier." },
  ];
  const live = bands.filter((b) => b.n > 0);
  live.sort((a, b) => b.rate - a.rate);
  const best = live[0];
  const line = best ? `Your ${best.name} hit ${Math.round(best.rate * 100)}%. ${best.trust}` : "No settled picks yet.";
  return {
    lean: lean.rate,
    solid: solid.rate,
    lock: lock.rate,
    counts: { lean: lean.n, solid: solid.n, lock: lock.n },
    line,
  };
}
