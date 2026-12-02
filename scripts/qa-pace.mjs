import playwright from "playwright";
import { readFileSync } from "node:fs";

const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const levelIds = plan.units.flatMap((u) => u.levels.map((l) => l.level_id));
const tf = new Map();
const mc = new Map();
const fill = new Map();
const order = new Map();
const match = new Map();
(function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "tf" && node.statement) tf.set(String(node.statement).trim(), !!node.answer);
  if (node.type === "mc" && node.prompt && Array.isArray(node.choices)) mc.set(String(node.prompt).trim(), String(node.choices[node.answer] ?? ""));
  if (node.type === "fill" && node.prompt) fill.set(String(node.prompt).trim(), String(node.answer ?? node.accept?.[0] ?? ""));
  if (node.type === "order" && node.prompt && Array.isArray(node.items_in_order)) order.set(String(node.prompt).trim(), node.items_in_order.map(String));
  if (node.type === "match" && node.prompt && Array.isArray(node.pairs)) match.set(String(node.prompt).trim(), node.pairs);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") walk(value);
  }
})(plan);

const blocked = [];
const browser = await playwright.chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
  timezoneId: "America/Chicago",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
});
await context.addInitScript((ids) => {
  localStorage.setItem("sq.v1.profile", JSON.stringify({
    sound: false, haptics: false, reduceMotion: true, callsign: "CoachRufus", level: 1, xp: 4, coins: 0, streak: 1,
    lastPlayDate: "2026-11-22", seenIntro: { "how-engines-work": true }, seenBeats: {}, seenOutro: {},
    lastHero: "vex", lastMain: "damage_boost", lastBackup: "more_time", lastPlanId: "how-engines-work",
    bossesBeaten: {}, totals: { runs: 0, wins: 0, answered: 0, correct: 0 }, gear: null,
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
page.setDefaultTimeout(8000);

async function text(sel) {
  const loc = page.locator(sel).first();
  if (!(await loc.count())) return "";
  return ((await loc.innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
}
async function answer(wrong) {
  const statement = await text(".sq-tf-card, .sq-statement");
  if (statement && tf.has(statement)) {
    const want = wrong ? !tf.get(statement) : tf.get(statement);
    await page.getByRole("button", { name: want ? "True" : "False", exact: true }).click();
    return "tf";
  }
  const prompt = await text(".sq-prompt");
  if (prompt && order.has(prompt) && !wrong) {
    const desired = order.get(prompt);
    for (let i = 0; i < desired.length; i++) {
      const rows = page.locator(".sq-order-row");
      const n = await rows.count();
      const current = [];
      for (let j = 0; j < n; j++) current.push(((await rows.nth(j).innerText()) || "").replace(/^\d+/, "").replace(/\s+/g, " ").trim());
      if (current[i] === desired[i]) continue;
      const from = current.indexOf(desired[i]);
      if (from < 0) break;
      await rows.nth(from).click();
      await rows.nth(i).click();
    }
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count()) await lock.click({ timeout: 1500 }).catch(() => {});
    return "order";
  }
  if (prompt && match.has(prompt) && !wrong) {
    for (const pair of match.get(prompt)) {
      const left = page.getByRole("button", { name: pair.left, exact: true });
      if (await left.count()) await left.first().click();
      const right = page.getByRole("button", { name: pair.right, exact: true });
      if (await right.count()) await right.first().click();
    }
    return "match";
  }
  if (prompt && mc.has(prompt)) {
    const right = mc.get(prompt);
    if (wrong) {
      const tiles = page.locator(".sq-mc .sq-tile");
      const n = await tiles.count();
      for (let i = 0; i < n; i++) {
        const label = ((await tiles.nth(i).innerText()) || "").trim();
        if (label && label !== right) {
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
      const label = ((await bank.nth(i).innerText()) || "").trim();
      if (wrong ? label !== word : label === word) {
        await bank.nth(i).click();
        break;
      }
    }
    const lock = page.getByRole("button", { name: "Lock in" });
    for (let i = 0; i < 8 && (await lock.count()) && !(await lock.isEnabled().catch(() => false)); i++) await page.waitForTimeout(40);
    if (await lock.count()) await lock.click({ timeout: 1500 }).catch(() => {});
    return "fill";
  }
  const tile = page.locator(".sq-mc .sq-tile, .sq-bank .sq-tile, .sq-order-row").first();
  if (await tile.count()) {
    await tile.click();
    const lock = page.getByRole("button", { name: "Lock in" });
    if (await lock.count()) await lock.click({ timeout: 1200 }).catch(() => {});
    return "fallback";
  }
  return "none";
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
    const row = rows.filter((item) => item.mode === mode).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
    if (!row) return null;
    const pace = row.pace || {};
    const share = pace.qMs + pace.gameMs > 0 ? pace.qMs / (pace.qMs + pace.gameMs) : 0;
    return { mode: row.mode, result: row.result, note: row.note, pace, share: Math.round(share * 1000) / 1000 };
  }, mode);
}
async function arcade() {
  const tab = page.locator(".sq-tabs button", { hasText: "Arcade" });
  if (await tab.count()) await tab.click();
  await page.waitForTimeout(250);
}
async function leave() {
  await page.getByRole("button", { name: "Quit" }).click();
  await page.getByRole("button", { name: "Leave" }).click();
  await page.waitForTimeout(400);
}

async function playDrop(tag) {
  await page.setViewportSize(tag === "375" ? { width: 375, height: 667 } : { width: 390, height: 844 });
  await arcade();
  await page.getByRole("button", { name: "Drop Zone", exact: true }).click();
  await page.waitForTimeout(300);
  const start = Date.now();
  let n = 0;
  while (Date.now() - start < 100000) {
    if (await page.locator("[data-qa=results-next]").count()) break;
    if (await page.locator("[data-qa=contract]").count()) {
      await page.locator("[data-qa=contract] button").first().click();
      continue;
    }
    if (await page.locator("[data-qa=extract-card]").count()) {
      const wide = await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth);
      console.log("extract-fit", tag, wide);
      await page.locator("[data-qa=push]").click();
      continue;
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.waitForTimeout(400);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator("[data-qa=beat]").count()) {
      await page.locator("[data-qa=crate], [data-qa=dash], [data-qa=target]").first().click({ timeout: 250 }).catch(() => {});
      await page.waitForTimeout(200);
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      await page.waitForTimeout(3000);
      const kind = await answer(n === 3).catch(() => "err");
      console.log("d", tag, n, kind);
      n += 1;
      continue;
    }
    await page.waitForTimeout(120);
  }
  console.log("drop-pace", tag, JSON.stringify(await newest("drop_zone")));
  await arcade();
}

async function playHold(tag) {
  await page.setViewportSize(tag === "375" ? { width: 375, height: 667 } : { width: 390, height: 844 });
  await arcade();
  await page.getByRole("button", { name: "Hold the Line", exact: true }).click();
  await page.waitForTimeout(300);
  const start = Date.now();
  let n = 0;
  let bought = false;
  let sold = false;
  let wave2 = "";
  while (Date.now() - start < 130000) {
    if (await page.locator("[data-qa=results-next]").count()) break;
    const beats = Number(await page.locator("[data-qa=hold-line]").getAttribute("data-beats").catch(() => "0"));
    const wave = await page.locator("[data-qa=hold-line]").getAttribute("data-wave").catch(() => "0");
    const scrap = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap").catch(() => "");
    if (wave === "2" && !wave2) {
      wave2 = scrap;
      console.log("wave2", tag, scrap);
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.waitForTimeout(500);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      await page.waitForTimeout(2800);
      const kind = await answer(n === 2 || n === 7).catch(() => "err");
      console.log("h", tag, n, kind, "b", beats, "w", wave);
      n += 1;
      continue;
    }
    if (await page.locator("[data-qa=command]").count()) {
      if (!bought) {
        await page.locator(".sq-pad-on").nth(1).click();
        await page.waitForTimeout(150);
        const buy = page.locator("[data-qa=radial] .sq-bubble").first();
        if (await buy.count() && (await buy.isEnabled())) await buy.click();
        bought = true;
      }
      if (!sold && beats >= 6) {
        await page.locator(".sq-pad-on").nth(1).click();
        await page.waitForTimeout(120);
        const sell = page.getByRole("button", { name: /Sell 60%/ });
        if (await sell.count()) {
          const before = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap");
          await sell.click();
          await page.waitForTimeout(100);
          const after = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap");
          console.log("sell", tag, before, "->", after);
          sold = true;
        } else {
          await page.locator("canvas.sq-board").click({ position: { x: 4, y: 4 } }).catch(() => {});
        }
      }
      if (beats >= 8) {
        await page.waitForTimeout(6500);
        await leave();
        break;
      }
      await page.waitForTimeout(200);
      continue;
    }
    await page.waitForTimeout(100);
  }
  console.log("hold-pace", tag, JSON.stringify(await newest("hold_the_line")), "wave2", wave2);
  await arcade();
}

await page.addStyleTag({ content: "body::before{content:'';position:fixed;left:0;right:0;top:0;height:56px;pointer-events:none;z-index:80;background:rgba(20,33,61,.35)}" });
await page.goto("http://127.0.0.1:8081/", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
await playDrop("375");
await playHold("390");
await playHold("375");
console.log("blocked", blocked.length);
await browser.close();
