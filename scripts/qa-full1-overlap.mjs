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
const browser = await playwright.chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
async function openAt(width, height, seed) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    timezoneId: "America/Chicago",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  await context.addInitScript((clears) => {
    localStorage.clear();
    localStorage.setItem("sq.v1.profile", JSON.stringify({ sound: true, haptics: true, reduceMotion: false, callsign: "CoachRufus", level: 1, xp: 0, coins: 0, streak: 0, lastPlayDate: "", seenIntro: {}, seenBeats: {}, seenOutro: {}, lastHero: "vex", lastMain: "damage_boost", lastBackup: "more_time", lastPlanId: "", bossesBeaten: {}, totals: { runs: 0, wins: 0, answered: 0, correct: 0 }, gear: null, base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 }, reviews: {} }));
    localStorage.setItem("sq.v1.settings", JSON.stringify({ sound: true, haptics: true, reduceMotion: false, callsign: "CoachRufus" }));
    if (clears) localStorage.setItem("sq.v1.ui.coreClears", String(clears));
    localStorage.setItem("sq.v1.ui.walkMul", "2.3");
  }, seed);
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (url.includes("script.google.com") || url.includes("script.googleusercontent.com")) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  await page.goto("http://127.0.0.1:8081/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    const band = document.createElement("div");
    band.style.cssText = "position:fixed;left:0;top:0;right:0;height:56px;z-index:80;pointer-events:none;";
    document.documentElement.appendChild(band);
  });
  return { context, page };
}
function area(a, b) {
  if (!a || !b) return 0;
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? Math.round(w * h) : 0;
}
async function dress(page) {
  return page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rock: box(".sq-pd-rock"),
      tufts: [...document.querySelectorAll(".sq-pd-tuft")].map((el) => el.getBoundingClientRect()),
      sign: box("[data-qa=pd-sign]"),
      slot: box("[data-qa=pd-slot]"),
      speed: box("[data-qa=pd-walk-speed]"),
      cont: box("[data-qa=pd-continue]"),
      hud: box("[data-qa=pd-hud]"),
      quit: box("[data-qa=pd-quit]"),
    };
  });
}
const out = {};
for (const [w, h, tag] of [[390, 844, "390"], [375, 667, "375"], [844, 390, "844"]]) {
  const { context, page } = await openAt(w, h, 0);
  await page.waitForSelector("[data-qa=pd-slot]");
  const open = await dress(page);
  const controls = [open.slot, open.speed, open.hud, open.quit].filter(Boolean);
  const bits = [open.rock, open.sign, ...open.tufts].filter(Boolean);
  let cover = 0;
  for (const bit of bits) for (const control of controls) cover += area(bit, control);
  out[tag] = { scroll: [open.scrollWidth, open.clientWidth], cover, sign: open.sign, rock: open.rock };
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 1);
  await page.locator("[data-qa=play-next]").click();
  await page.waitForSelector("[data-qa=pd-card]");
  const prompt = (await page.locator(".sq-pd-card .sq-prompt").innerText()).replace(/\s+/g, " ").trim();
  const right = mc.get(prompt);
  const tiles = page.locator(".sq-pd-card .sq-tile");
  const n = await tiles.count();
  let wrong = 0;
  for (let i = 0; i < n; i++) {
    const label = (await tiles.nth(i).innerText()).replace(/\s+/g, " ").trim();
    if (label !== right) { wrong = i; break; }
  }
  const t0 = Date.now();
  await tiles.nth(wrong).click();
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "slip");
  const slip = Date.now() - t0;
  await page.waitForFunction(() => document.querySelector("[data-qa=pd-field]")?.getAttribute("data-phase") === "why");
  const why = Date.now() - t0;
  const whyBox = await dress(page);
  const controls = [whyBox.cont, whyBox.speed, whyBox.hud].filter(Boolean);
  const bits = [whyBox.rock, whyBox.sign, ...whyBox.tufts].filter(Boolean);
  let cover = 0;
  for (const bit of bits) for (const control of controls) cover += area(bit, control);
  out.why = { slip, why, gap: why - slip, cover, cont: whyBox.cont, speed: whyBox.speed };
  await context.close();
}
{
  const { context, page } = await openAt(390, 844, 1);
  await page.getByRole("button", { name: "Me" }).click();
  await page.getByRole("button", { name: "Settings and tools" }).click();
  await page.waitForSelector("[data-qa=settings]");
  out.about = await page.locator("[data-qa=settings]").innerText();
  await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
