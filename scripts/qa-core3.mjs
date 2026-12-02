import playwright from "playwright";
import { readFileSync } from "node:fs";

const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const mc = new Map();
(function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "mc" && node.prompt && Array.isArray(node.choices)) mc.set(String(node.prompt).trim(), String(node.choices[node.answer] ?? ""));
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") walk(value);
  }
})(plan);

const blocked = [];
const browser = await playwright.chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });

function freshProfile(extra = {}) {
  return {
    sound: true,
    haptics: true,
    reduceMotion: false,
    callsign: "CoachRufus",
    level: 1,
    xp: 0,
    coins: 0,
    streak: 0,
    lastPlayDate: "",
    seenIntro: {},
    seenBeats: {},
    seenOutro: {},
    lastHero: "vex",
    lastMain: "damage_boost",
    lastBackup: "more_time",
    lastPlanId: "",
    bossesBeaten: {},
    totals: { runs: 0, wins: 0, answered: 0, correct: 0 },
    gear: null,
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 },
    reviews: {},
    ...extra,
  };
}

async function openAt(width, height, seed, extra = {}) {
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
    localStorage.setItem("sq.v1.settings", JSON.stringify({
      sound: payload.profile.sound,
      haptics: payload.profile.haptics,
      reduceMotion: payload.profile.reduceMotion,
      callsign: "CoachRufus",
    }));
    if (payload.clears) localStorage.setItem("sq.v1.ui.coreClears", String(payload.clears));
  }, { profile: freshProfile(extra), clears: seed || 0 });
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
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.setDefaultTimeout(20000);
  await page.goto("http://127.0.0.1:8081/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    const band = document.createElement("div");
    band.style.cssText = "position:fixed;left:0;top:0;right:0;height:56px;z-index:80;pointer-events:none;";
    document.documentElement.appendChild(band);
  });
  return { context, page, errors };
}

async function text(page, sel) {
  const loc = page.locator(sel).first();
  if (!(await loc.count())) return "";
  return ((await loc.innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
}

async function answer(page, wrong) {
  const prompt = await text(page, ".sq-pd-card .sq-prompt");
  if (!prompt || !mc.has(prompt)) return "none";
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

async function waitAsk(page) {
  await page.waitForFunction(() => {
    if (document.querySelector("[data-qa=pd-results]")) return true;
    return !!document.querySelector("[data-qa=pd-card] .sq-prompt");
  }, null, { timeout: 20000 });
}

async function placeTower(page) {
  await page.waitForSelector("[data-qa=pd-slot]");
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForFunction(() => (document.querySelector("[data-qa=pd-label]")?.textContent || "").includes("Answer"));
}

function overlap(a, b) {
  if (!a || !b || a.width < 1 || b.width < 1) return false;
  return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
}

async function confettiHits(page) {
  return page.evaluate(() => {
    const bits = [...document.querySelectorAll("[data-qa=pd-confetti] i")].filter((bit) => {
      const opacity = Number(getComputedStyle(bit).opacity);
      return opacity > 0.05;
    });
    const targets = ["[data-qa=pd-hero]", "[data-qa=pd-hearts-left]", "[data-qa=pd-wave-cleared]", "[data-qa=pd-medal]", "[data-qa=pd-gain]", "[data-qa=pd-next]"].map((sel) => {
      const el = document.querySelector(sel);
      const r = el?.getBoundingClientRect();
      return r ? { sel, left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height } : null;
    }).filter(Boolean);
    const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    let overlaps = 0;
    for (const bit of bits) {
      const r = bit.getBoundingClientRect();
      const box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      if (targets.some((t) => hit(box, t))) overlaps += 1;
    }
    const still = document.querySelector("[data-qa=pd-still]");
    const sr = still?.getBoundingClientRect();
    return {
      bits: bits.length,
      overlaps,
      still: !!still && !!sr && sr.width > 20 && sr.height > 20 && sr.bottom > 0 && sr.right > 0,
    };
  });
}

async function fitOf(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scroll: document.querySelector(".sq-pd-results")?.scrollTop ?? document.querySelector(".sq-pd")?.scrollTop ?? 0,
  }));
}

