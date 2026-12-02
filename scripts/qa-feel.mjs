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

async function openAt(width, height, seed, extra = {}, walk = "") {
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
  return wrong ? "mc-w" : "mc";
}

async function phase(page) {
  return page.locator("[data-qa=pd-field]").getAttribute("data-phase");
}

async function waitPhase(page, name, timeout = 20000) {
  await page.waitForFunction((want) => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === want, name, { timeout });
}

async function rects(page) {
  return page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        left: Math.round(r.left),
        top: Math.round(r.top),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        width: Math.round(r.width),
        height: Math.round(r.height),
        visibility: s.visibility,
        display: s.display,
      };
    };
    const area = (a, b) => {
      if (!a || !b) return 0;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return w > 0 && h > 0 ? w * h : 0;
    };
    const path = box("[data-qa=pd-canvas]");
    const strip = box("[data-qa=pd-why]");
    const cont = box("[data-qa=pd-continue]");
    const speed = box("[data-qa=pd-walk-speed]");
    const card = box("[data-qa=pd-card]");
    return {
      phase: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") || "",
      slip: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") || "",
      hearts: document.querySelector("[data-qa=pd-hearts]")?.textContent || "",
      score: document.querySelector("[data-qa=pd-score]")?.textContent || "",
      streak: document.querySelector("[data-qa=pd-streak]")?.textContent || "",
      wave: !!document.querySelector("[data-qa=pd-wave-clear]"),
      upgrade: !!document.querySelector("[data-qa=pd-upgrade]"),
      why: !!document.querySelector("[data-qa=pd-why]"),
      path,
      strip,
      cont,
      speed,
      card,
      stripOnPath: area(strip, path),
      cardOnPath: area(card, path),
      continueSpeed: area(cont, speed),
      pathArea: path ? path.width * path.height : 0,
      walkMs: document.querySelector("[data-qa=pd-field]")?.getAttribute("data-walk-ms") || "",
      offers: [...document.querySelectorAll("[data-qa=pd-upgrade-card]")].map((el) => ({
        id: el.getAttribute("data-id"),
        h: Math.round(el.getBoundingClientRect().height),
        text: (el.textContent || "").replace(/\s+/g, " ").trim(),
      })),
    };
  });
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

