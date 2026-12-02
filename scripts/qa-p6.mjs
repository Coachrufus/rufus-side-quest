import playwright from "playwright";
import { mkdirSync, readFileSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });
const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const tfMap = new Map();
const mcMap = new Map();
const fillMap = new Map();
const orderMap = new Map();
const matchMap = new Map();
(function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "tf" && node.statement) tfMap.set(String(node.statement).trim(), !!node.answer);
  if (node.type === "mc" && node.prompt && Array.isArray(node.choices)) mcMap.set(String(node.prompt).trim(), String(node.choices[node.answer] ?? ""));
  if (node.type === "fill" && node.prompt) fillMap.set(String(node.prompt).trim(), String(node.answer ?? node.accept?.[0] ?? ""));
  if (node.type === "order" && node.prompt && Array.isArray(node.items_in_order)) orderMap.set(String(node.prompt).trim(), node.items_in_order.map(String));
  if (node.type === "match" && node.prompt && Array.isArray(node.pairs)) matchMap.set(String(node.prompt).trim(), node.pairs);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") walk(value);
  }
})(plan);

const blocked = [];
const browser = await playwright.chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  timezoneId: "America/Chicago",
  deviceScaleFactor: 1,
});
await context.addInitScript(() => {
  const profile = {
    sound: false,
    haptics: false,
    reduceMotion: false,
    callsign: "CoachRufus",
    level: 3,
    xp: 10,
    coins: 20,
    streak: 1,
    lastPlayDate: "2026-11-22",
    seenIntro: { "how-engines-work": true },
    seenBeats: {},
    seenOutro: {},
    lastHero: "vex",
    lastMain: "damage_boost",
    lastBackup: "more_time",
    lastPlanId: "how-engines-work",
    bossesBeaten: {},
    totals: { runs: 0, wins: 0, answered: 0, correct: 0 },
    gear: { id: "scope", rarity: "rare" },
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 },
    reviews: {},
  };
  localStorage.setItem("sq.v1.profile", JSON.stringify(profile));
  localStorage.setItem("sq.v1.settings", JSON.stringify({ sound: false, haptics: false, reduceMotion: false, callsign: "CoachRufus" }));
});
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) {
    blocked.push(url);
    return route.abort();
  }
  return route.continue();
});
const page = await context.newPage();
page.setDefaultTimeout(8000);
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

async function shot(name) {
  await page.screenshot({ path: `/workspace/screenshots/${name}.png` });
  console.log("shot", name);
}

async function skipBrief() {
  const skip = page.getByRole("button", { name: "Skip" });
  if (await skip.count()) await skip.click();
}

async function textOf(locator) {
  if (!(await locator.count())) return "";
  return ((await locator.first().innerText()) || "").replace(/\s+/g, " ").trim();
}

async function answer(forceWrong = false) {
  const coach = page.locator(".sq-coach");
  if (await coach.count()) await coach.click().catch(() => {});
  const statement = await textOf(page.locator(".sq-tf-card"));
  if (statement && tfMap.has(statement)) {
    const want = forceWrong ? !tfMap.get(statement) : tfMap.get(statement);
    await page.getByRole("button", { name: want ? "True" : "False", exact: true }).click();
    return "tf";
  }
  const prompt = await textOf(page.locator(".sq-prompt"));
  if (prompt && orderMap.has(prompt)) {
    const desired = orderMap.get(prompt);
    for (let i = 0; i < desired.length; i++) {
      const rows = page.locator(".sq-order-row");
      const n = await rows.count();
      const current = [];
      for (let j = 0; j < n; j++) {
        const text = ((await rows.nth(j).innerText()) || "").replace(/^\d+/, "").replace(/\s+/g, " ").trim();
        current.push(text);
      }
      if (current[i] === desired[i]) continue;
      const from = current.indexOf(desired[i]);
      if (from < 0) break;
      await rows.nth(from).click();
      await rows.nth(i).click();
      await page.waitForTimeout(40);
    }
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count()) await lock.click();
    return "order";
  }
  if (prompt && matchMap.has(prompt)) {
    for (const pair of matchMap.get(prompt)) {
      const left = page.getByRole("button", { name: pair.left, exact: true });
      if (await left.count()) await left.first().click();
      const right = page.getByRole("button", { name: pair.right, exact: true });
      if (await right.count()) await right.first().click();
    }
    return "match";
  }
  let fillWord = prompt && fillMap.has(prompt) ? fillMap.get(prompt) : "";
  if (!fillWord && prompt) {
    for (const [full, word] of fillMap) {
      const [before, after = ""] = full.split("___");
      if (prompt.includes(before.trim()) && (!after.trim() || prompt.includes(after.trim()))) {
        fillWord = word;
        break;
      }
    }
  }
  if (fillWord) {
    const tile = page.getByRole("button", { name: fillWord, exact: true });
    if (await tile.count()) await tile.first().click();
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count() && (await lock.isEnabled())) await lock.click();
    return "fill";
  }
  if (prompt && mcMap.has(prompt)) {
    const right = mcMap.get(prompt);
    const tiles = page.locator(".sq-mc .sq-tile");
    const n = await tiles.count();
    if (forceWrong) {
      for (let i = 0; i < n; i++) {
        const text = ((await tiles.nth(i).innerText()) || "").trim();
        if (text !== right) {
          await tiles.nth(i).click();
          return "mc-wrong";
        }
      }
    }
    const hit = page.getByRole("button", { name: right, exact: true });
    if (await hit.count()) {
      await hit.first().click();
      return "mc";
    }
  }
  const trueBtn = page.getByRole("button", { name: "True", exact: true });
  if (await trueBtn.count()) {
    await trueBtn.click();
    return "guess-tf";
  }
  const tile = page.locator(".sq-mc .sq-tile, .sq-bank .sq-tile").first();
  if (await tile.count()) {
    await tile.click();
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count() && (await lock.isEnabled())) await lock.click();
    return "guess";
  }
  return "none";
}

