import type { MockPlan } from "./mockBackend.ts";

const plan = {"schema":"sq-plan/1","plan_id":"test-world","plan_version":1,"kind":"world","title":"Test World","tagline":"A small second world for the camp.","author":"Gandalf","created_at":"2026-11-23T00:00:00.000Z","review":{"intervals_days":[7,21]},"theme":{"biome":"lab","accent":"teal","emblem":"flask","enemy_names":["Drip","Coil","Wisp"]},"story":{"intro":"A side camp opens beside the main road. Learn the four small rules and light the lamp.","outro":"The lamp stays lit. This little world can rest."},"sources":[{"source_id":"src","title":"Camp notes","publisher":"Lab","url":"https://example.com/camp-notes","accessed":"2026-11-23"}],"units":[{"unit_id":"test-world-u","title":"Camp","region_name":"Side Camp","story_beat":"Four rules keep the lamp burning.","levels":[{"level_id":"test-world-l1","title":"Four rules","objective":"Hold the four camp rules.","cards":[{"card_id":"test-world-c1","title":"The lamp","body":"The camp lamp stays lit when the four rules are true.","visual":{"type":"stat","value":"4","label":"Rules"},"source_ids":["src"]}],"checks":[{"check_id":"test-world-k1","concept":"Idea 1","difficulty":1,"card_ids":["test-world-c1"],"versions":[{"version_id":"test-world-k1v1","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 1 version 1 is true.","answer":true},{"version_id":"test-world-k1v2","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 1 version 2 is true.","answer":false},{"version_id":"test-world-k1v3","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 1 version 3 is true.","answer":true}]},{"check_id":"test-world-k2","concept":"Idea 2","difficulty":1,"card_ids":["test-world-c1"],"versions":[{"version_id":"test-world-k2v1","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 2 version 1 is true.","answer":true},{"version_id":"test-world-k2v2","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 2 version 2 is true.","answer":false},{"version_id":"test-world-k2v3","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 2 version 3 is true.","answer":true}]},{"check_id":"test-world-k3","concept":"Idea 3","difficulty":2,"card_ids":["test-world-c1"],"versions":[{"version_id":"test-world-k3v1","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 3 version 1 is true.","answer":true},{"version_id":"test-world-k3v2","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 3 version 2 is true.","answer":false},{"version_id":"test-world-k3v3","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 3 version 3 is true.","answer":true}]},{"check_id":"test-world-k4","concept":"Idea 4","difficulty":3,"card_ids":["test-world-c1"],"versions":[{"version_id":"test-world-k4v1","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 4 version 1 is true.","answer":true},{"version_id":"test-world-k4v2","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 4 version 2 is true.","answer":false},{"version_id":"test-world-k4v3","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"Statement 4 version 3 is true.","answer":true}]}]}],"boss":{"boss_id":"test-world-b","name":"Lamp Warden","title":"Keeper of the camp","intro_line":"Name the four rules or the lamp goes dark.","defeat_line":"The lamp holds. The camp is yours.","check_ids":["test-world-k1","test-world-k2","test-world-k3","test-world-k4"],"checks":[{"check_id":"test-world-bk","concept":"Boss rule","difficulty":3,"card_ids":["test-world-c1"],"versions":[{"version_id":"test-world-bkv1","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"The warden rule 1 is true.","answer":true},{"version_id":"test-world-bkv2","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"The warden rule 2 is true.","answer":true},{"version_id":"test-world-bkv3","type":"tf","hint":"Read the card again.","why":"The card says this is the rule.","source_ids":["src"],"statement":"The warden rule 3 is true.","answer":true}]}]}}]} as MockPlan["plan"];

export function practicePlans(): MockPlan[] {
  const row = plan as {
    plan_id: string;
    plan_version: number;
    title: string;
    tagline: string;
    kind: string;
    theme: { emblem: string; accent: string };
    units: { levels: unknown[] }[];
  };
  return [{
    plan_id: row.plan_id,
    plan_version: row.plan_version,
    updated_at: "2026-11-23T00:00:00.000Z",
    title: row.title,
    tagline: row.tagline,
    kind: row.kind,
    emblem: row.theme.emblem,
    accent: row.theme.accent,
    units: row.units.length,
    levels: row.units.reduce((n, unit) => n + unit.levels.length, 0),
    plan,
    valid: true,
  }];
}
