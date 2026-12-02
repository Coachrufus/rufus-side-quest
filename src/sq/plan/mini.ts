import type { Plan } from "./types.ts";

function tf(id: string, statement: string, answer: boolean) {
  return {
    version_id: id,
    type: "tf" as const,
    hint: "Read the card again.",
    why: "The card says this is the rule.",
    source_ids: ["src"],
    statement,
    answer,
  };
}

/** A tiny valid world used as the second-plan fixture. */
export function miniPlan(planId: string, version: number, kind: "world" | "review" = "world", parent = ""): Plan {
  const checks = [1, 2, 3, 4].map((n) => ({
    check_id: `${planId}-k${n}`,
    concept: `Idea ${n}`,
    difficulty: n === 4 ? 3 : n === 3 ? 2 : 1,
    card_ids: [`${planId}-c1`],
    versions: [1, 2, 3].map((v) => tf(`${planId}-k${n}v${v}`, `Statement ${n} version ${v} is true.`, v !== 2)),
  }));
  const plan: Plan = {
    schema: "sq-plan/1",
    plan_id: planId,
    plan_version: version,
    kind,
    title: version === 1 ? "Test World" : `Test World ${version}`,
    tagline: "A small second world for the camp.",
    author: "Gandalf",
    created_at: "2026-11-23T00:00:00.000Z",
    review: { intervals_days: [7, 21] },
    theme: { biome: "lab", accent: "teal", emblem: "flask", enemy_names: ["Drip", "Coil", "Wisp"] },
    story: {
      intro: "A side camp opens beside the main road. Learn the four small rules and light the lamp.",
      outro: "The lamp stays lit. This little world can rest.",
    },
    sources: [
      {
        source_id: "src",
        title: "Camp notes",
        publisher: "Lab",
        url: "https://example.com/camp-notes",
        accessed: "2026-11-23",
      },
    ],
    units: [
      {
        unit_id: `${planId}-u`,
        title: "Camp",
        region_name: "Side Camp",
        story_beat: "Four rules keep the lamp burning.",
        levels: [
          {
            level_id: `${planId}-l1`,
            title: "Four rules",
            objective: "Hold the four camp rules.",
            cards: [
              {
                card_id: `${planId}-c1`,
                title: "The lamp",
                body: "The camp lamp stays lit when the four rules are true.",
                visual: { type: "stat", value: "4", label: "Rules" },
                source_ids: ["src"],
              },
            ],
            checks,
          },
        ],
        boss: {
          boss_id: `${planId}-b`,
          name: "Lamp Warden",
          title: "Keeper of the camp",
          intro_line: "Name the four rules or the lamp goes dark.",
          defeat_line: "The lamp holds. The camp is yours.",
          check_ids: checks.map((c) => c.check_id),
          checks: [
            {
              check_id: `${planId}-bk`,
              concept: "Boss rule",
              difficulty: 3,
              card_ids: [`${planId}-c1`],
              versions: [1, 2, 3].map((v) => tf(`${planId}-bkv${v}`, `The warden rule ${v} is true.`, true)),
            },
          ],
        },
      },
    ],
  };
  if (kind === "review") plan.parent_plan_id = parent;
  return plan;
}
