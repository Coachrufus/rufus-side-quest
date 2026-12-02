import type { botPace, paceScript, paceShare } from "../../game/kit/pace.ts";
import type { QuestionService } from "../content/questions.ts";

export interface CoreProgress {
  coreClears: number;
}

export interface GameContext {
  questions: QuestionService;
  pace: {
    script: typeof paceScript;
    bot: typeof botPace;
    share: typeof paceShare;
  };
}

export interface GameRun {
  gameId: string;
  kind: "path" | "legacy";
  card: { id: string; packId: string } | null;
  pace: { qMs: number; gameMs: number; bursts: number; beats: number };
  seen: string[];
}

export interface GamePlugin {
  id: string;
  title: string;
  tile: string;
  unlock: (progress: CoreProgress) => boolean;
  teach: string;
  start: (ctx: GameContext) => GameRun;
}