async function layout(tag) {
  const box = await page.evaluate(() => {
    const r = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    };
    return {
      vw: innerWidth,
      vh: innerHeight,
      arena: r(".sq-arena"),
      panel: r(".sq-qwrap"),
      quit: r(".sq-back-match"),
      hud: r(".sq-hud-in"),
      ult: r("[data-qa=ult]"),
      send: r("[data-qa=send-wave]"),
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      top: getComputedStyle(document.documentElement).getPropertyValue("--sq-top").trim(),
    };
  });
  console.log("layout", tag, JSON.stringify(box));
  return box;
}

async function openDrop() {
  await page.getByRole("button", { name: "Drop Zone", exact: true }).click();
  await page.waitForTimeout(400);
  await skipBrief();
}

async function backToArcade() {
  const tab = page.locator(".sq-tabs button", { hasText: "Arcade" });
  if (await tab.count()) {
    await tab.click();
    return;
  }
  const map = page.getByRole("button", { name: "Map", exact: true });
  if (await map.count()) await map.first().click();
  await page.waitForTimeout(250);
  if (await tab.count()) await tab.click();
}

async function openHold() {
  await page.getByRole("button", { name: "Hold the Line", exact: true }).click();
  await page.waitForTimeout(400);
  await skipBrief();
}

