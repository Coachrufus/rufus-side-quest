import type { GamePlugin } from "../types.ts";

export const quickCheckGame: GamePlugin = {
  id: "quick_check",
  title: "Quick Check",
  tile: "Three cards",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. Three short checks, then you are done.",
  start: (ctx) => ({ gameId: "quick_check", kind: "legacy", card: null, pace: ctx.pace.bot("drop_zone", 3000), seen: [] }),
};
