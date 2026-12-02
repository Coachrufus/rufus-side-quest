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
    sound: true, haptics: true, reduceMotion: false, callsign: "CoachRufus", level: 1, xp: 0, coins: 0, streak: 0,
    lastPlayDate: "", seenIntro: {}, seenBeats: {}, seenOutro: {}, lastHero: "vex", lastMain: "damage_boost", lastBackup: "more_time",
    lastPlanId: "", bossesBeaten: {}, totals: { runs: 0, wins: 0, answered: 0, correct: 0 }, gear: null,
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 }, reviews: {},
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
    localStorage.setItem("sq.v1.settings", JSON.stringify({ sound: payload.profile.sound, haptics: payload.profile.haptics, reduceMotion: payload.profile.reduceMotion, callsign: "CoachRufus" }));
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

function lum(rgb) {
  const m = String(rgb).match(/[\d.]+/g);
  if (!m) return 0;
  const c = m.slice(0, 3).map((n) => {
    const v = Number(n) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function ratio(a, b) {
  const L1 = lum(a);
  const L2 = lum(b);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 10) / 10;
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
  }, null, { timeout: 18000 });
}

async function contrastOf(page) {
  return page.evaluate(() => {
    const prompt = document.querySelector(".sq-pd-card .sq-prompt");
    const tile = document.querySelector(".sq-pd-card .sq-tile");
    const why = document.querySelector("[data-qa=pd-why]");
    const card = document.querySelector(".sq-pd-card");
    const style = (el) => (el ? getComputedStyle(el) : null);
    const ps = style(prompt);
    const ts = style(tile);
    const cs = style(card);
    return {
      promptColor: ps?.color || "",
      promptBg: ps?.backgroundColor || "",
      cardBg: cs?.backgroundColor || "",
      tileColor: ts?.color || "",
      tileBg: ts?.backgroundColor || "",
      whyColor: why ? getComputedStyle(why).color : "",
      anim: cs ? cs.animationDuration : "",
      animName: cs ? cs.animationName : "",
    };
  });
}

async function hits(page) {
  const tiles = page.locator(".sq-pd-card .sq-tile");
  const n = await tiles.count();
  const rows = [];
  for (let i = 0; i < n; i++) {
    const b = await tiles.nth(i).boundingBox();
    if (!b) {
      rows.push({ i, ok: false });
      continue;
    }
    const hit = await page.evaluate(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      const button = el?.closest?.("button");
      const r = button?.getBoundingClientRect();
      let textInside = false;
      let label = "";
      if (button && r) {
        label = (button.innerText || "").replace(/\s+/g, " ").trim();
        const range = document.createRange();
        range.selectNodeContents(button);
        const tr = range.getBoundingClientRect();
        textInside = tr.width > 0 && tr.left >= r.left - 1 && tr.right <= r.right + 1 && tr.top >= r.top - 1 && tr.bottom <= r.bottom + 1;
      }
      return {
        qa: button?.className || "",
        onScreen: !!r && r.top >= 56 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
        textInside,
        label,
      };
    }, { x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 22) });
    rows.push({ i, ok: hit.onScreen && /sq-tile/.test(hit.qa) && hit.textInside, textInside: hit.textInside, label: hit.label, top: Math.round(b.y), bottom: Math.round(b.y + b.height), left: Math.round(b.x), right: Math.round(b.x + b.width) });
  }
  return rows;
}

async function placeTower(page) {
  await page.waitForSelector("[data-qa=pd-slot]");
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForFunction(() => (document.querySelector("[data-qa=pd-label]")?.textContent || "").includes("Answer"));
}