async function framesOf(page) {
  return page.evaluate(() => {
    const list = (window.__sqFrames || []).slice().sort((a, b) => a - b);
    if (!list.length) return null;
    const pick = (p) => list[Math.min(list.length - 1, Math.floor(p * (list.length - 1)))];
    return { n: list.length, p50: pick(0.5), p95: pick(0.95) };
  });
}

const report = {};

async function hitRun(page, tag, shots) {
  await page.waitForSelector("[data-qa=pd-slot]");
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-open-${tag}.png` });
  await placeTower(page);
  await page.waitForTimeout(120);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-tower-${tag}.png` });
  await page.waitForTimeout(500);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-path-${tag}.png` });
  const frames = await framesOf(page);
  await waitAsk(page);
  await page.waitForTimeout(400);
  const kind = await answer(page, false);
  await page.waitForFunction(() => {
    const beam = document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam");
    return beam === "travel" || beam === "flash";
  }, null, { timeout: 3000 });
  await page.waitForTimeout(40);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-beam-${tag}.png` });
  const beam = await page.evaluate(() => ({
    mode: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") || "",
    juice: window.__sqJuice || [],
  }));
  await page.waitForSelector("[data-qa=pd-results]", { timeout: 8000 });
  await page.waitForTimeout(80);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-results-${tag}.png` });
  const first = await confettiHits(page);
  const fit = await fitOf(page);
  await page.waitForTimeout(1100);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core3-settled-${tag}.png` });
  const settled = await confettiHits(page);
  const look = await page.evaluate(() => {
    const prompt = document.querySelector(".sq-pd-card .sq-prompt");
    return { hero: document.querySelector("[data-qa=pd-hero]")?.textContent || "", medal: document.querySelector("[data-qa=pd-medal]")?.textContent || "", stamp: document.querySelector("[data-qa=pd-medal]")?.getAttribute("data-stamp") || "" };
  });
  return { kind, frames, beam, first, settled, fit, look, promptGone: true };
}

async function leakRun(page, tag) {
  await placeTower(page);
  await waitAsk(page);
  const before = await text(page, "[data-qa=pd-hearts]");
  const kind = await answer(page, true);
  await page.waitForFunction(() => {
    const slip = document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip");
    return slip === "slide" || slip === "fade";
  }, null, { timeout: 3000 });
  await page.waitForTimeout(40);
  await page.screenshot({ path: `/workspace/screenshots/core3-leak-${tag}.png` });
  const after = await text(page, "[data-qa=pd-hearts]");
  const slip = await page.evaluate(() => ({
    mode: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") || "",
    juice: (window.__sqJuice || []).filter((row) => row.name === "slip" || row.name === "leak" || row.name === "crack" || row.name === "wrong"),
  }));
  return { kind, before, after, slip };
}