{
  const { context, page, errors } = await openAt(390, 844, 0);
  await page.waitForSelector("[data-qa=pd-slot]");
  const hintMs = await page.evaluate(() => new Promise((resolve) => {
    const t0 = performance.now();
    const seen = () => !!document.querySelector("[data-qa=pd-hint]");
    if (seen()) return resolve(Math.round(performance.now() - t0));
    const id = setInterval(() => {
      if (seen()) {
        clearInterval(id);
        resolve(Math.round(performance.now() - t0));
      }
    }, 16);
  }));
  report.hintMs = hintMs;
  report.hintText = await text(page, "[data-qa=pd-hint]");
  await page.screenshot({ path: "/workspace/screenshots/feel-hint-390.png" });
  await page.mouse.click(330, 180);
  await page.waitForTimeout(80);
  report.wrongPlace = { phase: await phase(page), hearts: await text(page, "[data-qa=pd-hearts]"), hint: await page.locator("[data-qa=pd-hint]").count() };
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await waitPhase(page, "walk");
  const walkT = Date.now();
  await page.waitForSelector("[data-qa=pd-card]");
  report.tutorialWalk = Date.now() - walkT;
  report.framesTutorial = await framesOf(page);
  const kind = await answer(page, true);
  const slipT = Date.now();
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") === "slide");
  await page.waitForTimeout(40);
  await page.screenshot({ path: "/workspace/screenshots/feel-tutorial-slip-390.png" });
  report.tutorialSlip = { kind, ...(await rects(page)) };
  await page.waitForSelector("[data-qa=pd-why]");
  report.tutorialWhyDelay = Date.now() - slipT;
  await page.waitForTimeout(700);
  report.tutorialFrozen = await rects(page);
  await page.screenshot({ path: "/workspace/screenshots/feel-why-390.png" });
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-results]");
  report.tutorialAfterContinue = await text(page, "[data-qa=pd-results]");
  report.errorsHint = errors;
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 0);
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.waitForSelector("[data-qa=pd-card]");
  const t0 = Date.now();
  await answer(page, false);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") === "travel" || document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "hit");
  await page.screenshot({ path: "/workspace/screenshots/feel-beam-390.png" });
  report.beam = { ms: Date.now() - t0, ...(await rects(page)), juice: await page.evaluate(() => window.__sqJuice || []) };
  await page.waitForSelector("[data-qa=pd-results]");
  await page.waitForTimeout(80);
  await page.screenshot({ path: "/workspace/screenshots/feel-results-390.png" });
  report.results390 = { hero: await text(page, "[data-qa=pd-hero]"), score: await text(page, "[data-qa=pd-score]") };
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 20000 });
  const t0 = Date.now();
  const kind = await answer(page, true);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip") === "slide");
  await page.waitForTimeout(50);
  await page.screenshot({ path: "/workspace/screenshots/feel-miss-390.png" });
  const during = await rects(page);
  await page.waitForSelector("[data-qa=pd-why]");
  const whyDelay = Date.now() - t0;
  await page.waitForTimeout(400);
  const why = await rects(page);
  await page.screenshot({ path: "/workspace/screenshots/feel-why-mission-390.png" });
  await page.waitForTimeout(600);
  const frozen = await phase(page);
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-wave-clear]", { timeout: 4000 });
  await page.waitForTimeout(40);
  await page.screenshot({ path: "/workspace/screenshots/feel-stamp-390.png" });
  const stamp = await rects(page);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  await page.waitForTimeout(80);
  await page.screenshot({ path: "/workspace/screenshots/feel-upgrade-heart-390.png" });
  const upgrade = await rects(page);
  report.missionMiss = { kind, whyDelay, during, why, frozen, stamp, upgrade };
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 20000 });
  await answer(page, false);
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-beam") === "travel");
  await page.screenshot({ path: "/workspace/screenshots/feel-beam-mission-390.png" });
  report.missionBeam = await rects(page);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  report.upgradeFull = await rects(page);
  await page.screenshot({ path: "/workspace/screenshots/feel-upgrade-390.png" });
  const picked = Date.now();
  await page.locator("[data-qa=pd-upgrade-card][data-id=streak]").click();
  await waitPhase(page, "walk");
  const walkStart = Date.now();
  report.pickLag = walkStart - picked;
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
  report.walk1x = Date.now() - walkStart;
  report.walk1xAttr = await page.locator("[data-qa=pd-field]").getAttribute("data-walk-ms");
  await answer(page, false);
  await page.waitForFunction(() => (document.querySelector("[data-qa=pd-streak]")?.textContent || "").includes("x"));
  await page.screenshot({ path: "/workspace/screenshots/feel-streak-390.png" });
  report.streak = { score: await text(page, "[data-qa=pd-score]"), badge: await text(page, "[data-qa=pd-streak]"), float: await text(page, "[data-qa=pd-streak-float]"), hud: await text(page, "[data-qa=pd-hud]") };
  report.framesMission = await framesOf(page);
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1, {}, "1.5");
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 15000 });
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  await page.locator("[data-qa=pd-upgrade-card]").first().click();
  await waitPhase(page, "walk");
  const t = Date.now();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  report.walk15 = { ms: Date.now() - t, attr: await page.locator("[data-qa=pd-field]").getAttribute("data-walk-ms") };
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1, {}, "2.3");
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  await answer(page, false);
  await page.waitForSelector("[data-qa=pd-upgrade]");
  await page.locator("[data-qa=pd-upgrade-card]").first().click();
  await waitPhase(page, "walk");
  const t = Date.now();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 10000 });
  report.walk23 = { ms: Date.now() - t, attr: await page.locator("[data-qa=pd-field]").getAttribute("data-walk-ms"), speed: await text(page, "[data-qa=pd-walk-speed]") };
  await page.screenshot({ path: "/workspace/screenshots/feel-speed-390.png" });
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 0, {}, "2.3");
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await waitPhase(page, "walk");
  const t = Date.now();
  await page.waitForSelector("[data-qa=pd-card]");
  report.tutorialAt23 = Date.now() - t;
  report.tutorialSpeed = await text(page, "[data-qa=pd-walk-speed]");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-qa=pd-slot]");
  report.persist = await page.evaluate(() => ({
    key: localStorage.getItem("sq.v1.ui.walkMul"),
    keys: Object.keys(localStorage).filter((k) => k.startsWith("sq.v1")),
  }));
  report.persistLabel = await text(page, "[data-qa=pd-walk-speed]");
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1, { reduceMotion: true, sound: false, haptics: false }, "2.3");
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
  await answer(page, true);
  await page.waitForFunction(() => {
    const slip = document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip");
    return slip === "fade" || !!document.querySelector("[data-qa=pd-why]");
  });
  await page.screenshot({ path: "/workspace/screenshots/feel-miss-reduce.png" });
  report.reduceSlip = await rects(page);
  await page.waitForSelector("[data-qa=pd-why]");
  await page.waitForSelector("[data-qa=pd-continue]");
  report.reduceWhy = await rects(page);
  const cues = await page.evaluate(() => ({ cue: window.__sqCue || [], haptic: window.__sqHaptic || [] }));
  await page.locator("[data-qa=pd-continue]").click();
  await page.waitForSelector("[data-qa=pd-upgrade]");
  report.reduceUpgrade = await rects(page);
  await page.locator("[data-qa=pd-upgrade-card]").first().click();
  await waitPhase(page, "walk");
  report.reduceSpeedAnim = await page.evaluate(() => {
    const el = document.querySelector("[data-qa=pd-walk-speed]");
    return el ? getComputedStyle(el).animationName : "missing";
  });
  const t = Date.now();
  await page.waitForSelector("[data-qa=pd-card]", { timeout: 10000 });
  report.reduceWalk = { ms: Date.now() - t, attr: await page.locator("[data-qa=pd-field]").getAttribute("data-walk-ms") };
  report.reduceCues = cues;
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  await page.waitForSelector("[data-qa=play-next]");
  report.arcade390 = await page.evaluate(() => {
    const el = document.querySelector("[data-qa=play-next]");
    const tabs = document.querySelector(".sq-tabs");
    const still = document.querySelector(".sq-arcade-still");
    const r = el.getBoundingClientRect();
    const t = tabs?.getBoundingClientRect();
    return {
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      height: Math.round(r.height),
      left: Math.round(r.left),
      tabTop: t ? Math.round(t.top) : null,
      mission: document.querySelector("[data-qa=mission-ready]")?.textContent || "",
      still: !!still,
      more: document.querySelectorAll("[data-qa=more-games]").length,
      text: (el.textContent || "").replace(/\s+/g, " ").trim(),
    };
  });
  await page.screenshot({ path: "/workspace/screenshots/feel-arcade-390.png" });
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 5);
  await page.waitForSelector("[data-qa=more-games]");
  report.more = await text(page, "[data-qa=more-games]");
  await page.screenshot({ path: "/workspace/screenshots/feel-more-390.png" });
  await context.close();
}