async function playToResults(page, tag, shots) {
  await page.waitForSelector("[data-qa=pd-label]");
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-open-${tag}.png` });
  await page.waitForTimeout(400);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-pulse-${tag}.png` });
  const slotAnim = await page.evaluate(() => getComputedStyle(document.querySelector("[data-qa=pd-slot]")).animationDuration);
  await placeTower(page);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-tower-${tag}.png` });
  await page.waitForTimeout(700);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-enemies-${tag}.png` });
  const frames = await page.evaluate(() => {
    const list = (window.__sqFrames || []).slice().sort((a, b) => a - b);
    if (!list.length) return null;
    const pick = (p) => list[Math.min(list.length - 1, Math.floor(p * (list.length - 1)))];
    return { n: list.length, p50: pick(0.5), p95: pick(0.95) };
  });
  await waitAsk(page);
  await page.waitForTimeout(400);
  const look = await contrastOf(page);
  const answerHits = await hits(page);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-card-${tag}.png` });
  const kind = await answer(page, false);
  await page.waitForTimeout(80);
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-flash-${tag}.png` });
  const sparks = await page.locator("[data-qa=pd-sparks] i").count();
  await page.waitForSelector("[data-qa=pd-results]", { timeout: 8000 });
  await page.waitForTimeout(160);
  const medalAnim = await page.evaluate(() => {
    const el = document.querySelector("[data-qa=pd-medal]");
    const gain = document.querySelector("[data-qa=pd-gain]");
    const confetti = document.querySelector("[data-qa=pd-confetti]");
    const ms = getComputedStyle(el);
    const gs = gain ? getComputedStyle(gain) : null;
    return {
      stamp: el?.getAttribute("data-stamp") || "",
      medalAnim: ms.animationName,
      medalDur: ms.animationDuration,
      float: gain?.getAttribute("data-float") || "",
      gainDur: gs?.animationDuration || "",
      confetti: confetti ? Number(confetti.getAttribute("data-count") || 0) : 0,
      coins: confetti ? confetti.querySelectorAll(".is-coin").length : 0,
    };
  });
  const fit = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollTop: document.querySelector(".sq-pd-results")?.scrollTop ?? 0 }));
  if (shots) await page.screenshot({ path: `/workspace/screenshots/core2-results-${tag}.png` });
  const juice = await page.evaluate(() => window.__sqJuice || []);
  return { slotAnim, frames, look, answerHits, kind, sparks, hero: await text(page, "[data-qa=pd-hero]"), medal: await text(page, "[data-qa=pd-medal]"), medalAnim, fit, juice, hud: await text(page, "[data-qa=pd-hud]") };
}

const report = {};

{
  const { context, page, errors } = await openAt(390, 844, 0);
  await page.waitForSelector("[data-qa=pd-label]");
  report.openFit = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollTop: document.scrollingElement?.scrollTop ?? 0 }));
  await page.screenshot({ path: "/workspace/screenshots/core2-open-390.png" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: "/workspace/screenshots/core2-pulse-390.png" });
  await placeTower(page);
  await page.screenshot({ path: "/workspace/screenshots/core2-tower-390.png" });
  const before = await text(page, "[data-qa=pd-hud]");
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  await page.screenshot({ path: "/workspace/screenshots/core2-quit-walk-390.png" });
  const sheet = await text(page, "h2");
  await page.getByRole("button", { name: "Stay" }).click();
  await page.waitForTimeout(200);
  const after = await text(page, "[data-qa=pd-hud]");
  const skip = await page.locator("[data-qa=pd-skip]").count();
  report.stay = { sheet, before, after, skip, same: before === after };
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/workspace/screenshots/core2-enemies-390.png" });
  await waitAsk(page);
  await page.waitForTimeout(400);
  report.card390 = await contrastOf(page);
  report.hits390 = await hits(page);
  const quit = await box(page, "[data-qa=pd-quit]");
  const quitHit = quit ? await page.evaluate(({ x, y, w, h }) => {
    const el = document.elementFromPoint(x + w / 2, y + h / 2);
    return { qa: el?.getAttribute?.("data-qa") || "", text: (el?.innerText || "").trim() };
  }, quit) : null;
  report.quitDuringCard = { quit, quitHit };
  await page.screenshot({ path: "/workspace/screenshots/core2-card-390.png" });
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  await page.screenshot({ path: "/workspace/screenshots/core2-quit-card-390.png" });
  await page.getByRole("button", { name: "Stay" }).click();
  const kind = await answer(page, false);
  await page.waitForTimeout(60);
  await page.screenshot({ path: "/workspace/screenshots/core2-flash-390.png" });
  report.sparks = await page.locator("[data-qa=pd-sparks] i").count();
  report.answered = kind;
  await page.waitForSelector("[data-qa=pd-results]");
  await page.waitForTimeout(160);
  await page.screenshot({ path: "/workspace/screenshots/core2-results-390.png" });
  report.results390 = {
    hero: await text(page, "[data-qa=pd-hero]"),
    medal: await text(page, "[data-qa=pd-medal]"),
    anim: await page.evaluate(() => {
      const el = document.querySelector("[data-qa=pd-medal]");
      const gain = document.querySelector("[data-qa=pd-gain]");
      const confetti = document.querySelector("[data-qa=pd-confetti]");
      return {
        stamp: el?.getAttribute("data-stamp"),
        medalDur: getComputedStyle(el).animationDuration,
        medalName: getComputedStyle(el).animationName,
        gainDur: getComputedStyle(gain).animationDuration,
        float: gain?.getAttribute("data-float"),
        confetti: Number(confetti?.getAttribute("data-count") || 0),
        coins: confetti?.querySelectorAll(".is-coin").length || 0,
      };
    }),
    fit: await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scroll: document.querySelector(".sq-pd-results")?.scrollTop ?? 0 })),
    juice: await page.evaluate(() => window.__sqJuice || []),
    frames: await page.evaluate(() => {
      const list = (window.__sqFrames || []).slice().sort((a, b) => a - b);
      if (!list.length) return null;
      const pick = (p) => list[Math.min(list.length - 1, Math.floor(p * (list.length - 1)))];
      return { n: list.length, p50: pick(0.5), p95: pick(0.95) };
    }),
  };
  await page.locator("[data-qa=pd-next]").click();
  await waitAsk(page);
  const beforeHearts = await text(page, "[data-qa=pd-hearts]");
  const leakKind = await answer(page, true);
  await page.waitForTimeout(80);
  const afterHearts = await text(page, "[data-qa=pd-hearts]");
  await page.screenshot({ path: "/workspace/screenshots/core2-leak-390.png" });
  report.leak = { leakKind, beforeHearts, afterHearts };
  await page.locator("[data-qa=pd-quit]").click();
  await page.getByRole("button", { name: "Leave" }).click();
  await page.waitForSelector("[data-qa=pd-slot]");
  report.leftToTutorial = await page.locator("[data-qa=pd-slot]").count();
  report.errors390 = errors;
  await context.close();
}

