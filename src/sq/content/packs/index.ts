/** Bundled curriculum. Add a pack by dropping one sq-plan/1 file in this folder and one line here. */
export interface PackEntry {
  planId: string;
  file: string;
}

export const PACK_INDEX: PackEntry[] = [
  { planId: "how-engines-work", file: "how-engines-work.v1.sq.json" },
];

/** Raw plan JSON, filled by the app loader and by tests. Games never read these files. */
export const PACK_SOURCES: unknown[] = [];
