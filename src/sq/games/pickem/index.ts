import type { GamePlugin } from "../types.ts";

export const pickemGame: GamePlugin = {
  id: "pickem",
  title: "Pick'em",
  tile: "Call it",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. Call the answer before you lock it in.",
  start: (ctx) => ({ gameId: "pickem", kind: "legacy", card: null, pace: ctx.pace.bot("drop_zone", 3000), seen: [] }),
};