for (const size of [{ tag: "375", w: 375, h: 667 }, { tag: "844", w: 844, h: 390 }]) {
  const { context, page, errors } = await openAt(size.w, size.h, 0);
  report[size.tag] = await playToResults(page, size.tag, true);
  report[size.tag].errors = errors;
  report[size.tag].fitOpen = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  await context.close();
}

{
  const { context, page, errors } = await openAt(390, 844, 0, { reduceMotion: true });
  const played = await playToResults(page, "reduce", true);
  await page.screenshot({ path: "/workspace/screenshots/core2-reduce-open.png" });
  report.reduce = { ...played, errors, placeMs: await page.evaluate(() => document.querySelector("[data-qa=pd-results]") ? "results" : "") };
  report.reduce.still = await page.evaluate(() => document.querySelector(".sq-pd-results")?.className || "");
  await page.screenshot({ path: "/workspace/screenshots/core2-reduce-results.png" });
  await context.close();
}

{
  const { context, page, errors } = await openAt(390, 844, 1);
  await page.waitForSelector("[data-qa=arcade]");
  await page.getByRole("button", { name: "Me" }).click();
  await page.getByRole("button", { name: "Settings and tools" }).click();
  const switches = await page.locator("[role=switch]").evaluateAll((nodes) => nodes.map((n) => ({ label: n.parentElement?.innerText?.replace(/\s+/g, " ").trim(), on: n.getAttribute("aria-checked") })));
  await page.locator("[role=switch]").nth(0).click();
  await page.locator("[role=switch]").nth(1).click();
  await page.locator("[role=switch]").nth(2).click();
  const after = await page.locator("[role=switch]").evaluateAll((nodes) => nodes.map((n) => ({ label: n.parentElement?.innerText?.replace(/\s+/g, " ").trim(), on: n.getAttribute("aria-checked") })));
  const about = await page.evaluate(() => {
    const h = [...document.querySelectorAll("h2")].find((el) => (el.textContent || "").trim() === "About");
    return (h?.nextElementSibling?.textContent || "").trim();
  });
  report.settings = { switches, after, about, errors };
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 0, { sound: false, haptics: false });
  await page.waitForSelector("[data-qa=pd-slot]");
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForTimeout(200);
  report.togglesOff = await page.evaluate(() => ({ cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 0, { sound: true, haptics: true });
  await page.waitForSelector("[data-qa=pd-slot]");
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForTimeout(250);
  report.togglesOn = await page.evaluate(() => ({ cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  await context.close();
}

{
  const { context, page, errors } = await openAt(390, 844, 5);
  await page.waitForSelector("[data-qa=more-games]");
  report.more = await text(page, "[data-qa=more-games]");
  report.moreErrors = errors;
  await context.close();
}

console.log(JSON.stringify({ blocked: blocked.length, report }, null, 2));
await browser.close();
