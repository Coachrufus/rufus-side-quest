import { botPace } from "../../../game/kit/pace.ts";
import type { GamePlugin } from "../types.ts";

export const pathDefendGame: GamePlugin = {
  id: "path_defend",
  title: "Path",
  tile: "Hold the path",
  unlock: () => true,
  teach: "Place one tower. Answer to power it. Keep three hearts.",
  start(ctx) {
    const card = ctx.questions.next("mc") ?? ctx.questions.next("any");
    return {
      gameId: "path_defend",
      kind: "path",
      card: card ? { id: card.id, packId: card.packId } : null,
      pace: botPace("path_defend", 3000),
      seen: ctx.questions.seen(),
    };
  },
};
