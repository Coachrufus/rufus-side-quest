import playwright from "playwright";
import { mkdirSync, readFileSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });
const plan = JSON.parse(readFileSync("/workspace/public/plans/how-engines-work.v1.sq.json", "utf8"));
const levelIds = plan.units.flatMap((unit) => unit.levels.map((level) => level.level_id));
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
  deviceScaleFactor: 2,
  timezoneId: "America/Chicago",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
});
await context.addInitScript((ids) => {
  const profile = {
    sound: false,
    haptics: false,
    reduceMotion: true,
    callsign: "CoachRufus",
    level: 1,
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
    gear: { id: "battery", rarity: "rare" },
    base: { library: 0, forge: 0, lab: 0, vault: 0, arena: 0, lastCollect: 0, boostUntil: 0 },
    reviews: {},
  };
  localStorage.setItem("sq.v1.profile", JSON.stringify(profile));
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
page.setDefaultTimeout(12000);
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

async function shot(name) {
  await page.screenshot({ path: `/workspace/screenshots/${name}.png` });
  console.log("shot", name);
}

async function textOf(locator) {
  if (!(await locator.count())) return "";
  return ((await locator.first().innerText()) || "").replace(/\s+/g, " ").trim();
}

async function answer(forceWrong = false) {
  const coach = page.locator(".sq-coach");
  if (await coach.count()) await coach.click().catch(() => {});
  const statement = await textOf(page.locator(".sq-tf-card, .sq-statement"));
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
    const tile = page.getByRole("button", { name: forceWrong ? undefined : fillWord, exact: true }).filter({ hasText: fillWord });
    if (!forceWrong && (await tile.count())) await tile.first().click();
    else {
      const bank = page.locator(".sq-bank .sq-tile");
      const n = await bank.count();
      for (let i = 0; i < n; i++) {
        const text = ((await bank.nth(i).innerText()) || "").trim();
        if (forceWrong ? text !== fillWord : text === fillWord) {
          await bank.nth(i).click();
          break;
        }
      }
    }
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
        if (text && text !== right) {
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
    await page.getByRole("button", { name: forceWrong ? "False" : "True", exact: true }).click();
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

function rectScript() {
  const box = (el) => {
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 180) };
  };
  return { box };
}

async function measure(tag) {
  const data = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220) };
    };
    const quit = document.querySelector(".sq-back-match");
    const next = document.querySelector("[data-qa=results-next]");
    const replay = document.querySelector("[data-qa=results-replay]");
    const tabs = document.querySelector(".sq-tabs");
    const hit = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      const found = document.elementFromPoint(x, y);
      return { x: Math.round(x), y: Math.round(y), tag: found ? found.tagName : "", text: found ? (found.innerText || found.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 80) : "", qa: found ? found.getAttribute("data-qa") : "", cls: found ? found.className : "" };
    };
    const play = document.querySelector("[data-qa=play-next], .sq-hub .sq-hero-tile");
    const modes = [...document.querySelectorAll(".sq-hub .sq-mode")].slice(0, 2).map(box);
    return {
      vw: innerWidth,
      vh: innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollTop: document.scrollingElement ? document.scrollingElement.scrollTop : 0,
      quit: box(quit),
      quitHit: hit(quit),
      hud: box(document.querySelector(".sq-hud-in")),
      arena: box(document.querySelector(".sq-arena")),
      send: box(document.querySelector("[data-qa=send-wave]")),
      ult: box(document.querySelector("[data-qa=ult]")),
      jam: box(document.querySelector("[data-qa=jam]")),
      over: box(document.querySelector("[data-qa=overdrive]")),
      next: box(next),
      replay: box(replay),
      nextHit: hit(next),
      replayHit: hit(replay),
      tabs: box(tabs),
      play: box(play),
      modes,
      radial: box(document.querySelector("[data-qa=radial]")),
      bubbles: [...document.querySelectorAll("[data-qa=radial] .sq-bubble")].map((el) => ({ ...box(el), disabled: el.disabled })),
      heroes: [...document.querySelectorAll(".sq-hero-row > button")].map(box),
      gear: box(document.querySelector(".sq-sheet p, .sq-panel p")),
    };
  });
  console.log("measure", tag, JSON.stringify(data));
  return data;
}

async function skipBrief() {
  const skip = page.getByRole("button", { name: "Skip" });
  if (await skip.count()) await skip.click();
}

async function backToArcade() {
  const tab = page.locator(".sq-tabs button", { hasText: "Arcade" });
  if (await tab.count()) {
    await tab.click();
    await page.waitForTimeout(300);
    return;
  }
  const map = page.getByRole("button", { name: "Map", exact: true });
  if (await map.count()) await map.first().click();
  await page.waitForTimeout(200);
  if (await tab.count()) await tab.click();
  await page.waitForTimeout(250);
}

