import playwright from "playwright";
import { readFileSync } from "node:fs";

const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const mc = new Map();
const tf = new Map();
(function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "mc" && node.prompt && Array.isArray(node.choices)) mc.set(String(node.prompt).trim(), String(node.choices[node.answer] ?? ""));
  if (node.type === "tf" && node.statement) tf.set(String(node.statement).trim(), !!node.answer);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") walk(value);
  }
})(plan);

const blocked = [];
const browser = await playwright.chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const t0 = Date.now();
const mark = (msg) => console.log(`t ${((Date.now() - t0) / 1000).toFixed(2)} ${msg}`);

function freshProfile() {
  return {
    sound: false, haptics: false, reduceMotion: false, callsign: "CoachRufus", level: 1, xp: 0, coins: 0, streak: 0,
    lastPlayDate: "", seenIntro: {}, seenBeats: {}, seenOutro: {}, lastHero: "vex", lastMain: "damage_boost", lastBackup: "more_time",
    lastPlanId: "", bossesBeaten: {}, totals: { runs: 0, wins: 0, answered: 0, correct: 0 }, gear: null,
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 }, reviews: {},
  };
}

async function openAt(width, height, seed) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    timezoneId: "America/Chicago",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  await context.addInitScript((payload) => {
    localStorage.clear();
    localStorage.setItem("sq.v1.profile", JSON.stringify(payload.profile));
    localStorage.setItem("sq.v1.settings", JSON.stringify({ sound: false, haptics: false, reduceMotion: false, callsign: "CoachRufus" }));
    if (payload.clears) localStorage.setItem("sq.v1.ui.coreClears", String(payload.clears));
  }, { profile: freshProfile(), clears: seed || 0 });
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) {
      blocked.push(url);
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.setDefaultTimeout(20000);
  await page.goto("http://127.0.0.1:8081/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    const band = document.createElement("div");
    band.id = "qa-overlay";
    band.style.cssText = "position:fixed;left:0;top:0;right:0;height:56px;z-index:80;pointer-events:none;background:rgba(255,0,0,0.15)";
    document.documentElement.appendChild(band);
  });
  return { context, page, errors };
}

async function text(page, sel) {
  const loc = page.locator(sel).first();
  if (!(await loc.count())) return "";
  return ((await loc.innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
}

async function box(page, sel) {
  const loc = page.locator(sel).first();
  if (!(await loc.count())) return null;
  const b = await loc.boundingBox();
  return b ? { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 } : null;
}

async function answer(page, wrong) {
  const prompt = await text(page, ".sq-pd-card .sq-prompt");
  if (prompt && mc.has(prompt)) {
    const right = mc.get(prompt);
    const tiles = page.locator(".sq-pd-card .sq-tile");
    const n = await tiles.count();
    const labels = [];
    for (let i = 0; i < n; i++) labels.push((await tiles.nth(i).innerText()).replace(/\s+/g, " ").trim());
    const idx = labels.findIndex((label) => label === right);
    const pick = wrong ? labels.findIndex((_, i) => i !== idx) : idx;
    if (pick < 0) return "miss";
    await tiles.nth(pick).click();
    return wrong ? "mc-w" : "mc";
  }
  const statement = await text(page, ".sq-tf-card");
  if (statement && tf.has(statement)) {
    const want = wrong ? !tf.get(statement) : tf.get(statement);
    await page.locator(".sq-pd-card").getByRole("button", { name: want ? "True" : "False", exact: true }).click();
    return wrong ? "tf-w" : "tf";
  }
  return "none";
}

async function waitAsk(page, timeout = 18000) {
  await page.waitForFunction(() => {
    if (document.querySelector("[data-qa=pd-results]")) return true;
    return !!document.querySelector("[data-qa=pd-card] .sq-prompt, [data-qa=pd-card] .sq-tf-card");
  }, null, { timeout });
  if (await page.locator("[data-qa=pd-results]").count()) return "results";
  return "ask";
}

async function waitCardGone(page) {
  await page.waitForFunction(() => !document.querySelector("[data-qa=pd-card]"), null, { timeout: 8000 });
}

async function fit(page) {
  return page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollTop: document.scrollingElement?.scrollTop ?? 0 }));
}

async function noticeable(page) {
  return page.evaluate(() => {
    const sel = "button, a, h1, h2, p, [data-qa='pd-hearts'], [data-qa='pd-wave'], [data-qa='pd-score']";
    return [...document.querySelectorAll(sel)].filter((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && style.visibility !== "hidden" && style.display !== "none";
    }).length;
  });
}