async function playDrop(tag) {
  await openDrop();
  await layout(`drop-open-${tag}`);
  const start = Date.now();
  let burst = false;
  let beat = false;
  let card = false;
  let ult = false;
  let framesStarted = false;
  while (Date.now() - start < 100000) {
    if (await page.locator("[data-qa=results-medal], .sq-replay").count()) break;
    if (await page.locator("[data-qa=contract]").count()) {
      await shot(`dz-contract-${tag}`);
      await page.locator("[data-qa=contract] button").first().click();
      await page.waitForTimeout(200);
      continue;
    }
    if (await page.locator("[data-qa=extract-card]").count()) {
      if (!card) {
        await shot(`dz-extract-${tag}`);
        card = true;
        await layout(`drop-card-${tag}`);
      }
      const label = (await page.locator("[data-qa=ult]").getAttribute("aria-label")) || "";
      if (!ult && label.includes("100")) {
        await page.locator("[data-qa=ult]").click();
        await page.waitForTimeout(200);
        await shot(`dz-ult-${tag}`);
        ult = true;
      }
      if (ult || Date.now() - start > 70000) {
        await page.locator("[data-qa=extract]").click();
        break;
      }
      await page.locator("[data-qa=push]").click();
      await page.waitForTimeout(200);
      continue;
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator("[data-qa=beat]").count()) {
      if (!beat) {
        await shot(`dz-beat-${tag}`);
        beat = true;
        await layout(`drop-beat-${tag}`);
      }
      if (!framesStarted && tag === "390") {
        framesStarted = true;
        await page.evaluate(() => {
          window.__frames = [];
          let last = performance.now();
          const t0 = last;
          const loop = (now) => {
            window.__frames.push(now - last);
            last = now;
            if (now - t0 < 10000) requestAnimationFrame(loop);
            else window.__framesDone = true;
          };
          requestAnimationFrame(loop);
        });
      }
      const crate = page.locator("[data-qa=crate]");
      if (await crate.count()) await crate.first().click().catch(() => {});
      const dash = page.locator("[data-qa=dash]");
      if (await dash.count()) await dash.click().catch(() => {});
      const mark = page.locator("[data-qa=target]");
      if (await mark.count()) await mark.click().catch(() => {});
      await page.waitForTimeout(400);
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      if (!burst) {
        await shot(`dz-burst-${tag}`);
        burst = true;
        await layout(`drop-burst-${tag}`);
      }
      await page.waitForTimeout(3000);
      const label = (await page.locator("[data-qa=ult]").getAttribute("aria-label")) || "";
      if (!ult && label.includes("100")) {
        await page.locator("[data-qa=ult]").click();
        await page.waitForTimeout(250);
        await shot(`dz-ult-${tag}`);
        ult = true;
      }
      await answer();
      await page.waitForTimeout(200);
      continue;
    }
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(600);
  await shot(`dz-results-${tag}`);
  console.log("drop done", tag, "ult", ult, "burst", burst, "beat", beat, "card", card, "ms", Date.now() - start);
}

async function playHold(tag, untilWave, chaseEmp = false) {
  await openHold();
  await layout(`hold-open-${tag}`);
  const start = Date.now();
  let radial = false;
  let incoming = false;
  let jam = false;
  let over = false;
  let emp = false;
  let missed = false;
  let logged2 = false;
  let bought = 1;
  while (Date.now() - start < (chaseEmp ? 210000 : 90000)) {
    if (await page.locator(".sq-replay, [data-qa=results-medal]").count()) break;
    if (chaseEmp && emp) break;
    const wave = await page.locator("[data-qa=hold-line]").getAttribute("data-wave").catch(() => "0");
    const scrap = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap").catch(() => "");
    if (wave === "2" && !logged2) {
      console.log("wave2 scrap", tag, scrap);
      logged2 = true;
    }
    if (!incoming && (await page.locator("[data-qa=incoming]").count())) {
      await shot(`hl-incoming-${tag}`);
      incoming = true;
    }
    if (!jam && (await page.locator("[data-qa=jam]").count())) {
      await shot(`hl-jam-${tag}`);
      jam = true;
    }
    if (!over && (await page.locator("[data-qa=overdrive]").count())) {
      await shot(`hl-overdrive-${tag}`);
      over = true;
    }
    if (!emp && (await page.locator("[data-qa=emp]").count())) {
      await shot(`hl-emp-${tag}`);
      emp = true;
      if (chaseEmp) {
        await page.waitForTimeout(700);
        break;
      }
    }
    if (!radial && (await page.locator(".sq-pad-on").count())) {
      await page.locator(".sq-pad-on").first().click();
      await page.waitForTimeout(200);
      if (await page.locator("[data-qa=radial]").count()) {
        await shot(`hl-radial-${tag}`);
        radial = true;
        const bubble = await page.evaluate(() => {
          const el = document.querySelector("[data-qa=radial] .sq-bubble");
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top) };
        });
        console.log("bubble", tag, JSON.stringify(bubble));
        const buy = page.locator("[data-qa=radial] .sq-bubble").first();
        if (await buy.count() && (await buy.isEnabled())) await buy.click();
      }
    }
    if (chaseEmp && radial && Number(scrap) >= 15 && (await page.locator("[data-qa=command]").count()) && !(await page.locator("[data-qa=radial]").count())) {
      const pads = page.locator(".sq-pad-on");
      const n = await pads.count();
      if (n && bought < 6) {
        await pads.nth(Math.min(bought, n - 1)).click();
        await page.waitForTimeout(120);
        const buy = page.locator("[data-qa=radial] .sq-bubble").first();
        if (await buy.count() && (await buy.isEnabled())) {
          await buy.click();
          bought += 1;
        } else {
          await page.locator("canvas.sq-board").click({ position: { x: 8, y: 8 } }).catch(() => {});
        }
      }
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card").count()) {
      for (let i = 0; i < 6; i++) {
        await page.waitForTimeout(500);
        if (!emp && (await page.locator("[data-qa=emp]").count())) {
          await shot(`hl-emp-${tag}`);
          emp = true;
        }
      }
      const duringWave = Number(wave) >= 1;
      if (duringWave && !missed) {
        missed = true;
        await answer(true);
      } else await answer(false);
      await page.waitForTimeout(150);
      const pips = ((await page.getByLabel("Overdrive pips").textContent().catch(() => "")) || "").trim();
      if (!over && pips && pips !== "0/3") {
        await page.locator(".sq-pad-on").first().click();
        await page.waitForTimeout(250);
        if (await page.locator("[data-qa=overdrive]").count()) {
          await shot(`hl-overdrive-${tag}`);
          over = true;
        }
        if (await page.locator("[data-qa=radial]").count()) {
          await page.locator("canvas.sq-board").click({ position: { x: 8, y: 8 } }).catch(() => {});
        }
      }
      continue;
    }
    if (!chaseEmp && Number(wave) >= untilWave && (await page.locator("[data-qa=command]").count())) {
      await page.waitForTimeout(4200);
      await layout(`hold-send-${tag}`);
      await page.getByRole("button", { name: "Quit" }).click();
      await page.getByRole("button", { name: "Leave" }).click();
      break;
    }
    await page.waitForTimeout(250);
  }
  if (chaseEmp && emp) {
    await page.getByRole("button", { name: "Quit" }).click().catch(() => {});
    await page.getByRole("button", { name: "Leave" }).click().catch(() => {});
  }
  await page.waitForTimeout(500);
  await shot(`hl-results-${tag}`);
  console.log("hold done", tag, { radial, incoming, jam, over, emp, ms: Date.now() - start });
}