async function latestPace() {
  return page.evaluate(async () => {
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
    const row = rows[rows.length - 1];
    if (!row) return null;
    const pace = row.pace || {};
    const share = (pace.qMs + pace.gameMs) > 0 ? pace.qMs / (pace.qMs + pace.gameMs) : 0;
    return { mode: row.mode, result: row.result, note: row.note, score: row.score, medalRank: row.medalRank, pace, share, waves: row.waves };
  });
}

async function leave() {
  await page.getByRole("button", { name: "Quit" }).click();
  await page.getByRole("button", { name: "Leave" }).click();
  await page.waitForTimeout(500);
}

async function openDrop() {
  await page.getByRole("button", { name: "Drop Zone", exact: true }).click();
  await page.waitForTimeout(400);
  await skipBrief();
}

async function openHold() {
  await page.getByRole("button", { name: "Hold the Line", exact: true }).click();
  await page.waitForTimeout(400);
  await skipBrief();
}

async function playDrop(tag, full) {
  await openDrop();
  const start = Date.now();
  let hudShot = false;
  let cardShot = false;
  let answered = 0;
  while (Date.now() - start < 140000) {
    if (await page.locator("[data-qa=results-next], [data-qa=results-medal]").count()) break;
    if (await page.locator("[data-qa=contract]").count()) {
      await page.locator("[data-qa=contract] button").first().click();
      await page.waitForTimeout(200);
      continue;
    }
    if (await page.locator("[data-qa=extract-card]").count()) {
      if (!cardShot) {
        await shot(`dz-extract-${tag}`);
        await measure(`drop-card-${tag}`);
        cardShot = true;
      }
      if (!full) {
        await page.locator("[data-qa=extract]").click();
        break;
      }
      await page.locator("[data-qa=push]").click();
      await page.waitForTimeout(150);
      continue;
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      await page.waitForTimeout(700);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator("[data-qa=beat]").count()) {
      const crate = page.locator("[data-qa=crate]");
      if (await crate.count()) await crate.first().click().catch(() => {});
      const dash = page.locator("[data-qa=dash]");
      if (await dash.count()) await dash.click().catch(() => {});
      const mark = page.locator("[data-qa=target]");
      if (await mark.count()) await mark.click().catch(() => {});
      await page.waitForTimeout(250);
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      if (!hudShot) {
        await measure(`drop-hud-${tag}`);
        await shot(`dz-hud-${tag}`);
        hudShot = true;
        if (!full) {
          await page.waitForTimeout(400);
          await leave();
          break;
        }
      }
      await page.waitForTimeout(3000);
      const wrong = answered === 2;
      await answer(wrong);
      answered += 1;
      await page.waitForTimeout(150);
      continue;
    }
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(400);
  if (await page.locator("[data-qa=results-next]").count()) {
    await measure(`drop-results-${tag}`);
    await shot(`dz-results-${tag}`);
  }
  const pace = await latestPace();
  console.log("drop-pace", tag, JSON.stringify(pace));
}

async function playHold(tag, full) {
  await openHold();
  const start = Date.now();
  let answered = 0;
  let hudShot = false;
  let radialShot = false;
  let jamShot = false;
  let waveShot = false;
  let mixShot = false;
  let sellDone = false;
  let bought = false;
  let logged2 = false;
  while (Date.now() - start < 160000) {
    if (await page.locator("[data-qa=results-next]").count()) break;
    const wave = await page.locator("[data-qa=hold-line]").getAttribute("data-wave").catch(() => "0");
    const scrap = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap").catch(() => "");
    const beats = Number(await page.locator("[data-qa=hold-line]").getAttribute("data-beats").catch(() => "0"));
    if (wave === "2" && !logged2) {
      console.log("wave2", tag, scrap);
      logged2 = true;
    }
    if (await page.locator(".sq-why.bad button.sq-gold").count()) {
      if (!jamShot && (await page.locator("[data-qa=jam]").count())) {
        await measure(`jam-${tag}`);
        await shot(`hl-jam-${tag}`);
        jamShot = true;
      }
      await page.waitForTimeout(800);
      await page.locator(".sq-why.bad button.sq-gold").click();
      continue;
    }
    if (await page.locator(".sq-prompt, .sq-tf-card, .sq-statement").count()) {
      if (!hudShot) {
        if (await page.locator("[data-qa=send-wave]").count()) await measure(`send-${tag}`);
        await measure(`hold-hud-${tag}`);
        await shot(`hl-hud-${tag}`);
        hudShot = true;
        if (full && !bought) {
          await page.locator(".sq-pad-on").first().click();
          await page.waitForTimeout(200);
          const buy = page.locator("[data-qa=radial] .sq-bubble").first();
          if (await buy.count() && (await buy.isEnabled())) {
            await buy.click();
            bought = true;
          }
        }
        if (!full) {
          await page.waitForTimeout(300);
          await leave();
          break;
        }
      }
      if (!waveShot && Number(wave) >= 1) {
        await page.waitForTimeout(800);
        await shot(`hl-wave-${tag}`);
        waveShot = true;
      }
      if (!mixShot && Number(wave) >= 4) {
        await shot(`hl-mix-${tag}`);
        mixShot = true;
      }
      const think = answered === 3 ? 1000 : 3000;
      await page.waitForTimeout(think);
      const wrong = answered === 1 || answered === 3;
      await answer(wrong);
      answered += 1;
      await page.waitForTimeout(120);
      continue;
    }
    if (await page.locator("[data-qa=command]").count()) {
      if (full && beats >= 8) {
        await page.waitForTimeout(6800);
        await leave();
        break;
      }
      if (full && !radialShot) {
        const pads = page.locator(".sq-pad-on");
        const n = await pads.count();
        let best = 0;
        let bestX = -1;
        for (let i = 0; i < n; i++) {
          const x = (await pads.nth(i).boundingBox())?.x ?? 0;
          if (x > bestX) {
            bestX = x;
            best = i;
          }
        }
        await pads.nth(best).click();
        await page.waitForTimeout(250);
        await measure(`radial-${tag}`);
        await shot(`hl-radial-${tag}`);
        radialShot = true;
        await page.locator("canvas.sq-board").click({ position: { x: 8, y: 8 } }).catch(() => {});
      }
      if (full && !sellDone && answered >= 5 && (await page.locator(".sq-pad-on").count())) {
        await page.locator(".sq-pad-on").first().click();
        await page.waitForTimeout(200);
        const sell = page.getByRole("button", { name: /Sell 60%/ });
        if (await sell.count()) {
          const before = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap");
          await sell.click();
          await page.waitForTimeout(200);
          const after = await page.locator("[data-qa=hold-line]").getAttribute("data-scrap");
          console.log("sell", tag, before, after);
          sellDone = true;
        } else {
          await page.locator("canvas.sq-board").click({ position: { x: 8, y: 8 } }).catch(() => {});
        }
      }
      if (full && answered >= 3 && (await page.locator("[data-qa=overdrive]").count()) === 0) {
        await page.locator(".sq-pad-on").first().click().catch(() => {});
        await page.waitForTimeout(150);
        if (await page.locator("[data-qa=overdrive]").count()) await shot(`hl-overdrive-${tag}`);
        if (await page.locator("[data-qa=radial]").count()) {
          await page.locator("canvas.sq-board").click({ position: { x: 8, y: 8 } }).catch(() => {});
        }
      }
      await page.waitForTimeout(300);
      continue;
    }
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(400);
  if (await page.locator("[data-qa=results-next]").count()) {
    await measure(`hold-results-${tag}`);
    await shot(`hl-results-${tag}`);
  }
  const pace = await latestPace();
  console.log("hold-pace", tag, JSON.stringify(pace));
}

async function arcade(tag) {
  await measure(`arcade-${tag}`);
  await shot(`arcade-${tag}`);
}

async function loadout(tag) {
  await page.getByRole("button", { name: "Me" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Gear up" }).click();
  await page.waitForTimeout(300);
  await measure(`loadout-${tag}`);
  await shot(`loadout-${tag}`);
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Arcade" }).click();
  await page.waitForTimeout(250);
}

await page.addStyleTag({ content: "body::before{content:'';position:fixed;left:0;right:0;top:0;height:56px;pointer-events:none;z-index:80;background:rgba(20,33,61,.35)}" });
await page.setViewportSize({ width: 844, height: 390 });
await page.goto("http://127.0.0.1:8081/", { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await arcade("844");

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
await arcade("390");
await loadout("390");
await playDrop("390", true);
await backToArcade();
await playHold("390", true);

await page.setViewportSize({ width: 375, height: 667 });
await backToArcade();
await page.waitForTimeout(300);
await arcade("375");
await loadout("375");
await playDrop("375", true);
await backToArcade();
await playHold("375", true);

await page.setViewportSize({ width: 844, height: 390 });
await backToArcade();
await page.waitForTimeout(300);
await playDrop("844", false);
await backToArcade();
await playHold("844", false);

console.log("blocked", blocked.length);
console.log("errors", errors.slice(0, 15));
await browser.close();
