import type { GamePlugin } from "../types.ts";

export const idleBaseGame: GamePlugin = {
  id: "idle_base",
  title: "Idle Base",
  tile: "Rest camp",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. A camp that studies while you rest.",
  start: (ctx) => ({ gameId: "idle_base", kind: "legacy", card: null, pace: ctx.pace.bot("drop_zone", 3000), seen: [] }),
};