const onlyBoss = process.argv.includes("boss");
if (!onlyBoss) {
await page.addStyleTag({ content: "body::before{content:'';position:fixed;left:0;right:0;top:0;height:56px;pointer-events:none;z-index:80;background:rgba(20,33,61,.2)}" }).catch(() => {});
await page.goto("http://127.0.0.1:8081/", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await shot("arcade-390");
await page.getByRole("button", { name: "Me" }).click();
await page.waitForTimeout(400);
await shot("me-390");
await page.getByRole("button", { name: "Gear up" }).click();
await page.waitForTimeout(300);
await shot("loadout-390");
await page.getByRole("button", { name: "Done" }).click();
await page.getByRole("button", { name: "Map" }).click();
await page.waitForTimeout(400);
await shot("map-390");
await page.getByRole("button", { name: "Arcade" }).click();
await page.waitForTimeout(300);

await playDrop("390");
const frames = await page.evaluate(() => {
  const list = (window.__frames || []).slice().sort((a, b) => a - b);
  if (!list.length) return null;
  const mid = list[Math.floor(list.length / 2)];
  const p95 = list[Math.min(list.length - 1, Math.floor(list.length * 0.95))];
  return { n: list.length, median: Math.round(mid * 10) / 10, p95: Math.round(p95 * 10) / 10, done: !!window.__framesDone };
});
console.log("frames", JSON.stringify(frames));

await backToArcade();
await page.waitForTimeout(300);
await playHold("390", 2);

await page.setViewportSize({ width: 375, height: 667 });
await backToArcade();
await page.waitForTimeout(400);
await playDrop("375");
await backToArcade();
await page.waitForTimeout(300);
await playHold("375", 2);
}

await page.setViewportSize({ width: 375, height: 667 });
if (onlyBoss) {
  await page.goto("http://127.0.0.1:8081/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
}
await backToArcade();
await page.waitForTimeout(300);
await playHold("boss", 99, true);

if (!onlyBoss) {
await backToArcade();
await page.getByRole("button", { name: "Boss Raid", exact: true }).click();
await page.waitForTimeout(800);
await skipBrief();
await page.getByRole("button", { name: "Quit" }).click().catch(() => {});
await page.getByRole("button", { name: "Leave" }).click().catch(() => {});
await page.waitForTimeout(400);
await shot("boss-results");
}

const runs = await page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("sidequest");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const tx = db.transaction("runs", "readonly");
  const all = await new Promise((resolve, reject) => {
    const req = tx.objectStore("runs").getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return all.map((row) => ({
    mode: row.mode,
    result: row.result,
    score: row.score,
    note: row.note,
    medalRank: row.medalRank,
    pace: row.pace,
    zone: row.zoneReached,
    waves: row.waves,
  }));
});
console.log("runs", JSON.stringify(runs, null, 2));
console.log("blocked", blocked.length);
console.log("errors", errors.slice(0, 12));
await browser.close();
