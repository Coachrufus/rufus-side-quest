import playwright from "playwright";
import { mkdirSync, readFileSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });
const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const levelIds = plan.units.flatMap((unit) => unit.levels.map((level) => level.level_id));
const tf = new Map();
const mc = new Map();
const fill = new Map();
(function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "tf" && node.statement) tf.set(String(node.statement).trim(), !!node.answer);
  if (node.type === "mc" && node.prompt && Array.isArray(node.choices)) mc.set(String(node.prompt).trim(), String(node.choices[node.answer] ?? ""));
  if (node.type === "fill" && node.prompt) fill.set(String(node.prompt).trim(), String(node.answer ?? node.accept?.[0] ?? ""));
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") walk(value);
  }
})(plan);

const blocked = [];
const browser = await playwright.chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const context = await browser.newContext({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
  timezoneId: "America/Chicago",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
});
await context.addInitScript((ids) => {
  localStorage.setItem("sq.v1.profile", JSON.stringify({
    sound: false, haptics: false, reduceMotion: true, callsign: "CoachRufus", level: 1, xp: 10, coins: 20, streak: 1,
    lastPlayDate: "2026-11-22", seenIntro: { "how-engines-work": true }, seenBeats: {}, seenOutro: {},
    lastHero: "vex", lastMain: "damage_boost", lastBackup: "more_time", lastPlanId: "how-engines-work",
    bossesBeaten: {}, totals: { runs: 0, wins: 0, answered: 0, correct: 0 },
    gear: { id: "battery", rarity: "rare" },
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 }, reviews: {},
  }));
  localStorage.setItem("sq.v1.settings", JSON.stringify({ sound: false, haptics: false, reduceMotion: true, callsign: "CoachRufus" }));
  localStorage.setItem("sq.v1.ui.briefed", JSON.stringify(ids));
}, levelIds);
await context.route("**/*", (route) => {
  const url = route.request().url();
  if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) {
    blocked.push(url);
    return route.abort();
  }
  return route.continue();
});
const page = await context.newPage();
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));

