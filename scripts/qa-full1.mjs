import playwright from "playwright";
import { readFileSync, mkdirSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });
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

async function openAt(width, height, seed, extra = {}, walk = "2.3") {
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
    if (payload.walk) localStorage.setItem("sq.v1.ui.walkMul", payload.walk);
  }, { profile: freshProfile(extra), clears: seed || 0, walk });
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
  page.setDefaultTimeout(25000);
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
  return wrong ? "wrong" : "right";
}

async function boxOf(page) {
  return page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), anim: s.animationName, transform: s.transform, display: s.display };
    };
    const area = (a, b) => {
      if (!a || !b) return 0;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return w > 0 && h > 0 ? Math.round(w * h) : 0;
    };
    const cont = box("[data-qa=pd-continue]");
    const speed = box("[data-qa=pd-walk-speed]");
    const hud = document.querySelector("[data-qa=pd-hud]");
    return {
      phase: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") || "",
      slip: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") || "",
      beam: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") || "",
      step: document.querySelector("[data-qa=pd-tower-step]")?.getAttribute("data-step") || "",
      ink: document.querySelector("[data-qa=pd-ink]")?.textContent?.replace(/\s+/g, " ").trim() || "",
      inkPop: document.querySelector("[data-qa=pd-ink]")?.getAttribute("data-pop") || "",
      hearts: document.querySelector("[data-qa=pd-hearts]")?.textContent || "",
      hud: hud ? [...hud.children].map((el) => (el.textContent || "").trim()) : [],
      mood: document.querySelector("[data-qa=pd-sign]")?.getAttribute("data-mood") || "",
      walkMs: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-walk-ms") || "",
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rock: !!document.querySelector(".sq-pd-rock"),
      tufts: document.querySelectorAll(".sq-pd-tuft").length,
      sign: box("[data-qa=pd-sign]"),
      tuft: box(".sq-pd-tuft"),
      cont,
      speed,
      continueSpeed: area(cont, speed),
      offers: [...document.querySelectorAll("[data-qa=pd-upgrade-card]")].map((el) => ({
        id: el.getAttribute("data-id"),
        cost: el.getAttribute("data-cost"),
        disabled: el.disabled,
        h: Math.round(el.getBoundingClientRect().height),
        text: (el.textContent || "").replace(/\s+/g, " ").trim(),
      })),
      bank: !!document.querySelector("[data-qa=pd-bank]"),
      upgrade: !!document.querySelector("[data-qa=pd-upgrade]"),
      speedVisible: speed ? speed.display !== "none" && document.querySelector("[data-qa=pd-walk-speed]")?.classList.contains("is-held") === false && getComputedStyle(document.querySelector("[data-qa=pd-walk-speed]")).visibility !== "hidden" : false,
    };
  });
}

const report = { blocked: 0 };