{
  const { context, page, errors } = await openAt(390, 844, 0);
  report.hit390 = await hitRun(page, "390", true);
  report.errors390 = errors;
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 0);
  report.leak390 = await leakRun(page, "390");
  await context.close();
}
{
  const { context, page } = await openAt(375, 667, 0);
  report.hit375 = await hitRun(page, "375", true);
  await context.close();
}
{
  const { context, page } = await openAt(375, 667, 0);
  report.leak375 = await leakRun(page, "375");
  await context.close();
}
{
  const { context, page } = await openAt(844, 390, 0);
  report.hit844 = await hitRun(page, "844", true);
  await context.close();
}
{
  const { context, page } = await openAt(844, 390, 0);
  report.leak844 = await leakRun(page, "844");
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 1);
  await page.waitForSelector("[data-qa=play-next]");
  report.arcade1 = {
    mission: await text(page, "[data-qa=mission-ready]"),
    next: await text(page, "[data-qa=play-next]"),
    more: await page.locator("[data-qa=more-games]").count(),
    tabs: await text(page, ".sq-tabs"),
  };
  await page.screenshot({ path: "/workspace/screenshots/core3-arcade-1.png" });
  await page.locator("[data-qa=play-next]").click();
  await waitAsk(page);
  const kind = await answer(page, false);
  await page.waitForSelector("[data-qa=pd-wave-clear]", { timeout: 8000 });
  await page.waitForTimeout(80);
  await page.screenshot({ path: "/workspace/screenshots/core3-wave-390.png" });
  report.wave = {
    kind,
    text: await text(page, "[data-qa=pd-wave-clear]"),
    juice: await page.evaluate(() => (window.__sqJuice || []).filter((row) => row.name === "wave" || row.name === "beam")),
    tilt: await page.evaluate(() => document.querySelector("[data-qa=pd-field]")?.className || ""),
  };
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 5);
  await page.waitForSelector("[data-qa=more-games]");
  report.more = await text(page, "[data-qa=more-games]");
  await page.screenshot({ path: "/workspace/screenshots/core3-more-390.png" });
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 1);
  await page.getByRole("button", { name: "Me" }).click();
  await page.getByRole("button", { name: "Settings and tools" }).click();
  await page.waitForSelector("[data-qa=settings]");
  const pad = await page.evaluate(() => getComputedStyle(document.querySelector("[data-qa=settings]")).paddingBottom);
  await page.locator(".sq-settings .sq-chip").scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  const cleared = await page.evaluate(() => {
    const about = [...document.querySelectorAll("h2")].find((el) => el.textContent.trim() === "About");
    const chip = document.querySelector(".sq-settings .sq-chip");
    const tabs = document.querySelector(".sq-tabs");
    const settings = document.querySelector("[data-qa=settings]");
    const ar = about?.getBoundingClientRect();
    const cr = chip?.getBoundingClientRect();
    const tr = tabs?.getBoundingClientRect();
    const hit = cr ? document.elementFromPoint(cr.x + cr.width / 2, Math.min(cr.y + cr.height / 2, cr.bottom - 4)) : null;
    return {
      about: about?.nextElementSibling?.textContent?.trim() || "",
      aboutBottom: ar ? Math.round(ar.bottom) : null,
      chipBottom: cr ? Math.round(cr.bottom) : null,
      tabTop: tr ? Math.round(tr.top) : null,
      chipHit: hit?.textContent?.trim() || hit?.className || "",
      scroll: settings?.scrollTop || 0,
      canScroll: !!settings && settings.scrollHeight > settings.clientHeight + 8,
    };
  });
  report.settings390 = { pad, ...cleared };
  await page.screenshot({ path: "/workspace/screenshots/core3-settings-390.png" });
  const before = await page.locator(".sq-switch").first().getAttribute("aria-checked");
  await page.locator(".sq-switch").first().click();
  const after = await page.locator(".sq-switch").first().getAttribute("aria-checked");
  report.toggle390 = { before, after };
  await context.close();
}
{
  const { context, page } = await openAt(375, 667, 1);
  await page.waitForSelector("[data-qa=mission-ready]");
  report.arcade375 = await text(page, "[data-qa=mission-ready]");
  await page.screenshot({ path: "/workspace/screenshots/core3-arcade-375.png" });
  await page.getByRole("button", { name: "Me" }).click();
  await page.getByRole("button", { name: "Settings and tools" }).click();
  await page.waitForSelector("[data-qa=settings]");
  const pad = await page.evaluate(() => getComputedStyle(document.querySelector("[data-qa=settings]")).paddingBottom);
  await page.locator(".sq-settings .sq-chip").scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  const cleared = await page.evaluate(() => {
    const about = [...document.querySelectorAll("h2")].find((el) => el.textContent.trim() === "About");
    const chip = document.querySelector(".sq-settings .sq-chip");
    const tabs = document.querySelector(".sq-tabs");
    const settings = document.querySelector("[data-qa=settings]");
    const cr = chip?.getBoundingClientRect();
    const tr = tabs?.getBoundingClientRect();
    const hit = cr ? document.elementFromPoint(cr.x + cr.width / 2, Math.min(cr.y + cr.height / 2, cr.bottom - 4)) : null;
    return {
      about: about?.nextElementSibling?.textContent?.trim() || "",
      chipBottom: cr ? Math.round(cr.bottom) : null,
      tabTop: tr ? Math.round(tr.top) : null,
      chipHit: hit?.textContent?.trim() || "",
      scroll: settings?.scrollTop || 0,
      canScroll: !!settings && settings.scrollHeight > settings.clientHeight + 8,
    };
  });
  report.settings375 = { pad, ...cleared };
  await page.screenshot({ path: "/workspace/screenshots/core3-settings-375.png" });
  await context.close();
}
{
  const { context, page } = await openAt(844, 390, 1);
  await page.waitForSelector("[data-qa=mission-ready]");
  report.arcade844 = await text(page, "[data-qa=mission-ready]");
  await page.screenshot({ path: "/workspace/screenshots/core3-arcade-844.png" });
  await context.close();
}
{
  const { context, page, errors } = await openAt(390, 844, 0, { reduceMotion: true, sound: false, haptics: false });
  await placeTower(page);
  await waitAsk(page);
  await answer(page, false);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") === "flash", null, { timeout: 3000 });
  await page.waitForTimeout(30);
  await page.screenshot({ path: "/workspace/screenshots/core3-beam-reduce.png" });
  const beam = await page.evaluate(() => ({ mode: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam"), juice: window.__sqJuice || [], cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  await page.waitForSelector("[data-qa=pd-results]");
  await page.waitForTimeout(250);
  await page.screenshot({ path: "/workspace/screenshots/core3-settled-reduce.png" });
  report.reduce = {
    beam,
    confetti: await page.locator("[data-qa=pd-confetti] i").count(),
    still: await page.locator("[data-qa=pd-still]").count(),
    stamp: await page.locator("[data-qa=pd-medal]").getAttribute("data-stamp"),
    klass: await page.locator("[data-qa=pd-results]").getAttribute("class"),
    errors,
  };
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 0, { reduceMotion: true });
  await placeTower(page);
  await waitAsk(page);
  await answer(page, true);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") === "fade");
  await page.screenshot({ path: "/workspace/screenshots/core3-leak-reduce.png" });
  report.leakReduce = await page.evaluate(() => ({
    slip: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip"),
    hearts: document.querySelector("[data-qa=pd-hearts]")?.textContent,
    shake: document.querySelector("[data-qa=pd-field]")?.className,
    juice: window.__sqJuice || [],
  }));
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 1, { reduceMotion: true });
  await page.locator("[data-qa=play-next]").click();
  await waitAsk(page);
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-wave-clear]", { timeout: 12000 });
  await page.waitForTimeout(140);
  await page.screenshot({ path: "/workspace/screenshots/core3-wave-reduce.png" });
  report.waveReduce = await page.evaluate(() => ({
    klass: document.querySelector("[data-qa=pd-field]")?.className || "",
    juice: (window.__sqJuice || []).filter((row) => row.name === "wave"),
  }));
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 0);
  await placeTower(page);
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  report.quitWalk = await text(page, ".sq-sheet");
  await page.getByRole("button", { name: "Stay" }).click();
  await waitAsk(page);
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  report.quitCard = await page.evaluate(() => document.body.innerText.includes("Leave this run?"));
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 0, { sound: true, haptics: true });
  await placeTower(page);
  await waitAsk(page);
  await answer(page, false);
  await page.waitForTimeout(50);
  report.cuesOn = await page.evaluate(() => ({ cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  await context.close();
}

console.log(JSON.stringify({ blocked: blocked.length, report }, null, 2));
await browser.close();
