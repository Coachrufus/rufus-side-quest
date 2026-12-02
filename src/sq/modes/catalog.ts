export type ModeStatus = "ready" | "soon";
export type ModeScope = "level" | "unit" | "world" | "boss";

export interface ModeDefinition {
  id: string;
  name: string;
  tagline: string;
  emblem: string;
  status: ModeStatus;
  scopes: ModeScope[];
  usesExplain: boolean;
  minPlayerLevel: number;
  /** Set only when a playable component exists. */
  component: string | null;
  resultFields: string[];
  lockNote: string;
}

export const MODES: ModeDefinition[] = [
  {
    id: "drop_zone",
    name: "Drop Zone",
    tagline: "Short rounds. Right answers hit hard.",
    emblem: "drop",
    status: "ready",
    scopes: ["level", "unit", "world"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: "DropZone",
    resultFields: ["result", "accuracy", "best_combo", "damage", "fastest", "answered", "waves", "xp", "coins", "rank", "missed"],
    lockNote: "",
  },
  {
    id: "hold_the_line",
    name: "Hold the Line",
    tagline: "Build towers. Answers fire overdrive.",
    emblem: "shield",
    status: "ready",
    scopes: ["level", "unit"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: "HoldLine",
    resultFields: ["result", "waves", "lives", "accuracy", "best_combo", "towers", "overdrives", "leaks", "score", "xp", "coins", "rank", "wave_scores", "missed"],
    lockNote: "",
  },
  {
    id: "boss_raid",
    name: "Boss Raid",
    tagline: "One boss. No second chances.",
    emblem: "crown",
    status: "ready",
    scopes: ["boss", "unit"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: "BossRaid",
    resultFields: ["result", "time", "accuracy", "parries", "best_combo", "damage", "rank", "missed"],
    lockNote: "",
  },
  {
    id: "pickem",
    name: "Pick'em",
    tagline: "Call it before the clock.",
    emblem: "chart",
    status: "ready",
    scopes: ["level", "unit", "world"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: "Pickem",
    resultFields: ["result", "accuracy", "score", "coins", "hit_rate", "calibration"],
    lockNote: "",
  },
  {
    id: "idle_base",
    name: "Idle Base",
    tagline: "A camp that studies while you rest.",
    emblem: "camp",
    status: "ready",
    scopes: ["world"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: "IdleBase",
    resultFields: ["result", "score"],
    lockNote: "",
  },
  {
    id: "card_battle",
    name: "Card Battle",
    tagline: "Play your notes as cards.",
    emblem: "scroll",
    status: "soon",
    scopes: ["level"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: null,
    resultFields: ["result", "score"],
    lockNote: "On the roadmap",
  },
  {
    id: "escape_room",
    name: "Escape Room",
    tagline: "Locks open when the facts do.",
    emblem: "key",
    status: "soon",
    scopes: ["level"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: null,
    resultFields: ["result", "score"],
    lockNote: "On the roadmap",
  },
  {
    id: "block_blast",
    name: "Block Blast",
    tagline: "Clear blocks with clean answers.",
    emblem: "bolt",
    status: "soon",
    scopes: ["level"],
    usesExplain: false,
    minPlayerLevel: 1,
    component: null,
    resultFields: ["result", "score"],
    lockNote: "On the roadmap",
  },
];

export function modeById(id: string): ModeDefinition | undefined {
  return MODES.find((m) => m.id === id);
}