async function sizePass(w, h, tag) {
  const out = {};
  {
    const { context, page } = await openAt(w, h, 0);
    await page.waitForSelector("[data-qa=pd-hint]", { timeout: 4000 }).catch(() => {});
    await page.screenshot({ path: `/workspace/screenshots/feel-hint-${tag}.png` });
    out.hint = await text(page, "[data-qa=pd-hint]");
    await context.close();
  }
  {
    const { context, page } = await openAt(w, h, 1, {}, "2.3");
    await page.locator("[data-qa=play-next]").click();
    await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
    await answer(page, true);
    await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-slip"));
    await page.waitForTimeout(40);
    await page.screenshot({ path: `/workspace/screenshots/feel-miss-${tag}.png` });
    out.miss = await rects(page);
    await page.waitForSelector("[data-qa=pd-why]");
    out.why = await rects(page);
    await page.locator("[data-qa=pd-continue]").click();
    await page.waitForSelector("[data-qa=pd-upgrade]");
    await page.screenshot({ path: `/workspace/screenshots/feel-upgrade-${tag}.png` });
    out.upgrade = await rects(page);
    await context.close();
  }
  {
    const { context, page } = await openAt(w, h, 1, {}, "2.3");
    await page.locator("[data-qa=play-next]").click();
    await page.waitForSelector("[data-qa=pd-card]", { timeout: 12000 });
    await answer(page, false);
    await page.waitForSelector("[data-qa=pd-upgrade]");
    await page.locator("[data-qa=pd-upgrade-card][data-id=streak]").click();
    await page.waitForSelector("[data-qa=pd-card]", { timeout: 10000 });
    await answer(page, false);
    await page.waitForFunction(() => (document.querySelector("[data-qa=pd-streak]")?.textContent || "").includes("x"));
    await page.screenshot({ path: `/workspace/screenshots/feel-streak-${tag}.png` });
    out.streak = { score: await text(page, "[data-qa=pd-score]"), badge: await text(page, "[data-qa=pd-streak]") };
    await context.close();
  }
  {
    const { context, page } = await openAt(w, h, 0);
    await page.locator("[data-qa=pd-slot]").click({ force: true });
    await page.waitForSelector("[data-qa=pd-card]");
    await answer(page, false);
    await page.waitForSelector("[data-qa=pd-results]");
    await page.screenshot({ path: `/workspace/screenshots/feel-results-${tag}.png` });
    const fit = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scroll: document.querySelector(".sq-pd-results")?.scrollTop || 0, hero: document.querySelector("[data-qa=pd-hero]")?.textContent || "" }));
    out.results = fit;
    await context.close();
  }
  {
    const { context, page } = await openAt(w, h, 1);
    await page.waitForSelector("[data-qa=play-next]");
    out.arcade = await page.evaluate(() => {
      const r = document.querySelector("[data-qa=play-next]").getBoundingClientRect();
      return { top: Math.round(r.top), height: Math.round(r.height), mission: document.querySelector("[data-qa=mission-ready]")?.textContent || "" };
    });
    await page.screenshot({ path: `/workspace/screenshots/feel-arcade-${tag}.png` });
    await context.close();
  }
  return out;
}

report.size375 = await sizePass(375, 667, "375");
report.size844 = await sizePass(844, 390, "844");

{
  const { context, page } = await openAt(390, 844, 0);
  await page.locator("[data-qa=pd-slot]").click({ force: true });
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  await page.getByRole("button", { name: "Stay" }).click();
  await page.waitForSelector("[data-qa=pd-card]");
  await page.locator("[data-qa=pd-quit]").click();
  await page.waitForSelector("text=Leave this run?");
  report.quit = true;
  await context.close();
}

{
  const { context, page } = await openAt(390, 844, 1);
  const fit = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  report.fit390 = fit;
  await context.close();
}

console.log(JSON.stringify({ blocked: blocked.length, report }, null, 2));
await browser.close();
