import type { GamePlugin } from "../types.ts";

export const holdLineGame: GamePlugin = {
  id: "hold_the_line",
  title: "Hold the Line",
  tile: "Tower line",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. Build, then answer. Not the first path.",
  start: (ctx) => ({ gameId: "hold_the_line", kind: "legacy", card: null, pace: ctx.pace.bot("hold_the_line", 3000), seen: [] }),
};
