import type { GamePlugin } from "../types.ts";

export const dropZoneGame: GamePlugin = {
  id: "drop_zone",
  title: "Drop Zone",
  tile: "Short rounds",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. Answer, then move. The path is still home.",
  start: (ctx) => ({ gameId: "drop_zone", kind: "legacy", card: null, pace: ctx.pace.bot("drop_zone", 3000), seen: [] }),
};