{
  const { context, page, errors } = await openAt(390, 844, 0, {}, "");
  await page.waitForSelector("[data-qa=pd-slot]");
  await page.waitForSelector("[data-qa=pd-hint]", { timeout: 4000 }).catch(() => {});
  report.first = await boxOf(page);
  report.first.hint = await text(page, "[data-qa=pd-hint]");
  report.first.errors = errors;
  await page.screenshot({ path: "/workspace/screenshots/full1-open-390.png" });
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForSelector("[data-qa=pd-card]");
  report.tutorialWalk = await page.locator("[data-qa=pd-field]").getAttribute("data-walk-ms");
  const t0 = Date.now();
  report.tutorialKind = await answer(page, true);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip"));
  await page.waitForSelector("[data-qa=pd-why]");
  report.tutorialWhy = Date.now() - t0;
  report.tutorialMiss = await boxOf(page);
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-results]");
  report.tutorialHero = await text(page, "[data-qa=pd-hero]");
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
  const before = await boxOf(page);
  const t0 = Date.now();
  const kind = await answer(page, true);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") === "slide");
  const slipAt = Date.now() - t0;
  await page.waitForSelector("[data-qa=pd-why]");
  const whyAt = Date.now() - t0;
  report.missionMiss = { kind, slipAt, whyAt, beforeInk: before.ink, during: await boxOf(page) };
  await page.screenshot({ path: "/workspace/screenshots/full1-miss-390.png" });
  const cont = await boxOf(page);
  report.continueVsSpeed = { cont: cont.cont, speed: cont.speed, overlap: cont.continueSpeed };
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-wave-clear]", { timeout: 4000 });
  report.stampMood = (await boxOf(page)).mood;
  await page.waitForSelector("[data-qa=pd-upgrade]");
  const shop = await boxOf(page);
  report.brokeShop = { phase: shop.phase, offers: shop.offers, bank: shop.bank, speedVisible: shop.speedVisible };
  await page.screenshot({ path: "/workspace/screenshots/full1-shop-broke-390.png" });
  const disabled = page.locator("[data-qa=pd-upgrade-card]").first();
  await disabled.click({ force: true }).catch(() => {});
  report.afterDisabled = (await boxOf(page)).phase;
  await page.locator("[data-qa=pd-bank]").click();
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "walk");
  report.afterBank = await boxOf(page);
  await page.screenshot({ path: "/workspace/screenshots/full1-bank-walk-390.png" });
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  report.frames = await page.evaluate(() => {
    const list = (window.__sqFrames || []).slice().sort((a, b) => a - b);
    if (!list.length) return null;
    const pick = (p) => list[Math.min(list.length - 1, Math.floor(p * (list.length - 1)))];
    return { n: list.length, p50: pick(0.5), p95: pick(0.95), peak: window.__sqPeak || 0 };
  });
  const stepBefore = (await boxOf(page)).step;
  const inkBefore = (await boxOf(page)).ink;
  const kind2 = await answer(page, false);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") === "travel");
  report.correct = { kind: kind2, snap: await boxOf(page), juice: await page.evaluate(() => window.__sqJuice || []) };
  await page.waitForSelector("[data-qa=pd-upgrade]");
  const shop2 = await boxOf(page);
  report.richShop = { stepBefore, inkBefore, offers: shop2.offers, step: shop2.step };
  await page.screenshot({ path: "/workspace/screenshots/full1-shop-390.png" });
  await page.locator("[data-qa=pd-upgrade-card][data-id=ink]").click();
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "walk");
  report.grew = await boxOf(page);
  await page.screenshot({ path: "/workspace/screenshots/full1-grew-390.png" });
  await page.locator("[data-qa=pd-quit]").click();
  report.quit = await text(page, "h2");
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  await page.locator("[data-qa=pd-bank]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  await page.locator("[data-qa=pd-upgrade-card][data-id=ink]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-results]", { timeout: 8000 });
  report.results = { hero: await text(page, "[data-qa=pd-hero]"), upgrade: await page.locator("[data-qa=pd-upgrade]").count() };
  await page.screenshot({ path: "/workspace/screenshots/full1-results-390.png" });
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.waitForSelector("[data-qa=play-next]");
  report.arcade = await page.evaluate(() => {
    const r = document.querySelector("[data-qa=play-next]").getBoundingClientRect();
    return { top: Math.round(r.top), height: Math.round(r.height), text: (document.querySelector("[data-qa=play-next]").textContent || "").replace(/\s+/g, " ").trim() };
  });
  await page.screenshot({ path: "/workspace/screenshots/full1-arcade-390.png" });
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1, { reduceMotion: true, sound: false, haptics: false });
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
  report.reduceDress = await page.evaluate(() => {
    const tuft = document.querySelector(".sq-pd-tuft");
    const sign = document.querySelector("[data-qa=pd-sign]");
    return {
      tuft: tuft ? getComputedStyle(tuft).animationName : "",
      still: document.querySelector(".sq-pd")?.classList.contains("is-still") || false,
    };
  });
  await answer(page, true);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") === "fade" || document.querySelector("[data-qa=pd-why]"));
  report.reduceSlip = await boxOf(page);
  await page.waitForSelector("[data-qa=pd-why]");
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-upgrade]");
  report.reduceShop = await boxOf(page);
  const cues = await page.evaluate(() => ({ cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  report.reduceCues = cues;
  await page.locator("[data-qa=pd-bank]").click();
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "walk");
  report.reduceWalk = await boxOf(page);
  await page.screenshot({ path: "/workspace/screenshots/full1-reduce-390.png" });
  await context.close();
}

async function sizePass(w, h, tag) {
  const out = {};
  {
    const { context, page } = await openAt(w, h, 0, {}, "");
    await page.waitForSelector("[data-qa=pd-slot]");
    out.open = await boxOf(page);
    await page.screenshot({ path: `/workspace/screenshots/full1-open-${tag}.png` });
    await context.close();
  }
  {
    const { context, page } = await openAt(w, h, 1);
    await page.locator("[data-qa=play-next]").click();
    await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
    await answer(page, true);
    await page.waitForSelector("[data-qa=pd-why]");
    out.why = await boxOf(page);
    await page.screenshot({ path: `/workspace/screenshots/full1-why-${tag}.png` });
    await context.close();
  }
  return out;
}

report.size375 = await sizePass(375, 667, "375");
report.size844 = await sizePass(844, 390, "844");
report.blocked = blocked.length;
await browser.close();
console.log(JSON.stringify(report, null, 2));