async function playTutorial(page, tag, idle) {
  await page.waitForSelector("[data-qa=pd-label]", { timeout: 8000 });
  mark(`${tag} label ${await text(page, "[data-qa=pd-label]")}`);
  const skipBefore = await page.locator("[data-qa=pd-skip]").count();
  const open = {
    tag,
    fit: await fit(page),
    elements: await noticeable(page),
    label: await text(page, "[data-qa=pd-label]"),
    hud: await text(page, "[data-qa=pd-hud]"),
    quit: await box(page, "[data-qa=pd-quit]"),
    slot: await box(page, "[data-qa=pd-slot]"),
    tabs: await page.locator(".sq-tabs").count(),
    modes: await page.locator(".sq-mode").count(),
    skipBefore,
    send: await page.getByRole("button", { name: "Send Wave" }).count(),
    body: await text(page, "body"),
  };
  console.log("OPEN", JSON.stringify(open));
  await page.screenshot({ path: `/workspace/screenshots/core1-open-${tag}.png` });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `/workspace/screenshots/core1-pulse-${tag}.png` });
  if (idle) {
    await page.waitForTimeout(11000);
    const idleLabel = await text(page, "[data-qa=pd-label]");
    console.log("IDLE", idleLabel);
    await page.screenshot({ path: "/workspace/screenshots/core1-idle-390.png" });
  }
  const placeAt = Date.now();
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  mark(`${tag} placed`);
  await page.waitForSelector("[data-qa=pd-skip]", { timeout: 4000 });
  console.log("SKIP-AFTER", await page.locator("[data-qa=pd-skip]").count());
  await page.waitForFunction(() => (document.querySelector("[data-qa=pd-label]")?.textContent || "").includes("Answer"), null, { timeout: 4000 });
  await page.screenshot({ path: `/workspace/screenshots/core1-walk-${tag}.png` });
  const hud = { ...(await box(page, "[data-qa=pd-hud]")), hearts: await box(page, "[data-qa=pd-hearts]"), wave: await box(page, "[data-qa=pd-wave]"), score: await box(page, "[data-qa=pd-score]"), text: await text(page, "[data-qa=pd-hud]") };
  console.log("HUD", tag, JSON.stringify(hud));
  await page.screenshot({ path: `/workspace/screenshots/core1-hud-${tag}.png` });
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  mark(`${tag} card`);
  console.log("CARD-SKIP", await page.locator("[data-qa=pd-skip]").count(), "SEND", await page.getByRole("button", { name: "Send Wave" }).count());
  await page.screenshot({ path: `/workspace/screenshots/core1-card-${tag}.png` });
  const kind = await answer(page, false === idle ? false : false);
  mark(`${tag} answered ${kind}`);
  await page.waitForSelector("[data-qa=pd-results]", { timeout: 8000 });
  mark(`${tag} results`);
  const next = await box(page, "[data-qa=pd-next]");
  const hit = next ? await page.evaluate(({ x, y, w, h }) => {
    const el = document.elementFromPoint(x + w / 2, y + h / 2);
    return { text: (el?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40), qa: el?.getAttribute?.("data-qa") || "" };
  }, next) : null;
  const results = {
    hero: await text(page, "[data-qa=pd-hero]"),
    hearts: await text(page, "[data-qa=pd-hearts-left]"),
    wave: await text(page, "[data-qa=pd-wave-cleared]"),
    medal: await text(page, "[data-qa=pd-medal]"),
    next,
    hit,
    again: await page.locator("[data-qa=pd-again]").count(),
    map: await page.getByRole("button", { name: "Map" }).count(),
    fit: await fit(page),
    scroll: await page.evaluate(() => document.querySelector(".sq-pd-results")?.scrollTop ?? 0),
  };
  console.log("RESULTS", tag, JSON.stringify(results));
  await page.screenshot({ path: `/workspace/screenshots/core1-results-${tag}.png` });
  console.log("HAPPY", tag, ((Date.now() - placeAt) / 1000).toFixed(2));
  return results;
}

const sizes = [
  { tag: "390", w: 390, h: 844, idle: true, missions: true },
  { tag: "375", w: 375, h: 667, idle: false, missions: false },
  { tag: "844", w: 844, h: 390, idle: false, missions: false },
];

for (const size of sizes) {
  const { context, page, errors } = await openAt(size.w, size.h, 0);
  const results = await playTutorial(page, size.tag, size.idle);
  if (size.missions) {
    await page.locator("[data-qa=pd-next]").click();
    mark("mission start");
    console.log("M1-SEND", await page.getByRole("button", { name: "Send Wave" }).count(), "HUD", await text(page, "[data-qa=pd-hud]"));
    for (let i = 0; i < 3; i++) {
      const state = await waitAsk(page, 18000);
      if (state === "results") break;
      const kind = await answer(page, false);
      mark(`m1 q${i} ${kind} hearts ${await text(page, "[data-qa=pd-hearts]")} wave ${await text(page, "[data-qa=pd-wave]")}`);
      if (kind === "none" || kind === "miss") throw new Error(`mission answer ${i} ${kind}`);
      await waitCardGone(page);
    }
    await page.waitForSelector("[data-qa=pd-results]", { timeout: 8000 });
    console.log("M1-RESULTS", await text(page, "[data-qa=pd-hero]"), await text(page, "[data-qa=pd-medal]"), await text(page, "[data-qa=pd-hearts-left]"), await text(page, "[data-qa=pd-wave-cleared]"));
    await page.screenshot({ path: "/workspace/screenshots/core1-mission-390.png" });
    await page.locator("[data-qa=pd-next]").click();
    await waitAsk(page, 18000);
    const before = await text(page, "[data-qa=pd-hearts]");
    const kind = await answer(page, true);
    await page.waitForTimeout(400);
    const after = await text(page, "[data-qa=pd-hearts]");
    console.log("LEAK", kind, before, "->", after);
    console.log("LEAK-COUNT", before === "Hearts 3" && after === "Hearts 2" ? 1 : 0);
    await page.screenshot({ path: "/workspace/screenshots/core1-leak-390.png" });
  }
  console.log("ERRORS", size.tag, errors);
  await context.close();
}

for (const clears of [1, 4, 5]) {
  const { context, page, errors } = await openAt(390, 844, clears);
  await page.waitForSelector("[data-qa=arcade]", { timeout: 8000 });
  const info = {
    clears,
    play: await text(page, "[data-qa=play-next]"),
    more: await page.locator("[data-qa=more-games]").count(),
    moreText: await text(page, "[data-qa=more-games]"),
    tabs: await text(page, ".sq-tabs"),
    modes: await page.locator(".sq-mode").count(),
  };
  console.log("ARCADE", JSON.stringify(info));
  await page.screenshot({ path: `/workspace/screenshots/core1-arcade-${clears}.png` });
  console.log("ERRORS", `arcade-${clears}`, errors);
  await context.close();
}

console.log("BLOCKED", blocked.length);
await browser.close();
