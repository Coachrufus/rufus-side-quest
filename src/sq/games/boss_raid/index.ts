import type { GamePlugin } from "../types.ts";

export const bossRaidGame: GamePlugin = {
  id: "boss_raid",
  title: "Boss Raid",
  tile: "One boss",
  unlock: ({ coreClears }) => coreClears >= 5,
  teach: "Extra game. One boss, no second chance. Finish the path first.",
  start: (ctx) => ({ gameId: "boss_raid", kind: "legacy", card: null, pace: ctx.pace.bot("drop_zone", 3000), seen: [] }),
};
