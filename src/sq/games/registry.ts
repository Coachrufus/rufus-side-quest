import { botPace, paceScript, paceShare } from "../../game/kit/pace.ts";
import type { GameContext, GamePlugin } from "./types.ts";
import { pathDefendGame } from "./path_defend/index.ts";
import { dropZoneGame } from "./drop_zone/index.ts";
import { holdLineGame } from "./hold_the_line/index.ts";
import { bossRaidGame } from "./boss_raid/index.ts";
import { pickemGame } from "./pickem/index.ts";
import { quickCheckGame } from "./quick_check/index.ts";
import { idleBaseGame } from "./idle_base/index.ts";

/** One line per game. The shell reads this list and does not keep its own. */
export const GAMES: GamePlugin[] = [
  pathDefendGame,
  dropZoneGame,
  holdLineGame,
  bossRaidGame,
  pickemGame,
  quickCheckGame,
  idleBaseGame,
];

export const LEGACY_IDS = ["drop_zone", "hold_the_line", "boss_raid", "pickem", "quick_check", "idle_base"] as const;

export function gameById(id: string): GamePlugin | undefined {
  return GAMES.find((game) => game.id === id);
}

/** Play Next is always path defend. Legacy games show under More games only after 5 clears. */
export function arcadeListing(coreClears: number): { play: GamePlugin; more: GamePlugin[] } {
  const play = GAMES.find((game) => game.id === "path_defend") ?? GAMES[0]!;
  const more = GAMES.filter((game) => game.id !== play.id && game.unlock({ coreClears }));
  return { play, more };
}

export function paceContext(): GameContext["pace"] {
  return { script: paceScript, bot: botPace, share: paceShare };
}