async function shot(name) {
  await page.screenshot({ path: `/workspace/screenshots/${name}.png` });
  console.log("shot", name);
}
async function box(sel) {
  return page.evaluate((sel) => {
    const many = (q) => [...document.querySelectorAll(q)].map((el) => {
      const b = el.getBoundingClientRect();
      return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160), disabled: !!el.disabled };
    });
    const one = (q) => many(q)[0] || null;
    const hit = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      const found = document.elementFromPoint(x, y);
      return { x: Math.round(x), y: Math.round(y), text: found ? (found.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80) : "", cls: found ? String(found.className).slice(0, 80) : "" };
    };
    const play = document.querySelector(".sq-hub .sq-hero-tile");
    const modes = [...document.querySelectorAll(".sq-hub .sq-mode")].slice(0, 2);
    return {
      tag: sel, vw: innerWidth, vh: innerHeight,
      scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth,
      scrollTop: document.scrollingElement ? document.scrollingElement.scrollTop : 0,
      quit: one(".sq-back-match"), quitHit: hit(document.querySelector(".sq-back-match")),
      hud: one(".sq-hud-in"), arena: one(".sq-arena"), send: one("[data-qa=send-wave]"),
      next: one("[data-qa=results-next]"), replay: one("[data-qa=results-replay]"),
      nextHit: hit(document.querySelector("[data-qa=results-next]")),
      replayHit: hit(document.querySelector("[data-qa=results-replay]")),
      tabs: one(".sq-tabs"),
      play: one(".sq-hub .sq-hero-tile"), playHit: hit(play),
      modes: modes.map((el) => ({ ...(() => { const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), text: (el.innerText || "").replace(/\s+/g, " ").trim() }; })(), hit: hit(el) })),
      jam: one("[data-qa=jam]"), over: one("[data-qa=overdrive]"),
      bubbles: many("[data-qa=radial] .sq-bubble"),
      heroes: many(".sq-hero-row > button"),
      gear: [...document.querySelectorAll(".sq-sheet p, .sq-panel p")].map((el) => (el.innerText || "").trim()).filter(Boolean),
    };
  }, sel);
}
async function log(tag) {
  const data = await box(tag);
  console.log("M", tag, JSON.stringify(data));
  return data;
}
async function answer(wrong) {
  const statement = ((await page.locator(".sq-tf-card, .sq-statement").first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
  if (statement && tf.has(statement)) {
    const want = wrong ? !tf.get(statement) : tf.get(statement);
    await page.getByRole("button", { name: want ? "True" : "False", exact: true }).click();
    return "tf";
  }
  const prompt = ((await page.locator(".sq-prompt").first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
  if (prompt && mc.has(prompt)) {
    const right = mc.get(prompt);
    if (wrong) {
      const tiles = page.locator(".sq-mc .sq-tile");
      const n = await tiles.count();
      for (let i = 0; i < n; i++) {
        const text = ((await tiles.nth(i).innerText()) || "").trim();
        if (text && text !== right) {
          await tiles.nth(i).click();
          return "mc-w";
        }
      }
    }
    await page.getByRole("button", { name: right, exact: true }).first().click();
    return "mc";
  }
  let word = fill.get(prompt) || "";
  if (!word && prompt) {
    for (const [full, w] of fill) {
      const [before, after = ""] = full.split("___");
      if (prompt.includes(before.trim()) && (!after.trim() || prompt.includes(after.trim()))) word = w;
    }
  }
  if (word) {
    const bank = page.locator(".sq-bank .sq-tile");
    const n = await bank.count();
    for (let i = 0; i < n; i++) {
      const text = ((await bank.nth(i).innerText()) || "").trim();
      if (wrong ? text !== word : text === word) {
        await bank.nth(i).click();
        break;
      }
    }
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count()) {
      for (let i = 0; i < 8 && !(await lock.isEnabled()); i++) await page.waitForTimeout(80);
      if (await lock.isEnabled()) await lock.click();
    }
    return "fill";
  }
  const t = page.getByRole("button", { name: "True", exact: true });
  if (await t.count()) {
    await page.getByRole("button", { name: wrong ? "False" : "True", exact: true }).click();
    return "guess";
  }
  return "none";
}
async function leave() {
  await page.getByRole("button", { name: "Quit" }).click();
  await page.getByRole("button", { name: "Leave" }).click();
  await page.waitForTimeout(600);
}
async function arcade() {
  const tab = page.locator(".sq-tabs button", { hasText: "Arcade" });
  if (await tab.count()) await tab.click();
  await page.waitForTimeout(350);
}
async function newest(mode) {
  return page.evaluate(async (mode) => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("sidequest");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const rows = await new Promise((resolve, reject) => {
      const req = db.transaction("runs", "readonly").objectStore("runs").getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    const list = rows.filter((row) => !mode || row.mode === mode).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const row = list[0];
    if (!row) return null;
    const pace = row.pace || {};
    const share = pace.qMs + pace.gameMs > 0 ? pace.qMs / (pace.qMs + pace.gameMs) : 0;
    return { mode: row.mode, result: row.result, note: row.note, pace, share: Math.round(share * 1000) / 1000 };
  }, mode);
}

async function playDrop(tag) {
  await page.getByRole("button", { name: "Drop Zone", exact: true }).click();
  await page.waitForTimeout(400);
  const start = Date.now();
  let hud = false;
  let n = 0;
  while (Date.now() - start < 120000) {
    if (await page.locator("[data-qa=results-next]").count()) break;
    if (await page.locator("[data-qa=contract]").count()) {
      await page.locator("[data-qa=contract] button").first().click();
      continue;
    }
    if (await page.locator("[data-qa=extract-card]").count()) {
      if (tag === "375") await log("extract-375");
      await page.locator("[data-qa=push]").click();
      await page.waitForTimeout(100);
      continue;
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.waitForTimeout(500);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator("[data-qa=beat]").count()) {
      await page.locator("[data-qa=crate], [data-qa=dash], [data-qa=target]").first().click({ timeout: 300 }).catch(() => {});
      await page.waitForTimeout(200);
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      if (!hud) {
        await log(`drop-hud-${tag}`);
        await shot(`dz-hud-${tag}`);
        hud = true;
      }
      await page.waitForTimeout(3000);
      const kind = await answer(n === 2);
      console.log("drop-a", tag, n, kind);
      n += 1;
      await page.waitForTimeout(100);
      continue;
    }
    await page.waitForTimeout(150);
  }
  await log(`drop-results-${tag}`);
  await shot(`dz-results-${tag}`);
  console.log("drop-pace", tag, JSON.stringify(await newest("drop_zone")));
  await arcade();
}

async function playHold(tag) {
  await page.getByRole("button", { name: "Hold the Line", exact: true }).click();
  await page.waitForTimeout(400);
  const start = Date.now();
  let hud = false;
  let radial = false;
  let waved = false;
  let n = 0;
  let wave2 = "";
  while (Date.now() - start < 140000) {
    if (await page.locator("[data-qa=results-next]").count()) break;
    const beats = Number(await page.locator("[data-qa=hold-line]").getAttribute("data-beats").catch(() => "0"));
    const wave = await page.locator("[data-qa=hold-line]").getAttribute("data-wave").catch(() => "0");
    const scrap = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap").catch(() => "");
    if (wave === "2" && !wave2) {
      wave2 = scrap;
      console.log("wave2", tag, scrap);
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      if (await page.locator("[data-qa=jam]").count()) {
        await log(`jam-${tag}`);
        await shot(`hl-jam-${tag}`);
      }
      await page.waitForTimeout(600);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      if (!hud) {
        await log(`hold-hud-${tag}`);
        await shot(`hl-hud-${tag}`);
        if (await page.locator("[data-qa=send-wave]").count()) await log(`send-${tag}`);
        hud = true;
      }
      await page.waitForTimeout(3000);
      const kind = await answer(n === 1 || n === 6);
      console.log("hold-a", tag, n, kind, "wave", wave, "beats", beats);
      n += 1;
      continue;
    }
    if (await page.locator("[data-qa=command]").count()) {
      if (!radial) {
        const pads = page.locator(".sq-pad-on");
        const count = await pads.count();
        let best = 0;
        let bestX = -1;
        for (let i = 0; i < count; i++) {
          const x = (await pads.nth(i).boundingBox())?.x ?? 0;
          if (x > bestX) {
            bestX = x;
            best = i;
          }
        }
        await pads.nth(best).click();
        await page.waitForTimeout(200);
        await log(`radial-${tag}`);
        await shot(`hl-radial-${tag}`);
        radial = true;
        await page.locator("canvas.sq-board").click({ position: { x: 6, y: 6 } }).catch(() => {});
      }
      if (!waved && Number(wave) >= 1 && n >= 1) {
        await shot(`hl-wave-${tag}`);
        waved = true;
      }
      if (beats >= 8) {
        await page.waitForTimeout(6600);
        await leave();
        break;
      }
      await page.waitForTimeout(250);
      continue;
    }
    await page.waitForTimeout(150);
  }
  if (await page.locator("[data-qa=results-next]").count()) {
    await log(`hold-results-${tag}`);
    await shot(`hl-results-${tag}`);
  }
  console.log("hold-pace", tag, JSON.stringify(await newest("hold_the_line")), "wave2", wave2);
  await arcade();
}

await page.addStyleTag({ content: "body::before{content:'';position:fixed;left:0;right:0;top:0;height:56px;pointer-events:none;z-index:80;background:rgba(20,33,61,.35)}" });
await page.goto("http://127.0.0.1:8081/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await log("arcade-844");
await shot("arcade-844");

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await log("arcade-390");
await shot("arcade-390");
await playHold("390");

await page.setViewportSize({ width: 375, height: 667 });
await page.waitForTimeout(300);
await log("arcade-375");
await shot("arcade-375");
await page.getByRole("button", { name: "Me" }).click();
await page.waitForTimeout(250);
await page.getByRole("button", { name: "Gear up" }).click();
await page.waitForTimeout(250);
await log("loadout-375");
await shot("loadout-375");
await page.getByRole("button", { name: "Done" }).click();
await arcade();
await playDrop("375");
await playHold("375");

await page.setViewportSize({ width: 844, height: 390 });
await page.waitForTimeout(250);
await page.getByRole("button", { name: "Drop Zone", exact: true }).click();
await page.waitForTimeout(500);
await log("drop-hud-844");
await shot("dz-hud-844");
await leave();
await log("drop-results-844");
await shot("dz-results-844");
await arcade();
await page.getByRole("button", { name: "Hold the Line", exact: true }).click();
await page.waitForTimeout(500);
await log("hold-hud-844");
await shot("hl-hud-844");
await leave();
await log("hold-results-844");
await shot("hl-results-844");

console.log("blocked", blocked.length);
console.log("errors", errors.slice(0, 8));
await browser.close();
