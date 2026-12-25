import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as COLORS, r as accentHex } from "./router-CXjzNvQw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DlbMWa3l.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GRADED$1 = /* @__PURE__ */ new Set([
	"mc",
	"tf",
	"order",
	"match",
	"fill"
]);
function accentOf(plan) {
	return accentHex(plan.theme.accent);
}
var TIER_NAME = [
	"New",
	"Rookie",
	"Bronze",
	"Silver",
	"Gold",
	"Mastered"
];
/** Correct answers among the last 3 graded attempts. */
function checkStrength(attempts) {
	return attempts.slice(-3).filter((a) => a.correct).length;
}
/**
* 0 New, 1 Rookie (any attempt), 2 Bronze (avg >= 1.5),
* 3 Silver (avg >= 2.2 and every check >= 1), 4 Gold (every check = 3),
* 5 Mastered (Gold and the unit boss is beaten).
*/
function levelTier(strengths, attemptCount, bossBeaten) {
	if (attemptCount <= 0 || strengths.length === 0) return 0;
	const avg = strengths.reduce((s, n) => s + n, 0) / strengths.length;
	const allAtLeast1 = strengths.every((n) => n >= 1);
	const all3 = strengths.every((n) => n >= 3);
	let tier = 1;
	if (avg >= 1.5) tier = 2;
	if (avg >= 2.2 && allAtLeast1) tier = 3;
	if (all3) tier = 4;
	if (tier >= 4 && bossBeaten) tier = 5;
	return tier;
}
function starsForTier(tier) {
	if (tier >= 4) return 3;
	if (tier >= 3) return 2;
	if (tier >= 2) return 1;
	return 0;
}
function isUnitOpen(unitIndex, bossesBeaten) {
	if (unitIndex <= 0) return true;
	return bossesBeaten[unitIndex - 1] === true;
}
function isLevelOpen(unitIndex, levelIndex, tiers, bossesBeaten) {
	if (!isUnitOpen(unitIndex, bossesBeaten)) return false;
	if (levelIndex <= 0) return true;
	return (tiers[unitIndex]?.[levelIndex - 1] ?? 0) >= 2;
}
function isBossOpen(unitIndex, tiers, bossesBeaten) {
	if (!isUnitOpen(unitIndex, bossesBeaten)) return false;
	const row = tiers[unitIndex] ?? [];
	return row.length > 0 && row.every((t) => t >= 2);
}
function addDays(isoDate, days) {
	const [y, m, d] = isoDate.split("-").map(Number);
	const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
	dt.setUTCDate(dt.getUTCDate() + days);
	return dt.toISOString().slice(0, 10);
}
function todayISO(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
/** One guard for every way a boss can start. Cleared means every level is bronze. */
function bossUnlocked(unitIndex, tiers, bossesBeaten) {
	return isBossOpen(unitIndex, tiers, bossesBeaten);
}
function bossAllowed(_entry, unitIndex, tiers, bossesBeaten) {
	return bossUnlocked(unitIndex, tiers, bossesBeaten);
}
function blockingLevel(unitIndex, levelIndex, tiers, titles) {
	const row = titles[unitIndex] ?? [];
	if (levelIndex === "boss") {
		const idx = (tiers[unitIndex] ?? []).findIndex((tier) => tier < 2);
		const level = idx < 0 ? 0 : idx;
		return {
			unitIndex,
			levelIndex: level,
			title: row[level] ?? "this level"
		};
	}
	if (levelIndex > 0) {
		const prev = levelIndex - 1;
		return {
			unitIndex,
			levelIndex: prev,
			title: row[prev] ?? "the previous level"
		};
	}
	const prevUnit = Math.max(0, unitIndex - 1);
	const prevTitles = titles[prevUnit] ?? [];
	const last = Math.max(0, prevTitles.length - 1);
	return {
		unitIndex: prevUnit,
		levelIndex: last,
		title: prevTitles[last] ?? "the previous level"
	};
}
var MODES$1 = [
	{
		id: "drop_zone",
		name: "Drop Zone",
		tagline: "Short rounds. Right answers hit hard.",
		emblem: "drop",
		status: "ready",
		scopes: [
			"level",
			"unit",
			"world"
		],
		usesExplain: false,
		minPlayerLevel: 1,
		component: "DropZone",
		resultFields: [
			"result",
			"accuracy",
			"best_combo",
			"damage",
			"fastest",
			"answered",
			"waves",
			"xp",
			"coins",
			"rank",
			"missed"
		],
		lockNote: ""
	},
	{
		id: "hold_the_line",
		name: "Hold the Line",
		tagline: "Build towers. Answers fire overdrive.",
		emblem: "shield",
		status: "ready",
		scopes: ["level", "unit"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: "HoldLine",
		resultFields: [
			"result",
			"waves",
			"lives",
			"accuracy",
			"best_combo",
			"towers",
			"overdrives",
			"leaks",
			"score",
			"xp",
			"coins",
			"rank",
			"wave_scores",
			"missed"
		],
		lockNote: ""
	},
	{
		id: "boss_raid",
		name: "Boss Raid",
		tagline: "One boss. No second chances.",
		emblem: "crown",
		status: "ready",
		scopes: ["boss", "unit"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: "BossRaid",
		resultFields: [
			"result",
			"time",
			"accuracy",
			"parries",
			"best_combo",
			"damage",
			"rank",
			"missed"
		],
		lockNote: ""
	},
	{
		id: "pickem",
		name: "Pick'em",
		tagline: "Call it before the clock.",
		emblem: "chart",
		status: "ready",
		scopes: [
			"level",
			"unit",
			"world"
		],
		usesExplain: false,
		minPlayerLevel: 1,
		component: "Pickem",
		resultFields: [
			"result",
			"accuracy",
			"score",
			"coins",
			"hit_rate",
			"calibration"
		],
		lockNote: ""
	},
	{
		id: "idle_base",
		name: "Idle Base",
		tagline: "A camp that studies while you rest.",
		emblem: "camp",
		status: "ready",
		scopes: ["world"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: "IdleBase",
		resultFields: ["result", "score"],
		lockNote: ""
	},
	{
		id: "card_battle",
		name: "Card Battle",
		tagline: "Play your notes as cards.",
		emblem: "scroll",
		status: "soon",
		scopes: ["level"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: null,
		resultFields: ["result", "score"],
		lockNote: "On the roadmap"
	},
	{
		id: "escape_room",
		name: "Escape Room",
		tagline: "Locks open when the facts do.",
		emblem: "key",
		status: "soon",
		scopes: ["level"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: null,
		resultFields: ["result", "score"],
		lockNote: "On the roadmap"
	},
	{
		id: "block_blast",
		name: "Block Blast",
		tagline: "Clear blocks with clean answers.",
		emblem: "bolt",
		status: "soon",
		scopes: ["level"],
		usesExplain: false,
		minPlayerLevel: 1,
		component: null,
		resultFields: ["result", "score"],
		lockNote: "On the roadmap"
	}
];
function modeById(id) {
	return MODES$1.find((m) => m.id === id);
}
var READY = new Set(MODES$1.filter((mode) => mode.status === "ready" && mode.id !== "idle_base" && mode.id !== "boss_raid").map((mode) => mode.id));
function modeFromHint(hint) {
	const found = MODES$1.find((mode) => mode.id === hint);
	if (found && READY.has(found.id)) return {
		id: found.id,
		label: found.name
	};
	return {
		id: "drop_zone",
		label: "Drop Zone"
	};
}
function nextFromPlan(plan, tiers, bosses, reviews, today, skipReview = false) {
	const flat = plan.units.flatMap((unit, unitIndex) => unit.levels.map((level, levelIndex) => ({
		unit,
		unitIndex,
		level,
		levelIndex
	})));
	const total = Math.max(1, flat.length);
	const due = reviews.find((row) => row.due <= today);
	if (!skipReview && due) {
		const found = flat.find((row) => row.level.level_id === due.levelId) ?? flat[0];
		const tier = found ? tiers[found.unitIndex]?.[found.levelIndex] ?? 0 : 0;
		return pack(plan, {
			...found,
			tier
		}, "review", true, total, "drop_zone", "Review");
	}
	for (let unitIndex = 0; unitIndex < plan.units.length; unitIndex++) {
		if (!isUnitOpen(unitIndex, bosses)) break;
		const unit = plan.units[unitIndex];
		const openLevels = unit.levels.map((level, levelIndex) => ({
			level,
			levelIndex,
			open: isLevelOpen(unitIndex, levelIndex, tiers, bosses),
			tier: tiers[unitIndex]?.[levelIndex] ?? 0
		}));
		const uncleared = openLevels.find((row) => row.open && row.tier < 2);
		if (uncleared) {
			const kind = unitIndex > 0 && uncleared.levelIndex === 0 && bosses[unitIndex - 1] === true ? "region" : "level";
			const hint = modeFromHint(uncleared.level.mode_hints?.[0]);
			return pack(plan, {
				unit,
				unitIndex,
				level: uncleared.level,
				levelIndex: uncleared.levelIndex,
				tier: uncleared.tier
			}, kind, false, total, hint.id, hint.label);
		}
		if (openLevels.length > 0 && openLevels.every((row) => row.tier >= 2) && bosses[unitIndex] !== true) {
			const level = unit.levels[0];
			return pack(plan, {
				unit,
				unitIndex,
				level,
				levelIndex: 0,
				tier: 2
			}, "boss", false, total, "boss_raid", "Boss Raid");
		}
	}
	const last = flat[flat.length - 1] ?? {
		unit: plan.units[0],
		unitIndex: 0,
		level: plan.units[0].levels[0],
		levelIndex: 0
	};
	const lastTier = tiers[last.unitIndex]?.[last.levelIndex] ?? 0;
	return pack(plan, {
		...last,
		tier: lastTier
	}, "lap", false, total, "drop_zone", "Drop Zone");
}
function pack(plan, found, kind, due, total, modeId, modeLabel) {
	const index = plan.units.slice(0, found.unitIndex).reduce((n, unit) => n + unit.levels.length, 0) + found.levelIndex + 1;
	const title = kind === "boss" ? found.unit.boss.name : kind === "lap" ? "Victory lap" : kind === "review" ? found.level.title : found.level.title;
	return {
		kind,
		planId: plan.plan_id,
		unitId: found.unit.unit_id,
		unitIndex: found.unitIndex,
		levelId: found.level.level_id,
		levelIndex: found.levelIndex,
		title,
		modeId,
		modeLabel: kind === "boss" ? "Boss Raid" : kind === "review" ? "Review" : modeLabel,
		progressText: kind === "boss" ? `Boss of ${found.unit.region_name}` : kind === "lap" ? "World cleared" : `Level ${index} of ${total}`,
		progress: kind === "lap" ? 1 : index / total,
		stars: starsForTier(found.tier),
		due,
		bossName: found.unit.boss.name,
		regionName: found.unit.region_name
	};
}
function resultsAction(next, wasReview) {
	const preview = next.kind === "boss" ? `Boss: ${next.bossName}` : `Next: ${next.title} · ${next.modeLabel}`;
	if (wasReview) return {
		label: "DONE",
		preview
	};
	if (next.kind === "boss") return {
		label: "FIGHT BOSS",
		preview
	};
	if (next.kind === "region") return {
		label: "NEXT REGION",
		preview
	};
	if (next.kind === "lap") return {
		label: "DONE",
		preview: "Victory lap · Drop Zone"
	};
	return {
		label: "NEXT LEVEL",
		preview
	};
}
function shouldBrief(levelId, briefed, entry) {
	if (entry === "link") return true;
	return !briefed.includes(levelId);
}
function markBriefed(levelId, briefed) {
	return briefed.includes(levelId) ? briefed : [...briefed, levelId];
}
function briefingLabel(index, total) {
	return index >= total - 1 ? "PLAY" : "Next";
}
function streakLine(days) {
	return days === 1 ? "1 day in a row" : `${days} days in a row`;
}
function coinLine(coins) {
	return `${coins} coins`;
}
/** Phone-local calendar day. Date-only strings stay as written. */
function localDayKey(iso) {
	if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
	const dt = new Date(iso);
	if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function dayStreak(dates, today) {
	const days = new Set(dates.map((date) => localDayKey(date)));
	let cursor = localDayKey(today);
	if (!days.has(cursor)) {
		cursor = shiftDay(today, -1);
		if (!days.has(cursor)) return 0;
	}
	let count = 0;
	while (days.has(cursor)) {
		count += 1;
		cursor = shiftDay(cursor, -1);
	}
	return count;
}
function shiftDay(iso, delta) {
	const [y, m, d] = iso.split("-").map(Number);
	const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
	dt.setUTCDate(dt.getUTCDate() + delta);
	return dt.toISOString().slice(0, 10);
}
/** Scroll delta that keeps the active node below the top bar without hiding the world chip. */
function mapScrollDelta(nodeTop, nodeBottom, chipTop, viewHeight) {
	const offset = 64;
	const floor = 56;
	const limit = viewHeight - 88;
	let delta = 0;
	if (nodeTop < offset) delta = nodeTop - offset;
	else if (nodeBottom > limit) delta = Math.min(nodeTop - offset, nodeBottom - limit);
	if (chipTop - delta < floor) delta = chipTop - floor;
	return Math.abs(delta) > 1 ? delta : 0;
}
function applyWorldTap(state, tapped) {
	return {
		currentWorld: tapped,
		pendingIntro: null
	};
}
function currentWorldId(stored, lastPlanId, worldIds) {
	if (stored && worldIds.includes(stored)) return stored;
	if (lastPlanId && worldIds.includes(lastPlanId)) return lastPlanId;
	if (worldIds.includes("how-engines-work")) return "how-engines-work";
	return worldIds[0] ?? "";
}
var UI_WORLD = "sq.v1.ui.currentWorld";
var UI_BRIEFED = "sq.v1.ui.briefed";
var UI_LOADOUT = "sq.v1.ui.loadout";
function emptyQueue() {
	return {
		current: null,
		rest: []
	};
}
function pushModal(queue, item) {
	if (!queue.current) return {
		current: item,
		rest: queue.rest
	};
	return {
		current: queue.current,
		rest: [...queue.rest, item]
	};
}
function closeModal(queue) {
	const [next, ...rest] = queue.rest;
	return {
		current: next ?? null,
		rest
	};
}
function openCount(queue) {
	return queue.current ? 1 : 0;
}
function S({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 48 48",
		width: "100%",
		height: "100%",
		"aria-hidden": "true",
		children
	});
}
var ink = "var(--sq-ink)";
var gold = "var(--sq-yellow)";
var cream = "var(--sq-white)";
var coral = "var(--sq-hot)";
var sky = "var(--sq-cyan)";
var mint = "var(--sq-green)";
function Icon({ name, size = 28 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		style: {
			width: size,
			height: size,
			display: "inline-flex"
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name })
	});
}
function Glyph({ name }) {
	switch (name) {
		case "gear": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "8",
			fill: gold,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "flame": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 6c2 8 10 10 10 20a10 10 0 1 1-20 0c0-6 4-8 6-14 2 4 4 4 4-6z",
			fill: coral,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "bolt": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M26 4 10 28h12L18 44l20-26H26z",
			fill: gold,
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		}) });
		case "drop": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 6c8 10 12 16 12 24a12 12 0 1 1-24 0c0-8 4-14 12-24z",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "wind": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 16h20a6 6 0 1 0-2-8M8 24h26a5 5 0 1 1-2 8M8 32h16",
			fill: "none",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		}) });
		case "leaf": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M10 34c12-2 22-12 24-26-14 2-24 12-24 26z",
			fill: mint,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 28c6-6 12-10 16-14",
			fill: "none",
			stroke: ink,
			strokeWidth: "3"
		})] });
		case "atom": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "24",
				r: "4",
				fill: coral,
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "24",
				rx: "16",
				ry: "7",
				fill: "none",
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "24",
				rx: "16",
				ry: "7",
				transform: "rotate(60 24 24)",
				fill: "none",
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "24",
				rx: "16",
				ry: "7",
				transform: "rotate(120 24 24)",
				fill: "none",
				stroke: ink,
				strokeWidth: "3"
			})
		] });
		case "planet": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "10",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "24",
			rx: "18",
			ry: "6",
			fill: "none",
			stroke: gold,
			strokeWidth: "3"
		})] });
		case "globe": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "14",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M10 24h28M24 10c4 4 6 8 6 14s-2 10-6 14c-4-4-6-8-6-14s2-10 6-14z",
			fill: "none",
			stroke: ink,
			strokeWidth: "3"
		})] });
		case "book": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 10h14v28H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4zm18 0h14a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H26V10z",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "scroll": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 12h22a6 6 0 0 1 0 12H14v12h18",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "14",
			cy: "12",
			r: "4",
			fill: gold,
			stroke: ink,
			strokeWidth: "3"
		})] });
		case "crown": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 18l6 14h20l6-14-8 6-8-12-8 12z",
			fill: gold,
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		}) });
		case "sword": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M28 6l8 8-16 16-8-8z",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M18 28l-8 8M12 32l6 2 2 6",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "shield": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 6l14 6v10c0 10-6 16-14 20C16 38 10 32 10 22V12z",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "compass": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "26",
				r: "14",
				fill: gold,
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "26",
				r: "9",
				fill: cream,
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M24 18l4 10-10 4 6-14z",
				fill: coral,
				stroke: ink,
				strokeWidth: "2"
			})
		] });
		case "map": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 12l10-4 12 4 10-4v28l-10 4-12-4-10 4z",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M18 8v28M30 12v28",
			stroke: ink,
			strokeWidth: "3"
		})] });
		case "flask": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M18 6h12M20 6v10L10 38a8 8 0 0 0 7 6h14a8 8 0 0 0 7-6L28 16V6",
			fill: mint,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "brain": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 18a6 6 0 0 1 4-10 6 6 0 0 1 10 2 6 6 0 0 1 6 8 6 6 0 0 1-2 12c-2 6-6 8-10 8s-8-2-10-8a6 6 0 0 1-2-12z",
			fill: coral,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "heart": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 40s-14-8-14-18a8 8 0 0 1 14-4 8 8 0 0 1 14 4c0 10-14 18-14 18z",
			fill: coral,
			stroke: ink,
			strokeWidth: "3"
		}) });
		case "coin": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "24",
			rx: "14",
			ry: "14",
			fill: gold,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 14v20M18 20h8a4 4 0 0 1 0 8h-8",
			fill: "none",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "chart": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 36h32",
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 30l8-10 6 6 10-14",
			fill: "none",
			stroke: coral,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "clock": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "26",
			r: "14",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 18v8l6 4",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "anchor": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "12",
			r: "4",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 16v20M14 24h20M12 32c2 6 6 8 12 8s10-2 12-8",
			fill: "none",
			stroke: ink,
			strokeWidth: "3",
			strokeLinecap: "round"
		})] });
		case "mountain": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 38l12-20 6 8 6-12 16 24z",
			fill: mint,
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		}) });
		case "wave": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 20c4 0 4 6 8 6s4-6 8-6 4 6 8 6 4-6 8-6 4 6 8 6M4 30c4 0 4 6 8 6s4-6 8-6 4 6 8 6 4-6 8-6 4 6 8 6",
			fill: "none",
			stroke: sky,
			strokeWidth: "3",
			strokeLinecap: "round"
		}) });
		case "key": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "16",
			cy: "20",
			r: "8",
			fill: gold,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M22 24l16 10v6h-6v-4h-4v-4",
			fill: "none",
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		})] });
		case "piston": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "16",
				y: "6",
				width: "16",
				height: "10",
				rx: "2",
				fill: gold,
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "20",
				y: "16",
				width: "8",
				height: "12",
				fill: cream,
				stroke: ink,
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "12",
				y: "28",
				width: "24",
				height: "12",
				rx: "3",
				fill: coral,
				stroke: ink,
				strokeWidth: "3"
			})
		] });
		case "spark": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 4l3 12 12 3-12 3-3 12-3-12-12-3 12-3z",
			fill: gold,
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		}) });
		case "camp": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M8 36l16-22 16 22z",
			fill: coral,
			stroke: ink,
			strokeWidth: "3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 14v22",
			stroke: ink,
			strokeWidth: "3"
		})] });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(S, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "12",
			fill: gold,
			stroke: ink,
			strokeWidth: "3"
		}) });
	}
}
function HeroArt({ id }) {
	if (id === "brick") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "42",
			rx: "12",
			ry: "3",
			fill: "var(--sq-muted)",
			opacity: "0.25"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "12",
			y: "22",
			width: "24",
			height: "16",
			rx: "6",
			fill: "var(--sq-muted)",
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "10",
			y: "10",
			width: "28",
			height: "18",
			rx: "6",
			fill: "var(--sq-muted)",
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "16",
			y: "14",
			width: "16",
			height: "6",
			rx: "2",
			fill: sky,
			stroke: ink,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "20",
			cy: "22",
			r: "1.4",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "28",
			cy: "22",
			r: "1.4",
			fill: ink
		})
	] });
	if (id === "nova") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "42",
			rx: "12",
			ry: "3",
			fill: "var(--sq-muted)",
			opacity: "0.25"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 8l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z",
			fill: gold,
			stroke: ink,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "26",
			r: "12",
			fill: sky,
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M14 22c2-4 6-6 10-6s8 2 10 6",
			fill: cream,
			stroke: ink,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "20",
			cy: "26",
			r: "1.6",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "28",
			cy: "26",
			r: "1.6",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M20 31h8",
			stroke: ink,
			strokeWidth: "2",
			strokeLinecap: "round"
		})
	] });
	if (id === "sage") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "42",
			rx: "12",
			ry: "3",
			fill: "var(--sq-muted)",
			opacity: "0.25"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "22",
			r: "12",
			fill: mint,
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "19",
			cy: "22",
			r: "4",
			fill: cream,
			stroke: ink,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "29",
			cy: "22",
			r: "4",
			fill: cream,
			stroke: ink,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "19",
			cy: "22",
			r: "1.5",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "29",
			cy: "22",
			r: "1.5",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 34h16v6H16z",
			fill: cream,
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M24 34v6",
			stroke: ink,
			strokeWidth: "2"
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(S, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "24",
			cy: "42",
			rx: "12",
			ry: "3",
			fill: "var(--sq-muted)",
			opacity: "0.25"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M14 16l-4-8 8 4M34 16l4-8-8 4",
			fill: "var(--sq-muted)",
			stroke: ink,
			strokeWidth: "3",
			strokeLinejoin: "round"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "24",
			cy: "24",
			r: "12",
			fill: "var(--sq-muted)",
			stroke: ink,
			strokeWidth: "3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "16",
			y: "18",
			width: "16",
			height: "7",
			rx: "3",
			fill: ink
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "20",
			cy: "21",
			r: "1.5",
			fill: gold
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "28",
			cy: "21",
			r: "1.5",
			fill: gold
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M20 30h8",
			stroke: ink,
			strokeWidth: "2",
			strokeLinecap: "round"
		})
	] });
}
function CardVisual({ visual, accent }) {
	if (visual.type === "stat") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-visual sq-statbox",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-stat-value sq-num",
			style: { color: accent },
			children: visual.value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-stat-label",
			children: visual.label
		})]
	});
	if (visual.type === "steps") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sq-visual sq-steps",
		children: visual.items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-step-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sq-chip sq-num-chip",
				children: i + 1
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sq-step-label",
				children: item
			})]
		}, `${item}-${i}`))
	});
	if (visual.type === "cycle") {
		const n = visual.items.length;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-visual sq-cycle",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-cycle-ring",
				style: { borderColor: accent }
			}), visual.items.map((item, i) => {
				const ang = Math.PI * 2 * i / n - Math.PI / 2;
				const x = 50 + Math.cos(ang) * 38;
				const y = 50 + Math.sin(ang) * 38;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-cycle-chip",
					style: {
						left: `${x}%`,
						top: `${y}%`
					},
					children: item
				}, `${item}-${i}`);
			})]
		});
	}
	if (visual.type === "compare") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sq-visual sq-compare",
		children: [visual.left, visual.right].map((side, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-compare-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-compare-label",
				children: side.label
			}), side.points.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-compare-point",
				children: p
			}, p))]
		}, side.label))
	});
	if (visual.type === "parts") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-visual sq-parts",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-parts-center",
			children: visual.center
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-parts-list",
			children: visual.parts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-parts-item",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-spoke",
					style: { background: accent }
				}), p]
			}, p))
		})]
	});
	if (visual.type === "timeline") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-visual sq-timeline",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-time-line",
			style: { background: accent }
		}), visual.events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-time-event",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-time-dot",
					style: { background: accent }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-num sq-time-when",
					children: e.when
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.label })
			]
		}, `${e.when}-${e.label}`))]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-visual sq-emblem",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-emblem-icon",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name: visual.icon })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: visual.caption })]
	});
}
var HEROES = [
	{
		id: "vex",
		name: "Vex",
		blurb: "Combo builds 20% faster.",
		unlockLevel: 1
	},
	{
		id: "brick",
		name: "Brick",
		blurb: "+25 max health.",
		unlockLevel: 1
	},
	{
		id: "nova",
		name: "Nova",
		blurb: "Speed-bonus window +25%.",
		unlockLevel: 3
	},
	{
		id: "sage",
		name: "Sage",
		blurb: "One free hint each wave.",
		unlockLevel: 5
	}
];
var PERKS = [
	{
		id: "more_time",
		name: "More Time",
		blurb: "+3 seconds on every question."
	},
	{
		id: "hint_shield",
		name: "Hint Shield",
		blurb: "First 2 misses cost nothing."
	},
	{
		id: "damage_boost",
		name: "Damage Boost",
		blurb: "+25% damage."
	},
	{
		id: "extra_points",
		name: "Extra Points",
		blurb: "+20% score and XP."
	},
	{
		id: "second_wind",
		name: "Second Wind",
		blurb: "Revive once at 40 health."
	},
	{
		id: "fifty_fifty",
		name: "Fifty Fifty",
		blurb: "Drop 2 wrong choices, 2 uses."
	}
];
function heroUnlocked(id, playerLevel) {
	const hero = HEROES.find((h) => h.id === id);
	return !!hero && playerLevel >= hero.unlockLevel;
}
/** Main = 1, backup = 0.5, else 0. */
function perkPower(perk, main, backup) {
	if (perk === main) return 1;
	if (perk === backup) return .5;
	return 0;
}
function xpToNext(level) {
	return Math.round(100 * Math.pow(Math.max(1, level), 1.5));
}
function shieldCharges(main, backup) {
	const p = perkPower("hint_shield", main, backup);
	if (p >= 1) return 2;
	if (p >= .5) return 1;
	return 0;
}
function windCharges(main, backup) {
	return perkPower("second_wind", main, backup) > 0 ? 1 : 0;
}
function windHealth(main, backup) {
	const p = perkPower("second_wind", main, backup);
	if (p >= 1) return 40;
	if (p > 0) return 20;
	return 0;
}
function fiftyUses(main, backup) {
	const p = perkPower("fifty_fifty", main, backup);
	if (p >= 1) return 2;
	if (p > 0) return 1;
	return 0;
}
function maxHealth(hero) {
	return hero === "brick" ? 125 : 100;
}
function baseLives(hero) {
	return hero === "brick" ? 25 : 20;
}
var GEAR_IDS = [
	"scope",
	"plating",
	"charm",
	"battery",
	"booster"
];
var BASE_STAT = {
	scope: .5,
	plating: 10,
	charm: .05,
	battery: 1,
	booster: .05
};
function rarityMultiplier(rarity) {
	if (rarity === "epic") return 3;
	if (rarity === "rare") return 2;
	return 1;
}
function gearStat(id, rarity) {
	return BASE_STAT[id] * rarityMultiplier(rarity);
}
function rollRarity(accuracy, flags) {
	if (flags.bossFirstKill || flags.newPb) return "epic";
	if (accuracy >= .85) return "rare";
	return "common";
}
function rollGear(rarity, roll) {
	return {
		id: GEAR_IDS[(roll % GEAR_IDS.length + GEAR_IDS.length) % GEAR_IDS.length],
		rarity
	};
}
function duplicateCoins(rarity) {
	if (rarity === "epic") return 80;
	if (rarity === "rare") return 40;
	return 15;
}
/** One gear slot. The same piece converts to coins. A different piece replaces it. */
function takeGear(owned, incoming) {
	if (owned && owned.id === incoming.id && owned.rarity === incoming.rarity) return {
		gear: owned,
		coins: duplicateCoins(incoming.rarity),
		duplicate: true
	};
	if (owned && owned.id === incoming.id && rarityMultiplier(owned.rarity) >= rarityMultiplier(incoming.rarity)) return {
		gear: owned,
		coins: duplicateCoins(incoming.rarity),
		duplicate: true
	};
	return {
		gear: incoming,
		coins: 0,
		duplicate: false
	};
}
function chestForWin(mode, result, accuracy, flags) {
	if (!(mode === "drop_zone" && result === "win" || mode === "hold_the_line" && result === "win" || mode === "boss_raid" && result === "win")) return null;
	return rollRarity(accuracy, flags);
}
function combatMods(gear, forgeLevel, arenaLevel) {
	const mods = {
		health: arenaHealthSafe(arenaLevel),
		seconds: 0,
		fifty: 0,
		booster: 0,
		charm: 0,
		forge: Math.min(5, Math.max(0, forgeLevel)) * .03
	};
	if (!gear) return mods;
	const stat = gearStat(gear.id, gear.rarity);
	if (gear.id === "scope") mods.seconds = stat;
	if (gear.id === "plating") mods.health += stat;
	if (gear.id === "charm") mods.charm = stat;
	if (gear.id === "battery") mods.fifty = stat;
	if (gear.id === "booster") mods.booster = stat;
	return mods;
}
function arenaHealthSafe(level) {
	return 5 * Math.min(4, Math.max(0, level));
}
function gearName(gear) {
	return `${gear.id[0].toUpperCase() + gear.id.slice(1)} (${gear.rarity})`;
}
function ultName(hero) {
	if (hero === "vex") return "Overclock";
	if (hero === "brick") return "Bulwark";
	if (hero === "nova") return "Time Warp";
	return "Insight";
}
/** +20 correct, +10 more if fast, 0 wrong, +5 crate or clean dodge. */
function chargeDelta(kind) {
	if (kind === "correct") return 20;
	if (kind === "fast") return 10;
	if (kind === "crate" || kind === "dodge") return 5;
	return 0;
}
function batteryStart(rarity) {
	return .25 * rarityMultiplier(rarity);
}
function ultEffect(hero, mode) {
	if (hero === "vex" && mode === "drop_zone") return {
		hero,
		mode,
		seconds: 8,
		label: "Combo +0.5 and a miss keeps it"
	};
	if (hero === "vex") return {
		hero,
		mode,
		seconds: 8,
		label: "Towers fire twice"
	};
	if (hero === "brick" && mode === "drop_zone") return {
		hero,
		mode,
		seconds: 0,
		label: "Plates refilled plus 1"
	};
	if (hero === "brick") return {
		hero,
		mode,
		seconds: 5,
		label: "Barricade stops the line"
	};
	if (hero === "nova" && mode === "drop_zone") return {
		hero,
		mode,
		seconds: 6,
		label: "Frozen timer, headshots"
	};
	if (hero === "nova") return {
		hero,
		mode,
		seconds: 4,
		label: "Enemies frozen"
	};
	if (mode === "drop_zone") return {
		hero,
		mode,
		seconds: 0,
		label: "Bounty marked, enemies slowed"
	};
	return {
		hero,
		mode,
		seconds: 6,
		label: "Towers hit harder"
	};
}
function gearPlates(rarity) {
	return rarityMultiplier(rarity);
}
function gearCritChance(rarity) {
	return .05 * rarityMultiplier(rarity);
}
function gearCharmBonus(rarity) {
	return .1 * rarityMultiplier(rarity);
}
function gearEffectLine(gear) {
	const tier = rarityMultiplier(gear.rarity);
	if (gear.id === "scope") return "Headshot tick on the timer";
	if (gear.id === "plating") return tier === 1 ? "+1 armor plate" : `+${tier} armor plates`;
	if (gear.id === "charm") return `Loot and scrap +${Math.round(gearCharmBonus(gear.rarity) * 100)}%`;
	if (gear.id === "battery") return `Ult starts at ${Math.round(batteryStart(gear.rarity) * 100)}%`;
	return `Crit chance +${Math.round(gearCritChance(gear.rarity) * 100)}%`;
}
function StarsRow({ stars }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "sq-stars",
		"aria-label": `${stars} stars`,
		children: [
			0,
			1,
			2
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < stars ? "on" : "" }, i))
	});
}
function WorldChip({ title, emblem, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		className: "sq-world-chip sq-press",
		onClick: onOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			name: emblem,
			size: 28
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: title })]
	});
}
function LevelCard({ level, stars, strengths, modeId, modes, onMode, onPlay, onBrief, onGear, onClose, gear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-sheet sq-sheet-fit sq-sheet-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-x sq-press",
				"aria-label": "Close",
				onClick: onClose,
				children: "X"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: level.title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: level.objective }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarsRow, { stars }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "sq-checks",
				children: strengths.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.concept }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sq-num",
					children: [row.strength, "/3"]
				})] }, row.concept))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-chips",
				children: [
					modes.map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `sq-mini sq-press ${mode.id === modeId ? "is-picked" : ""}`,
						onClick: () => onMode(mode.id),
						children: mode.name
					}, mode.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: onBrief,
						children: "Briefing"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: onGear,
						children: gear
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-dock",
				onClick: onPlay,
				children: "Play"
			})
		]
	});
}
function BossGate({ title, onPlay, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-sheet sq-sheet-fit",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-x sq-press",
				"aria-label": "Close",
				onClick: onClose,
				children: "X"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-boss-face big",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					name: "crown",
					size: 42
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Boss gate" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Clear ",
				title,
				" first"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				onClick: onPlay,
				children: "Play"
			})
		]
	});
}
function BriefingOverlay({ plan, level, index, onIndex, onSkip, onPlay }) {
	const card = level.cards[Math.min(index, Math.max(0, level.cards.length - 1))];
	const last = index >= level.cards.length - 1;
	const label = briefingLabel(index, Math.max(1, level.cards.length));
	if (!card) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-modal sq-brief",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-brief-bar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-kicker",
					children: "Briefing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press",
					onClick: onSkip,
					children: "Skip"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: card.title }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardVisual, {
						visual: card.visual,
						accent: "var(--sq-cyan)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: card.body })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-dock",
				onClick: () => {
					if (last) onPlay();
					else onIndex(index + 1);
				},
				children: label
			})
		]
	});
}
function LoadoutSheet({ hero, main, backup, level, gear, onChange, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-sheet",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Gear up" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-hero-row",
				children: HEROES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: `sq-mini sq-press ${hero === item.id ? "is-picked" : ""}`,
					disabled: !heroUnlocked(item.id, level),
					onClick: () => onChange(item.id, main, backup),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroArt, { id: item.id }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-hero-name",
							children: item.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-hero-ult",
							children: ultName(item.id)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-hero-blurb",
							children: heroUnlocked(item.id, level) ? item.blurb : `Locked until level ${item.unlockLevel}`
						})
					]
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-kicker",
				children: "Main"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-chips",
				children: PERKS.map((perk) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-mini sq-press ${main === perk.id ? "is-picked" : ""}`,
					onClick: () => onChange(hero, perk.id, backup === perk.id ? main : backup),
					children: perk.name
				}, perk.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-kicker",
				children: "Backup"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-chips",
				children: PERKS.map((perk) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-mini sq-press ${backup === perk.id ? "is-picked" : ""}`,
					onClick: () => onChange(hero, main === perk.id ? backup : main, perk.id),
					children: perk.name
				}, `b-${perk.id}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gear" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-dotsep",
					children: " · "
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: gear ? gearName(gear) : "Empty slot" })
			] }),
			gear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: gearEffectLine(gear) }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-dock",
				onClick: onClose,
				children: "Done"
			})
		]
	});
}
function Toggle({ label, on, reduce, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "sq-toggle",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			role: "switch",
			"aria-checked": on,
			className: `sq-switch ${reduce ? "still" : ""}`,
			onClick: () => onChange(!on),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "sq-knob" })
		})]
	});
}
var BIOMES = /* @__PURE__ */ new Set([
	"forge",
	"forest",
	"ocean",
	"desert",
	"tundra",
	"sky",
	"city",
	"space",
	"ruins",
	"volcano",
	"lab",
	"stadium"
]);
var ACCENTS = /* @__PURE__ */ new Set([
	"ember",
	"teal",
	"violet",
	"gold",
	"lime",
	"sky",
	"rose"
]);
var ICONS = /* @__PURE__ */ new Set([
	"gear",
	"flame",
	"bolt",
	"drop",
	"wind",
	"leaf",
	"atom",
	"planet",
	"globe",
	"book",
	"scroll",
	"crown",
	"sword",
	"shield",
	"compass",
	"map",
	"flask",
	"brain",
	"heart",
	"coin",
	"chart",
	"clock",
	"anchor",
	"mountain",
	"wave",
	"key",
	"piston",
	"spark"
]);
var MODES = /* @__PURE__ */ new Set([
	"drop_zone",
	"boss_raid",
	"pickem",
	"idle_base",
	"hold_the_line",
	"card_battle",
	"escape_room",
	"block_blast"
]);
var GRADED = /* @__PURE__ */ new Set([
	"mc",
	"tf",
	"order",
	"match",
	"fill"
]);
var SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
var ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
function isObj(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function validatePlan(input) {
	const errors = [];
	const fail = (msg) => {
		errors.push(msg);
	};
	if (!isObj(input) || input.schema !== "sq-plan/1") return {
		ok: false,
		errors: ["This file is not a Side Quest plan. The schema tag must be sq-plan/1."],
		plan: null
	};
	const ids = /* @__PURE__ */ new Map();
	const claim = (id, where) => {
		if (typeof id !== "string" || !ID.test(id)) {
			fail(`${where} has an id that is empty or uses characters we cannot store.`);
			return;
		}
		const prev = ids.get(id);
		if (prev) fail(`Duplicate id "${id}" (also used as ${prev}).`);
		else ids.set(id, where);
	};
	const str = (v, label, max, min = 1) => {
		if (typeof v !== "string" || v.length < min) {
			fail(`${label} is missing.`);
			return "";
		}
		if (/[<>]/.test(v)) fail(`${label} contains angle brackets, which are not allowed.`);
		if (v.length > max) fail(`${label} is too long (max ${max}).`);
		return v;
	};
	const req = (obj, key, where) => {
		if (!(key in obj)) fail(`${where} is missing ${key}.`);
	};
	const extra = (obj, allowed, where) => {
		for (const k of Object.keys(obj)) if (!allowed.includes(k)) fail(`${where} has an unexpected field "${k}".`);
	};
	extra(input, [
		"schema",
		"plan_id",
		"plan_version",
		"kind",
		"parent_plan_id",
		"title",
		"tagline",
		"author",
		"created_at",
		"language",
		"difficulty",
		"est_minutes",
		"review",
		"theme",
		"story",
		"sources",
		"units"
	], "Plan");
	for (const key of [
		"schema",
		"plan_id",
		"plan_version",
		"kind",
		"title",
		"tagline",
		"author",
		"created_at",
		"theme",
		"story",
		"sources",
		"units"
	]) req(input, key, "Plan");
	const planId = str(input.plan_id, "Plan id", 60);
	if (planId && !SLUG.test(planId)) fail("Plan id must be a short slug of lowercase words.");
	if (typeof input.plan_version !== "number" || !Number.isInteger(input.plan_version) || input.plan_version < 1 || input.plan_version > 999) fail("Plan version must be a whole number from 1 to 999.");
	if (input.kind !== "world" && input.kind !== "review") fail("Plan kind must be world or review.");
	if (input.kind === "review") {
		if (typeof input.parent_plan_id !== "string" || !SLUG.test(input.parent_plan_id)) fail("A review plan needs a parent plan id.");
	}
	str(input.title, "Title", 40);
	str(input.tagline, "Tagline", 90);
	str(input.author, "Author", 40);
	if (typeof input.created_at !== "string" || Number.isNaN(Date.parse(input.created_at))) fail("Created date is not a real date and time.");
	if (input.language !== void 0 && (typeof input.language !== "string" || !/^[a-z]{2}(-[A-Z]{2})?$/.test(input.language))) fail("Language must look like en or en-US.");
	if (input.difficulty !== void 0 && input.difficulty !== "intro" && input.difficulty !== "intermediate" && input.difficulty !== "advanced") fail("Difficulty must be intro, intermediate, or advanced.");
	if (input.est_minutes !== void 0 && (typeof input.est_minutes !== "number" || input.est_minutes < 5 || input.est_minutes > 600)) fail("Estimated minutes must be between 5 and 600.");
	if (input.review !== void 0) {
		if (!isObj(input.review)) fail("Review block is not an object.");
		else {
			extra(input.review, ["intervals_days"], "Review");
			const days = input.review.intervals_days;
			if (days !== void 0) {
				if (!Array.isArray(days) || days.length < 1 || days.length > 4) fail("Review intervals need 1 to 4 day counts.");
				else if (days.some((n) => typeof n !== "number" || n < 1 || n > 365)) fail("A review interval must be 1 to 365 days.");
			}
		}
	}
	if (!isObj(input.theme)) fail("Theme is missing.");
	else {
		extra(input.theme, [
			"biome",
			"accent",
			"emblem",
			"enemy_names"
		], "Theme");
		for (const k of [
			"biome",
			"accent",
			"emblem",
			"enemy_names"
		]) req(input.theme, k, "Theme");
		if (!BIOMES.has(String(input.theme.biome))) fail("Theme biome is not one this app knows.");
		if (!ACCENTS.has(String(input.theme.accent))) fail("Theme accent is not one of the seven colors.");
		if (!ICONS.has(String(input.theme.emblem))) fail("Theme emblem is not a known icon.");
		const names = input.theme.enemy_names;
		if (!Array.isArray(names) || names.length < 3 || names.length > 6) fail("A world needs 3 to 6 enemy names.");
		else {
			const seen = /* @__PURE__ */ new Set();
			for (const n of names) {
				str(n, "Enemy name", 24);
				if (typeof n === "string") {
					if (seen.has(n)) fail(`Enemy name "${n}" is repeated.`);
					seen.add(n);
				}
			}
		}
	}
	if (!isObj(input.story)) fail("Story is missing.");
	else {
		extra(input.story, ["intro", "outro"], "Story");
		str(input.story.intro, "Story intro", 280);
		str(input.story.outro, "Story outro", 280);
	}
	const sourceIds = /* @__PURE__ */ new Set();
	if (!Array.isArray(input.sources) || input.sources.length < 1 || input.sources.length > 40) fail("A plan needs 1 to 40 sources.");
	else for (const src of input.sources) {
		if (!isObj(src)) {
			fail("A source is not an object.");
			continue;
		}
		extra(src, [
			"source_id",
			"title",
			"publisher",
			"url",
			"accessed"
		], "Source");
		claim(src.source_id, "source");
		if (typeof src.source_id === "string") sourceIds.add(src.source_id);
		str(src.title, "Source title", 120);
		str(src.publisher, "Source publisher", 80);
		if (typeof src.url !== "string" || !src.url.startsWith("https://") || src.url.length > 300) fail("A source link must use the https scheme.");
		if (typeof src.accessed !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(src.accessed)) fail("A source needs an accessed date as YYYY-MM-DD.");
	}
	const checkSourceIds = (arr, where) => {
		if (!Array.isArray(arr) || arr.length < 1 || arr.length > 4) {
			fail(`${where} needs 1 to 4 sources.`);
			return;
		}
		const seen = /* @__PURE__ */ new Set();
		for (const id of arr) {
			if (typeof id !== "string" || seen.has(id)) fail(`${where} has a bad or repeated source id.`);
			else seen.add(id);
			if (typeof id === "string" && !sourceIds.has(id)) fail(`${where} cites an unknown source "${id}".`);
		}
	};
	const checkVersion = (v, where) => {
		if (!isObj(v)) {
			fail(`${where} is not an object.`);
			return;
		}
		claim(v.version_id, "version");
		str(v.hint, `${where} hint`, 140);
		str(v.why, `${where} why`, 240);
		checkSourceIds(v.source_ids, where);
		const t = v.type;
		if (t === "mc") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"prompt",
				"choices",
				"answer"
			], where);
			str(v.prompt, `${where} prompt`, 160);
			if (!Array.isArray(v.choices) || v.choices.length < 3 || v.choices.length > 5) fail(`${where} needs 3 to 5 choices.`);
			else {
				const seen = /* @__PURE__ */ new Set();
				for (const c of v.choices) {
					const text = str(c, `${where} choice`, 80);
					if (seen.has(text)) fail(`${where} repeats a choice.`);
					seen.add(text);
				}
				if (typeof v.answer !== "number" || !Number.isInteger(v.answer) || v.answer < 0 || v.answer >= v.choices.length) fail(`${where} answer is outside its choice list.`);
			}
		} else if (t === "tf") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"statement",
				"answer"
			], where);
			str(v.statement, `${where} statement`, 160);
			if (typeof v.answer !== "boolean") fail(`${where} true/false answer must be true or false.`);
		} else if (t === "order") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"prompt",
				"items_in_order"
			], where);
			str(v.prompt, `${where} prompt`, 160);
			if (!Array.isArray(v.items_in_order) || v.items_in_order.length < 3 || v.items_in_order.length > 6) fail(`${where} needs 3 to 6 steps to order.`);
			else {
				const seen = /* @__PURE__ */ new Set();
				for (const item of v.items_in_order) {
					const text = str(item, `${where} step`, 48);
					if (seen.has(text)) fail(`${where} repeats a step.`);
					seen.add(text);
				}
			}
		} else if (t === "match") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"prompt",
				"pairs"
			], where);
			str(v.prompt, `${where} prompt`, 160);
			if (!Array.isArray(v.pairs) || v.pairs.length < 3 || v.pairs.length > 5) fail(`${where} needs 3 to 5 pairs.`);
			else for (const p of v.pairs) {
				if (!isObj(p)) {
					fail(`${where} has a broken pair.`);
					continue;
				}
				extra(p, ["left", "right"], where);
				str(p.left, `${where} pair left`, 32);
				str(p.right, `${where} pair right`, 48);
			}
		} else if (t === "fill") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"prompt",
				"answer",
				"accept",
				"bank"
			], where);
			if (typeof v.prompt !== "string" || v.prompt.split("___").length - 1 !== 1) fail(`${where} is missing the blank ___.`);
			else str(v.prompt, `${where} prompt`, 160);
			const answer = str(v.answer, `${where} answer`, 32);
			if (v.accept !== void 0) {
				if (!Array.isArray(v.accept) || v.accept.length > 6) fail(`${where} accept list is too long.`);
				else for (const a of v.accept) str(a, `${where} accepted answer`, 32);
			}
			if (!Array.isArray(v.bank) || v.bank.length < 3 || v.bank.length > 6) fail(`${where} word bank needs 3 to 6 tiles.`);
			else {
				const seen = /* @__PURE__ */ new Set();
				for (const b of v.bank) {
					const text = str(b, `${where} bank tile`, 32);
					if (seen.has(text)) fail(`${where} repeats a bank tile.`);
					seen.add(text);
				}
				if (answer && !v.bank.includes(answer)) fail(`${where} answer is not in its word bank.`);
			}
		} else if (t === "explain") {
			extra(v, [
				"version_id",
				"type",
				"hint",
				"why",
				"source_ids",
				"prompt",
				"rubric",
				"model_answer"
			], where);
			str(v.prompt, `${where} prompt`, 200);
			str(v.model_answer, `${where} model answer`, 400);
			if (!Array.isArray(v.rubric) || v.rubric.length < 2 || v.rubric.length > 4) fail(`${where} rubric needs 2 to 4 points.`);
			else for (const r of v.rubric) str(r, `${where} rubric point`, 120);
		} else fail(`${where} has a question type this app cannot grade.`);
	};
	const checkCheck = (c, where, cardPool) => {
		if (!isObj(c)) {
			fail(`${where} is not an object.`);
			return;
		}
		extra(c, [
			"check_id",
			"concept",
			"difficulty",
			"card_ids",
			"mode_hints",
			"versions"
		], where);
		claim(c.check_id, "check");
		str(c.concept, `${where} concept`, 60);
		if (typeof c.difficulty !== "number" || c.difficulty < 1 || c.difficulty > 3) fail(`${where} difficulty must be 1, 2, or 3.`);
		if (!Array.isArray(c.card_ids) || c.card_ids.length < 1 || c.card_ids.length > 4) fail(`${where} needs 1 to 4 cards.`);
		else {
			const seen = /* @__PURE__ */ new Set();
			for (const id of c.card_ids) {
				if (typeof id !== "string" || seen.has(id)) fail(`${where} repeats a card.`);
				if (typeof id === "string") seen.add(id);
				if (typeof id !== "string" || !cardPool.has(id)) fail(`${where} points at a card that is not in this level.`);
			}
		}
		if (c.mode_hints !== void 0) {
			if (!Array.isArray(c.mode_hints) || c.mode_hints.length > 4) fail(`${where} has too many mode hints.`);
			else {
				const seen = /* @__PURE__ */ new Set();
				for (const m of c.mode_hints) {
					if (typeof m !== "string" || !MODES.has(m) || seen.has(m)) fail(`${where} has a bad mode hint.`);
					seen.add(String(m));
				}
			}
		}
		if (!Array.isArray(c.versions) || c.versions.length < 3 || c.versions.length > 8) fail(`${where} needs 3 to 8 versions.`);
		else {
			let graded = 0;
			c.versions.forEach((v, i) => {
				if (isObj(v) && typeof v.type === "string" && GRADED.has(v.type)) graded += 1;
				checkVersion(v, `${where} version ${i + 1}`);
			});
			if (graded < 3) fail(`${where} needs at least 3 graded questions (not counting explain).`);
		}
	};
	const checkVisual = (v, where) => {
		if (!isObj(v) || typeof v.type !== "string") {
			fail(`${where} visual is missing.`);
			return;
		}
		if (v.type === "stat") {
			extra(v, [
				"type",
				"value",
				"label"
			], where);
			str(v.value, `${where} stat`, 12);
			str(v.label, `${where} stat label`, 40);
		} else if (v.type === "steps" || v.type === "cycle") {
			extra(v, ["type", "items"], where);
			if (!Array.isArray(v.items) || v.items.length < 2 || v.items.length > 6) fail(`${where} needs 2 to 6 steps.`);
			else for (const item of v.items) str(item, `${where} step`, 28);
		} else if (v.type === "compare") {
			extra(v, [
				"type",
				"left",
				"right"
			], where);
			for (const side of ["left", "right"]) {
				const s = v[side];
				if (!isObj(s)) {
					fail(`${where} compare side is missing.`);
					continue;
				}
				extra(s, ["label", "points"], `${where} ${side}`);
				str(s.label, `${where} ${side} label`, 20);
				if (!Array.isArray(s.points) || s.points.length < 1 || s.points.length > 3) fail(`${where} ${side} needs 1 to 3 points.`);
				else for (const p of s.points) str(p, `${where} point`, 36);
			}
		} else if (v.type === "parts") {
			extra(v, [
				"type",
				"center",
				"parts"
			], where);
			str(v.center, `${where} center`, 24);
			if (!Array.isArray(v.parts) || v.parts.length < 2 || v.parts.length > 6) fail(`${where} needs 2 to 6 parts.`);
			else for (const p of v.parts) str(p, `${where} part`, 24);
		} else if (v.type === "timeline") {
			extra(v, ["type", "events"], where);
			if (!Array.isArray(v.events) || v.events.length < 2 || v.events.length > 5) fail(`${where} timeline needs 2 to 5 events.`);
			else for (const e of v.events) {
				if (!isObj(e)) {
					fail(`${where} timeline event is broken.`);
					continue;
				}
				extra(e, ["when", "label"], where);
				str(e.when, `${where} when`, 12);
				str(e.label, `${where} event`, 32);
			}
		} else if (v.type === "emblem") {
			extra(v, [
				"type",
				"icon",
				"caption"
			], where);
			if (!ICONS.has(String(v.icon))) fail(`${where} emblem icon is unknown.`);
			str(v.caption, `${where} caption`, 40);
		} else fail(`${where} visual type is unknown.`);
	};
	if (!Array.isArray(input.units) || input.units.length < 1 || input.units.length > 8) fail("A world needs 1 to 8 regions.");
	else for (const unit of input.units) {
		if (!isObj(unit)) {
			fail("A region is not an object.");
			continue;
		}
		extra(unit, [
			"unit_id",
			"title",
			"region_name",
			"story_beat",
			"levels",
			"boss"
		], "Region");
		claim(unit.unit_id, "region");
		const uname = typeof unit.title === "string" ? unit.title : "Region";
		str(unit.title, "Region title", 40);
		str(unit.region_name, "Region name", 32);
		str(unit.story_beat, `${uname} story`, 200);
		const unitCards = /* @__PURE__ */ new Set();
		const unitChecks = /* @__PURE__ */ new Set();
		if (!Array.isArray(unit.levels) || unit.levels.length < 1 || unit.levels.length > 6) fail(`${uname} needs 1 to 6 levels.`);
		else for (const level of unit.levels) {
			if (!isObj(level)) {
				fail("A level is not an object.");
				continue;
			}
			extra(level, [
				"level_id",
				"title",
				"objective",
				"mode_hints",
				"cards",
				"checks"
			], "Level");
			claim(level.level_id, "level");
			const lname = typeof level.title === "string" ? level.title : "Level";
			str(level.title, "Level title", 40);
			str(level.objective, `${lname} objective`, 120);
			if (level.mode_hints !== void 0) {
				if (!Array.isArray(level.mode_hints) || level.mode_hints.length > 4) fail(`${lname} has too many mode hints.`);
				else {
					const seen = /* @__PURE__ */ new Set();
					for (const m of level.mode_hints) {
						if (typeof m !== "string" || !MODES.has(m) || seen.has(m)) fail(`${lname} has a bad mode hint.`);
						seen.add(String(m));
					}
				}
			}
			const levelCards = /* @__PURE__ */ new Set();
			if (!Array.isArray(level.cards) || level.cards.length < 1 || level.cards.length > 4) fail(`${lname} needs 1 to 4 learn cards.`);
			else for (const card of level.cards) {
				if (!isObj(card)) {
					fail("A card is not an object.");
					continue;
				}
				extra(card, [
					"card_id",
					"title",
					"body",
					"visual",
					"source_ids"
				], "Card");
				claim(card.card_id, "card");
				if (typeof card.card_id === "string") {
					levelCards.add(card.card_id);
					unitCards.add(card.card_id);
				}
				str(card.title, "Card title", 40);
				str(card.body, "Card body", 320);
				checkVisual(card.visual, typeof card.title === "string" ? card.title : "Card");
				checkSourceIds(card.source_ids, typeof card.title === "string" ? card.title : "Card");
			}
			if (!Array.isArray(level.checks) || level.checks.length < 3 || level.checks.length > 10) fail(`${lname} needs 3 to 10 checks.`);
			else for (const c of level.checks) {
				if (isObj(c) && typeof c.check_id === "string") unitChecks.add(c.check_id);
				checkCheck(c, typeof c === "object" && c && "concept" in c ? String(c.concept) : lname, levelCards);
			}
		}
		if (!isObj(unit.boss)) fail(`${uname} is missing its boss.`);
		else {
			const boss = unit.boss;
			extra(boss, [
				"boss_id",
				"name",
				"title",
				"intro_line",
				"defeat_line",
				"check_ids",
				"checks"
			], "Boss");
			claim(boss.boss_id, "boss");
			str(boss.name, "Boss name", 32);
			str(boss.title, "Boss title", 40);
			str(boss.intro_line, "Boss intro", 140);
			str(boss.defeat_line, "Boss defeat line", 140);
			if (!Array.isArray(boss.check_ids) || boss.check_ids.length < 4 || boss.check_ids.length > 20) fail(`${uname} boss needs 4 to 20 linked checks.`);
			else {
				const seen = /* @__PURE__ */ new Set();
				for (const id of boss.check_ids) {
					if (typeof id !== "string" || seen.has(id)) fail(`${uname} boss repeats a check.`);
					if (typeof id === "string") seen.add(id);
					if (typeof id !== "string" || !unitChecks.has(id)) fail(`${uname} boss lists a check that is not in this region.`);
				}
			}
			if (boss.checks !== void 0) {
				if (!Array.isArray(boss.checks) || boss.checks.length > 4) fail(`${uname} boss has too many extra checks.`);
				else for (const c of boss.checks) {
					if (isObj(c) && typeof c.check_id === "string") unitChecks.add(c.check_id);
					checkCheck(c, `${uname} boss check`, unitCards);
				}
			}
		}
	}
	const angleHits = findAngles(input);
	for (const hit of angleHits) if (!errors.some((e) => e.includes("angle brackets"))) fail(`Text contains angle brackets, which are not allowed (${hit}).`);
	return {
		ok: errors.length === 0,
		errors,
		plan: errors.length === 0 ? input : null
	};
}
function findAngles(v) {
	const hits = [];
	const walk = (node) => {
		if (typeof node === "string") {
			if (node.includes("<") || node.includes(">")) hits.push(node.slice(0, 48));
		} else if (Array.isArray(node)) node.forEach(walk);
		else if (isObj(node)) Object.values(node).forEach(walk);
	};
	walk(v);
	return hits;
}
function findUnit(plan, unitId) {
	return plan.units.find((u) => u.unit_id === unitId);
}
function findLevel(plan, levelId) {
	for (const unit of plan.units) {
		const level = unit.levels.find((l) => l.level_id === levelId);
		if (level) return {
			unit,
			level
		};
	}
}
function poolFor(plan, scope, mode) {
	const items = [];
	const pushLevel = (unit, level) => {
		for (const check of level.checks) items.push({
			unit,
			level,
			check
		});
	};
	if (scope.kind === "level") {
		const found = findLevel(plan, scope.levelId);
		if (found) pushLevel(found.unit, found.level);
	} else if (scope.kind === "unit" || scope.kind === "boss") {
		const unit = findUnit(plan, scope.unitId);
		if (unit) {
			for (const level of unit.levels) pushLevel(unit, level);
			if (scope.kind === "boss") for (const check of unit.boss.checks ?? []) items.push({
				unit,
				level: null,
				check
			});
		}
	} else for (const unit of plan.units) for (const level of unit.levels) pushLevel(unit, level);
	if (!mode) return items;
	const hinted = items.filter((item) => {
		return (item.check.mode_hints ?? item.level?.mode_hints ?? []).includes(mode);
	});
	return hinted.length > 0 ? hinted : items;
}
function waveBand(wave) {
	if (wave <= 2) return [1, 1];
	if (wave <= 4) return [1, 2];
	return [2, 3];
}
function pickFromPool(items, rng, min, max) {
	const band = items.filter((item) => item.check.difficulty >= min && item.check.difficulty <= max);
	const use = band.length > 0 ? band : items;
	return use[Math.min(use.length - 1, Math.floor(rng() * use.length))];
}
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function shuffle(list, rng) {
	const a = list.slice();
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const tmp = a[i];
		a[i] = a[j];
		a[j] = tmp;
	}
	return a;
}
function createServer() {
	return {
		history: [],
		bags: {},
		missLock: {},
		lastServed: {},
		lastType: {}
	};
}
function noteMiss(server, checkId) {
	const vid = server.lastServed[checkId];
	if (vid) server.missLock[checkId] = vid;
}
function eligibleOf(check, includeExplain) {
	return check.versions.filter((v) => includeExplain || GRADED$1.has(v.type));
}
/** Serve the next version of a check. History is the last 12 version ids for the plan. */
function serveCheck(check, server, rng, opts) {
	const includeExplain = opts?.includeExplain ?? false;
	const eligible = eligibleOf(check, includeExplain);
	if (eligible.length === 0) throw new Error(`No versions for ${check.check_id}`);
	const bagKey = `${check.check_id}:${includeExplain ? "all" : "graded"}`;
	const byId = new Map(eligible.map((v) => [v.version_id, v]));
	let bag = (server.bags[bagKey] ?? []).filter((id) => byId.has(id));
	if (bag.length === 0) bag = shuffle(eligible.map((v) => v.version_id), rng);
	const hist = new Set(server.history);
	const locked = server.missLock[check.check_id];
	const lastType = server.lastType[check.check_id];
	let bestIdx = 0;
	let best = -Infinity;
	for (let i = 0; i < bag.length; i++) {
		const vid = bag[i];
		const v = byId.get(vid);
		if (!v) continue;
		let score = 100 - i * .01;
		const inHist = hist.has(vid);
		const altOutside = eligible.some((e) => e.version_id !== vid && !hist.has(e.version_id));
		if (inHist && altOutside) score -= 100;
		if (locked && vid === locked && eligible.length > 1) score -= 80;
		if (locked && lastType && v.type !== lastType) score += 25;
		if (!inHist) score += 10;
		if (score > best) {
			best = score;
			bestIdx = i;
		}
	}
	const chosenId = bag.splice(bestIdx, 1)[0];
	server.bags[bagKey] = bag;
	const chosen = byId.get(chosenId);
	server.history.push(chosenId);
	if (server.history.length > 12) server.history.splice(0, server.history.length - 12);
	server.lastServed[check.check_id] = chosenId;
	server.lastType[check.check_id] = chosen.type;
	delete server.missLock[check.check_id];
	return chosen;
}
function normalizeFill(text) {
	return text.trim().replace(/\s+/g, " ").toLowerCase();
}
function grade(version, response) {
	if (version.type === "mc" && response.type === "mc") return { correct: response.index === version.answer };
	if (version.type === "tf" && response.type === "tf") return { correct: response.value === version.answer };
	if (version.type === "order" && response.type === "order") {
		const expect = version.items_in_order ?? [];
		if (response.order.length !== expect.length) return { correct: false };
		for (let i = 0; i < expect.length; i++) if (response.order[i] !== expect[i]) return { correct: false };
		return { correct: true };
	}
	if (version.type === "match" && response.type === "match") {
		const expect = version.pairs ?? [];
		if (response.pairs.length !== expect.length) return { correct: false };
		const map = new Map(expect.map((p) => [p.left, p.right]));
		const seen = /* @__PURE__ */ new Set();
		for (const p of response.pairs) {
			if (seen.has(p.left)) return { correct: false };
			seen.add(p.left);
			if (map.get(p.left) !== p.right) return { correct: false };
		}
		return { correct: seen.size === expect.length };
	}
	if (version.type === "fill" && response.type === "fill") {
		const got = normalizeFill(response.text);
		return { correct: [version.answer, ...version.accept ?? []].filter((a) => typeof a === "string").some((a) => normalizeFill(a) === got) };
	}
	return { correct: false };
}
function intervalsOf(plan) {
	const days = plan?.review?.intervals_days;
	if (days && days.length) return days.slice(0, 4);
	return [7, 21];
}
function scheduleSilver(today, intervals = [7, 21]) {
	const list = intervals.length ? intervals : [7, 21];
	return {
		due: addDays(today, list[0]),
		index: 0,
		intervals: list
	};
}
/** 80%+ advances to the next interval. Below 60% repeats the same interval. */
function settleReview(slot, today, accuracy) {
	if (accuracy >= .8) {
		const index = Math.min(slot.intervals.length - 1, slot.index + 1);
		return {
			...slot,
			index,
			due: addDays(today, slot.intervals[index])
		};
	}
	if (accuracy < .6) {
		const days = slot.intervals[slot.index] ?? slot.intervals[0] ?? 7;
		return {
			...slot,
			due: addDays(today, days)
		};
	}
	return slot;
}
function tierGrid(plan, progress, bosses) {
	return plan.units.map((unit, ui) => unit.levels.map((level) => {
		return levelTier(level.checks.map((c) => checkStrength(progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts ?? [])), level.checks.reduce((n, c) => n + (progress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.length ?? 0), 0), bosses[ui] === true);
	}));
}
function tierSum(grids) {
	return grids.reduce((n, grid) => n + grid.flat().reduce((s, t) => s + t, 0), 0);
}
var NAMES = [
	"",
	"Bronze",
	"Silver",
	"Gold",
	"S-Rank"
];
function medalName(rank) {
	return NAMES[rank] ?? "";
}
function dropMedal(input) {
	if (input.result === "quit") return 0;
	let rank = 0;
	if (input.extracted && input.zone >= 2) rank = 1;
	if (input.fullClear) rank = 1;
	if (input.extracted && input.zone >= 4 && input.accuracy >= .75 || input.fullClear && input.accuracy >= .75) rank = Math.max(rank, 2);
	if (input.fullClear && input.accuracy >= .85) rank = 3;
	if (input.fullClear && input.accuracy >= .92 && input.hits <= 1 && input.contract) rank = 4;
	return rank;
}
function holdMedal(input) {
	if (input.result !== "win") return 0;
	const lost = Math.max(0, input.maxLives - input.lives);
	let rank = 1;
	if (input.lives >= 14) rank = 2;
	if (input.lives >= 18 && input.accuracy >= .8) rank = 3;
	if (lost === 0 && input.accuracy >= .9 && input.bossSeconds > 0 && input.bossSeconds <= 40) rank = 4;
	return rank;
}
function nextMedalName(rank) {
	if (rank >= 4) return "S-Rank";
	return NAMES[rank + 1] || "Bronze";
}
function replayLabel(rank) {
	if (rank >= 4) return "Run it back · beat your PB";
	return `Run it back · chase ${nextMedalName(rank)}`;
}
function nextMedalGap(mode, rank, stats) {
	if (rank >= 4) return "S-Rank is yours. Beat the pace.";
	if (mode === "drop_zone") {
		if (rank < 1) return `Bronze: extract at zone 2+ (you: zone ${stats.zone})`;
		if (rank < 2) return `Silver: zone 4+ at 75%+ (you: zone ${stats.zone}, ${Math.round(stats.accuracy * 100)}%)`;
		if (rank < 3) return `Gold: Full Clear with 85%+ (you: zone ${stats.zone}, ${Math.round(stats.accuracy * 100)}%)`;
		return `S-Rank: Full Clear, 92%+, 1 hit, contract (you: ${Math.round(stats.accuracy * 100)}%)`;
	}
	if (rank < 2) return `Silver: win with 14+ lives (you: ${stats.lives})`;
	if (rank < 3) return `Gold: win with 18+ lives and 80%+ (you: ${stats.lives}, ${Math.round(stats.accuracy * 100)}%)`;
	return `S-Rank: no lives lost, 90%+, boss in 40s (you: ${Math.round(stats.accuracy * 100)}%)`;
}
/** Score now versus the PB sample from the same 5s bucket. */
function pbChip(score, second, timeline) {
	if (!timeline || timeline.length === 0) return {
		text: "First run",
		tone: "neutral"
	};
	const index = Math.max(0, Math.min(timeline.length - 1, Math.floor(second / 5)));
	const delta = Math.round(score - (timeline[index] ?? 0));
	if (delta >= 0) return {
		text: `+${delta.toLocaleString("en-US")} vs PB`,
		tone: "mint"
	};
	return {
		text: `${delta.toLocaleString("en-US")} vs PB`,
		tone: "coral"
	};
}
var MEDAL_KEY = "sq.v1.ui.medals";
var COACH_KEY = "sq.v1.ui.coach";
function readBook(key) {
	try {
		const parsed = JSON.parse(localStorage.getItem(key) || "{}");
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
function readMedals(player) {
	return readBook("sq.v1.ui.medals")[player] ?? {};
}
function writeMedal(player, slotKey, slot) {
	const book = readBook(MEDAL_KEY);
	const mine = { ...book[player] ?? {} };
	const prev = mine[slotKey];
	mine[slotKey] = {
		best: Math.max(prev?.best ?? 0, slot.best),
		pb: Math.max(prev?.pb ?? 0, slot.pb),
		pbTimeline: slot.pb > (prev?.pb ?? 0) ? slot.pbTimeline : prev?.pbTimeline ?? slot.pbTimeline
	};
	book[player] = mine;
	localStorage.setItem(MEDAL_KEY, JSON.stringify(book));
}
function readCoach(player) {
	return readBook("sq.v1.ui.coach")[player] ?? {};
}
function markCoach(player, tip) {
	const book = readBook(COACH_KEY);
	book[player] = {
		...book[player] ?? {},
		[tip]: true
	};
	localStorage.setItem(COACH_KEY, JSON.stringify(book));
}
function UltButton({ hero, charge, reduce, onFire }) {
	const ready = charge >= 100;
	const name = ultName(hero);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `sq-ult sq-press ${ready ? "ready" : ""} ${ready && !reduce ? "sq-pulse" : ""}`,
		"data-qa": "ult",
		"aria-label": `${name}, ${Math.round(charge)} percent charged`,
		onClick: onFire,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sq-ult-ring",
			style: { opacity: Math.max(.25, charge / 100) }
		}), name]
	});
}
function ResultsExtra({ run, reduce }) {
	const [shown, setShown] = (0, import_react.useState)(reduce ? 1 : 0);
	(0, import_react.useEffect)(() => {
		if (reduce) {
			setShown(1);
			return;
		}
		const start = performance.now();
		let raf = 0;
		const loop = (now) => {
			const t = Math.min(1, (now - start) / 600);
			setShown(t);
			if (t < 1) raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [reduce, run.run_id]);
	if (run.mode === "boss_raid" || run.mode === "pickem") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "sq-kicker",
		children: "Medals coming next update"
	});
	if (run.mode !== "drop_zone" && run.mode !== "hold_the_line") return null;
	const rank = run.medalRank ?? 0;
	const gap = nextMedalGap(run.mode, rank, {
		zone: run.zoneReached ?? run.waves,
		accuracy: run.accuracy,
		lives: run.lives,
		fullClear: !!run.fullClear
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-breakdown",
		"data-qa": "results-medal",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stamp, {
				rank,
				reduce
			}),
			run.pbNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-ribbon",
				children: "NEW PB"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-num",
				children: Math.round(run.score * shown)
			}),
			run.breakdown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: run.breakdown }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: gap })
		]
	});
}
function Stamp({ rank, reduce }) {
	const name = medalName(rank) || "No medal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: reduce ? "sq-medal" : "sq-medal sq-pop",
		viewBox: "0 0 96 96",
		role: "img",
		"aria-label": name,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "48",
				cy: "48",
				r: "36",
				fill: rank >= 4 ? "var(--sq-yellow)" : rank === 3 ? "var(--sq-yellow)" : rank === 2 ? "var(--sq-secondary)" : rank === 1 ? "var(--sq-hot)" : "var(--sq-navy)",
				stroke: "var(--sq-ink)",
				strokeWidth: "4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "48",
				cy: "48",
				r: "28",
				fill: "none",
				stroke: "var(--sq-ink)",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "48",
				y: "52",
				textAnchor: "middle",
				fontSize: "11",
				fontWeight: "700",
				fill: "var(--sq-ink)",
				children: name
			})
		]
	});
}
function defaultBase(now = 0) {
	return {
		library: 0,
		forge: 0,
		lab: 0,
		vault: 0,
		arena: 0,
		lastCollect: now,
		boostUntil: 0
	};
}
function libraryMultiplier(level) {
	return 1 + .1 * Math.max(0, level);
}
function labMultiplier(level) {
	return 1 + .05 * Math.max(0, level);
}
function vaultCapHours(level) {
	return Math.min(16, 8 + 2 * Math.max(0, level));
}
function incomePerHour(tierSum, libraryLevel, boosted) {
	return 10 * Math.max(0, tierSum) * libraryMultiplier(libraryLevel) * (boosted ? 2 : 1);
}
function upgradeCost(level) {
	return Math.round(100 * Math.pow(1.6, Math.max(0, level)));
}
/** If the device clock moved backward, accrue nothing and reset the baseline to now. */
function accrue(opts) {
	if (opts.now < opts.lastCollect) return {
		coins: 0,
		baseline: opts.now,
		rewound: true
	};
	const hours = (opts.now - opts.lastCollect) / 36e5;
	const capped = Math.min(Math.max(0, hours), Math.max(0, opts.capHours));
	return {
		coins: Math.floor(opts.perHour * capped),
		baseline: opts.lastCollect,
		rewound: false
	};
}
function tryUpgrade(coins, level, passed) {
	if (!passed) return {
		coins,
		level,
		spent: false
	};
	const cost = upgradeCost(level);
	if (coins < cost) return {
		coins,
		level,
		spent: false
	};
	return {
		coins: coins - cost,
		level: level + 1,
		spent: true
	};
}
var BUILDINGS = [
	{
		id: "library",
		name: "Library",
		blurb: "+10% income per level"
	},
	{
		id: "forge",
		name: "Forge",
		blurb: "+3% perk strength per level, max 5"
	},
	{
		id: "lab",
		name: "Lab",
		blurb: "+5% XP per level"
	},
	{
		id: "vault",
		name: "Vault",
		blurb: "Offline cap 8h + 2h per level, max 16h"
	},
	{
		id: "arena",
		name: "Arena",
		blurb: "+5 starting health per level, max 4"
	}
];
var PLAN_FILE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.v\d{1,3}\.sq\.json$/;
function sameContents(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}
function nameParts(fileName) {
	const match = fileName.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)\.v(\d{1,3})\.sq\.json$/);
	if (!match) return null;
	return {
		planId: match[1],
		version: Number(match[2])
	};
}
/** Same rules for an imported file and a cloud download. Nothing is stored on a refusal. */
function decidePlanUpdate(fileName, byteLength, parsed, existing) {
	if (fileName !== null) {
		if (!PLAN_FILE_NAME.test(fileName)) return {
			ok: false,
			message: "That file name is not a Side Quest plan.",
			errors: []
		};
		if (byteLength > 409600) return {
			ok: false,
			message: "That file is over 400 KB.",
			errors: []
		};
	}
	const checked = validatePlan(parsed);
	if (!checked.ok || !checked.plan) return {
		ok: false,
		message: "This plan cannot be played.",
		errors: checked.errors.slice(0, 3)
	};
	const plan = checked.plan;
	if (fileName !== null) {
		const parts = nameParts(fileName);
		if (!parts || parts.planId !== plan.plan_id || parts.version !== plan.plan_version) return {
			ok: false,
			message: "The file name does not match the plan inside.",
			errors: []
		};
	}
	if (!existing) return {
		ok: true,
		action: "store",
		plan,
		message: "New world unlocked"
	};
	if (plan.plan_version > existing.plan_version) return {
		ok: true,
		action: "store",
		plan,
		message: "New world unlocked"
	};
	if (plan.plan_version < existing.plan_version) return {
		ok: false,
		message: `This phone has v${existing.plan_version}`,
		errors: []
	};
	if (sameContents(existing.plan, parsed)) return {
		ok: true,
		action: "noop",
		plan,
		message: "Already on this phone"
	};
	return {
		ok: false,
		message: "Ask Gandalf to bump plan_version",
		errors: []
	};
}
function worldPicker(rows) {
	const worlds = rows.filter((r) => r.plan.kind !== "review");
	const reviews = rows.filter((r) => r.plan.kind === "review");
	const cards = worlds.map((row) => ({
		plan_id: row.plan.plan_id,
		title: row.plan.title,
		tagline: row.plan.tagline,
		accent: row.plan.theme.accent,
		emblem: row.plan.theme.emblem,
		stars: row.stars,
		lastPlayed: row.lastPlayed,
		created_at: row.plan.created_at,
		reviews: reviews.filter((r) => r.plan.parent_plan_id === row.plan.plan_id).map((r) => ({
			plan_id: r.plan.plan_id,
			title: r.plan.title
		}))
	}));
	cards.sort((a, b) => {
		if (a.lastPlayed !== b.lastPlayed) return a.lastPlayed < b.lastPlayed ? 1 : -1;
		return a.created_at < b.created_at ? 1 : -1;
	});
	return cards;
}
var PROFILE_KEY = "sq.v1.profile";
var SETTINGS_KEY = "sq.v1.settings";
var defaultSettings = {
	sound: true,
	haptics: true,
	reduceMotion: false,
	callsign: "CoachRufus"
};
function defaultProfile() {
	return {
		...defaultSettings,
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
		totals: {
			runs: 0,
			wins: 0,
			answered: 0,
			correct: 0
		},
		gear: null,
		base: defaultBase(0),
		reviews: {}
	};
}
function readJSON(key) {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
function mergeProfile(saved, settings) {
	const base = defaultProfile();
	const merged = {
		...base,
		...saved ?? {},
		...settings ?? {}
	};
	merged.callsign = (merged.callsign || "CoachRufus").slice(0, 16);
	if (merged.lastMain === merged.lastBackup) merged.lastBackup = "more_time";
	merged.seenIntro = merged.seenIntro ?? {};
	merged.seenBeats = merged.seenBeats ?? {};
	merged.seenOutro = merged.seenOutro ?? {};
	merged.bossesBeaten = merged.bossesBeaten ?? {};
	merged.totals = merged.totals ?? base.totals;
	merged.gear = merged.gear ?? null;
	merged.base = {
		...defaultBase(0),
		...merged.base ?? {}
	};
	merged.reviews = merged.reviews ?? {};
	return merged;
}
function loadProfile() {
	return mergeProfile(readJSON(PROFILE_KEY), readJSON(SETTINGS_KEY));
}
function saveProfile(profile) {
	const settings = {
		sound: profile.sound,
		haptics: profile.haptics,
		reduceMotion: profile.reduceMotion,
		callsign: profile.callsign.slice(0, 16)
	};
	localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
	localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
function clearLocalKeys() {
	const drop = [];
	for (let i = 0; i < localStorage.length; i++) {
		const key = localStorage.key(i);
		if (key && key.startsWith("sq.v1.")) drop.push(key);
	}
	for (const key of drop) localStorage.removeItem(key);
}
function yesterday(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
	dt.setDate(dt.getDate() - 1);
	return todayISO(dt);
}
function addXp(profile, xp) {
	let level = profile.level;
	let cur = profile.xp + Math.max(0, xp);
	const start = level;
	const unlocks = [];
	let guard = 0;
	while (cur >= xpToNext(level) && guard < 40) {
		cur -= xpToNext(level);
		level += 1;
		guard += 1;
		if (level === 3) unlocks.push("Nova");
		if (level === 5) unlocks.push("Sage");
	}
	return {
		profile: {
			...profile,
			level,
			xp: cur
		},
		leveled: level > start,
		unlocks
	};
}
function grantRewards(profile, xp, coins, won, answered, correct, countDay = won) {
	const gained = addXp(profile, xp);
	const today = todayISO();
	let streak = profile.streak;
	let lastPlayDate = profile.lastPlayDate;
	if (countDay) {
		if (lastPlayDate === today) streak = Math.max(streak, 1);
		else if (lastPlayDate === yesterday(today)) streak = Math.max(1, streak + 1);
		else streak = 1;
		lastPlayDate = today;
	}
	return {
		profile: {
			...gained.profile,
			coins: Math.max(0, profile.coins + coins),
			streak,
			lastPlayDate,
			totals: {
				runs: profile.totals.runs + 1,
				wins: profile.totals.wins + (won ? 1 : 0),
				answered: profile.totals.answered + answered,
				correct: profile.totals.correct + correct
			}
		},
		leveled: gained.leveled,
		unlocks: gained.unlocks
	};
}
var DB_NAME = "sidequest";
var VERSION = 2;
var STORES = [
	"plans",
	"progress",
	"runs",
	"outbox",
	"explains",
	"rejected"
];
var dbPromise = null;
function openDb() {
	if (dbPromise) return dbPromise;
	dbPromise = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			for (const name of STORES) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => {
			dbPromise = null;
			reject(req.error);
		};
	});
	return dbPromise;
}
function reqDone(req) {
	return new Promise((resolve, reject) => {
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
async function idbGet(store, key) {
	return await reqDone((await openDb()).transaction(store, "readonly").objectStore(store).get(key));
}
async function idbSet(store, key, value) {
	const tx = (await openDb()).transaction(store, "readwrite");
	tx.objectStore(store).put(value, key);
	await new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error);
	});
}
async function idbAll(store) {
	return await reqDone((await openDb()).transaction(store, "readonly").objectStore(store).getAll()) ?? [];
}
async function idbClear(store) {
	const tx = (await openDb()).transaction(store, "readwrite");
	tx.objectStore(store).clear();
	await new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}
async function clearGameData() {
	for (const store of STORES) await idbClear(store);
}
async function putPlan(record) {
	const existing = await idbGet("plans", record.plan_id);
	if (existing && existing.plan_version > record.plan_version) return;
	if (existing && existing.valid && !record.valid && existing.plan_version >= record.plan_version) return;
	await idbSet("plans", record.plan_id, record);
}
async function listPlanRecords() {
	return (await idbAll("plans")).sort((a, b) => a.plan_id.localeCompare(b.plan_id));
}
function progressKey(planId, levelId, checkId) {
	return `${planId}|${levelId}|${checkId}`;
}
async function getProgress(planId, levelId, checkId) {
	return idbGet("progress", progressKey(planId, levelId, checkId));
}
async function saveProgress(row) {
	await idbSet("progress", progressKey(row.plan_id, row.level_id, row.check_id), row);
}
async function loadServer(planId) {
	const saved = await idbGet("progress", `fresh|${planId}`);
	if (!saved || !Array.isArray(saved.history)) return createServer();
	return {
		history: saved.history.slice(-12),
		bags: saved.bags ?? {},
		missLock: saved.missLock ?? {},
		lastServed: saved.lastServed ?? {},
		lastType: saved.lastType ?? {}
	};
}
async function saveServer(planId, state) {
	await idbSet("progress", `fresh|${planId}`, state);
}
async function saveRun(run) {
	await idbSet("runs", run.run_id, run);
}
async function allRuns() {
	return (await idbAll("runs")).sort((a, b) => a.ts < b.ts ? 1 : -1);
}
async function pushOutbox(event) {
	await idbSet("outbox", event.op_id, event);
}
async function countOutbox() {
	return (await idbAll("outbox")).length;
}
async function saveExplain(event) {
	await idbSet("explains", event.op_id, event);
}
async function allExplains() {
	return idbAll("explains");
}
async function allOutbox() {
	return (await idbAll("outbox")).sort((a, b) => a.ts < b.ts ? -1 : 1);
}
async function removeOutbox(opId) {
	const tx = (await openDb()).transaction("outbox", "readwrite");
	tx.objectStore("outbox").delete(opId);
	await new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}
async function pushRejected(row) {
	await idbSet("rejected", row.op_id, row);
}
async function allRejected() {
	return idbAll("rejected");
}
async function everyProgress() {
	return (await idbAll("progress")).filter((r) => r && r.check_id && r.plan_id);
}
/** The only place the cloud host appears: a format check, not a real address. */
var BACKEND_URL = /^https:\/\/script\.google\.com\/(macros|a\/macros\/[A-Za-z0-9.-]+)\/s\/[A-Za-z0-9_-]+\/exec$/;
/** The only cloud address in the app. Used when the phone has no saved override. */
var DEFAULT_BACKEND_URL = "https://script.google.com/macros/s/AKfycbzmdtI0bEbVxPap91sCCJHwdzizpoHY-hiDU8ASHkHn35Yj4euXlKWaGorBNNarxL6rqg/exec";
var BACKEND_STORAGE_KEY = "sq.v1.backend";
var NAME_RULE = /^[A-Za-z0-9_-]{3,24}$/;
var INVITE_RULE = /^[A-Za-z0-9-]{6,32}$/;
var NAME_MSG = "Use 3-24 letters, numbers, _ or -.";
var INVITE_MSG = "Invite codes are 6-32 letters, numbers, or dashes.";
function getBackendUrl() {
	try {
		const saved = localStorage.getItem(BACKEND_STORAGE_KEY) ?? "";
		if (saved && BACKEND_URL.test(saved)) return saved;
	} catch {}
	return DEFAULT_BACKEND_URL;
}
function messageFor(res) {
	const error = String(res.error ?? "");
	if (error === "bad_pin") return `Wrong PIN (${Number(res.tries_left ?? 0)} tries left)`;
	if (error === "locked") return "Too many tries. Try again in 15 minutes.";
	if (error === "not_configured") return "Cloud setup isn't finished yet.";
	if (error === "bad_session") return "Sign in again";
	if (error === "conflict") return "Another device saved progress.";
	if (error === "taken") return "That name is taken.";
	if (error === "off") return "This player is turned off.";
	if (error === "not_admin") return "Admins only.";
	if (error === "self") return "You can't turn yourself off.";
	if (error === "bad_name") return NAME_MSG;
	if (error === "bad_pin_format") return "PIN is 4 digits.";
	if (error === "bad_url") return "That backend link is not a cloud script link.";
	if (error === "paused") return "Invites are paused.";
	if (error === "bad_invite") return "That invite code is wrong.";
	if (error === "offline") return "You are offline. Play still works on this phone.";
	return "";
}
async function callBackend(transport, body) {
	let last = {
		ok: false,
		error: "offline"
	};
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			last = await transport(body);
		} catch {
			return {
				ok: false,
				error: "offline"
			};
		}
		if (last.ok === false && last.error === "busy_try_again") {
			const wait = Number(last.retry_after_ms ?? 0);
			if (wait > 0 && attempt < 2) await new Promise((resolve) => setTimeout(resolve, wait));
			continue;
		}
		return last;
	}
	return last;
}
function httpTransport(url) {
	return async (body) => {
		if (!BACKEND_URL.test(url)) return {
			ok: false,
			error: "bad_url"
		};
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), 2e4);
		try {
			const json = await (await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "text/plain;charset=utf-8" },
				body: JSON.stringify(body),
				signal: ctrl.signal
			})).json();
			return json && typeof json === "object" ? json : {
				ok: false,
				error: "offline"
			};
		} catch {
			return {
				ok: false,
				error: "offline"
			};
		} finally {
			clearTimeout(timer);
		}
	};
}
function xpForGrade(grade) {
	if (grade === "got_it") return 30;
	if (grade === "partly") return 15;
	return 0;
}
async function syncAll(input) {
	const output = {
		ok: false,
		offline: false,
		sessionCleared: false,
		message: "",
		outbox: input.outbox.slice(),
		rejected: [],
		plans: input.plans.slice(),
		notes: [],
		skipped: [],
		grades: [],
		save: "skipped",
		rev: input.baseRev
	};
	const oldest = [...input.outbox].sort((a, b) => a.ts < b.ts ? -1 : 1);
	for (let i = 0; i < oldest.length; i += 100) {
		const batch = oldest.slice(i, i + 100);
		const res = await callBackend(input.transport, {
			action: "progress_push",
			session: input.session,
			events: batch
		});
		if (res.error === "offline") {
			output.offline = true;
			output.save = "offline";
			return output;
		}
		if (res.error === "bad_session") {
			output.sessionCleared = true;
			output.message = messageFor(res);
			return output;
		}
		if (res.ok !== true) {
			output.message = messageFor(res);
			return output;
		}
		const accepted = new Set(res.accepted ?? []);
		const duplicates = new Set(res.duplicates ?? []);
		const rejected = res.rejected ?? [];
		const drop = /* @__PURE__ */ new Set([
			...accepted,
			...duplicates,
			...rejected.map((r) => r.op_id)
		]);
		for (const row of rejected) {
			const event = batch.find((e) => e.op_id === row.op_id);
			output.rejected.push({
				op_id: row.op_id,
				error: row.error,
				kind: event?.kind ?? "event",
				ts: event?.ts ?? ""
			});
		}
		output.outbox = output.outbox.filter((e) => !drop.has(e.op_id));
	}
	const list = await callBackend(input.transport, {
		action: "plans_list",
		session: input.session
	});
	if (list.error === "offline") {
		output.offline = true;
		output.save = "offline";
		return output;
	}
	if (list.error === "bad_session") {
		output.sessionCleared = true;
		output.message = messageFor(list);
		return output;
	}
	if (list.ok === true) {
		output.skipped = list.skipped ?? [];
		const remote = list.plans ?? [];
		for (const meta of remote) {
			const planId = String(meta.plan_id ?? "");
			const local = output.plans.find((p) => p.plan_id === planId);
			const remoteVersion = Number(meta.plan_version ?? 0);
			const remoteUpdated = String(meta.updated_at ?? "");
			if (local && local.valid && local.plan_version > remoteVersion) continue;
			if (local && local.plan_version === remoteVersion && local.updated_at === remoteUpdated) continue;
			const got = await callBackend(input.transport, {
				action: "plan_get",
				session: input.session,
				plan_id: planId,
				have_version: local?.plan_version ?? 0,
				have_updated_at: local?.updated_at ?? ""
			});
			if (got.not_modified === true) continue;
			if (got.ok !== true || !got.plan) continue;
			const decision = decidePlanUpdate(null, 0, got.plan, local ? {
				plan_version: local.plan_version,
				plan: local.plan
			} : null);
			if (!decision.ok) {
				output.notes.push({
					name: planId,
					reason: decision.errors[0] || decision.message
				});
				continue;
			}
			if (decision.action === "noop") continue;
			const next = {
				plan_id: decision.plan.plan_id,
				plan_version: decision.plan.plan_version,
				updated_at: String(got.updated_at ?? remoteUpdated),
				plan: got.plan,
				valid: true
			};
			output.plans = output.plans.filter((p) => p.plan_id !== next.plan_id).concat(next);
		}
	}
	if (input.explainOpIds.length) {
		const graded = await callBackend(input.transport, {
			action: "explain_results",
			session: input.session,
			op_ids: input.explainOpIds
		});
		if (graded.ok === true && Array.isArray(graded.results)) for (const row of graded.results) {
			const grade = String(row.grade ?? "");
			output.grades.push({
				op_id: String(row.op_id ?? ""),
				check_id: String(row.check_id ?? ""),
				version_id: String(row.version_id ?? ""),
				grade,
				feedback: String(row.feedback ?? ""),
				graded_at: String(row.graded_at ?? ""),
				xp: xpForGrade(grade)
			});
		}
	}
	const put = await callBackend(input.transport, {
		action: "save_put",
		session: input.session,
		base_rev: input.baseRev,
		data: input.saveJson,
		device: "iPhone"
	});
	if (put.ok === true && typeof put.rev === "number") {
		output.save = "ok";
		output.rev = put.rev;
		output.ok = true;
		return output;
	}
	if (put.error === "conflict") {
		const server = await callBackend(input.transport, {
			action: "save_get",
			session: input.session
		});
		output.save = "conflict";
		output.conflict = {
			serverRev: Number(put.server_rev ?? server.rev ?? 0),
			updatedAt: String(server.updated_at ?? ""),
			data: String(server.data ?? "")
		};
		output.ok = true;
		return output;
	}
	if (put.error === "offline") {
		output.offline = true;
		output.save = "offline";
		return output;
	}
	output.ok = true;
	return output;
}
async function loginPin(transport, pin) {
	const res = await callBackend(transport, {
		action: "login",
		pin,
		device: "iPhone"
	});
	if (res.ok === true && typeof res.session === "string") return {
		ok: true,
		session: res.session,
		message: ""
	};
	return {
		ok: false,
		session: "",
		message: messageFor(res) || "Could not connect."
	};
}
async function logoutSession(transport, session) {
	await callBackend(transport, {
		action: "logout",
		session
	});
}
async function forceSave(transport, session, data, baseRev) {
	const res = await callBackend(transport, {
		action: "save_put",
		session,
		base_rev: baseRev,
		data,
		device: "iPhone",
		force: true
	});
	return res.ok === true && typeof res.rev === "number" ? res.rev : null;
}
async function fetchSave(transport, session) {
	const res = await callBackend(transport, {
		action: "save_get",
		session
	});
	if (res.ok !== true || res.exists !== true) return {
		exists: false,
		rev: 0,
		updatedAt: "",
		data: ""
	};
	return {
		exists: true,
		rev: Number(res.rev ?? 0),
		updatedAt: String(res.updated_at ?? ""),
		data: String(res.data ?? "")
	};
}
function compactSave(data) {
	const json = JSON.stringify(data);
	if (json.length <= 18e4) return json;
	const copy = {
		...data,
		runs: []
	};
	return JSON.stringify(copy).slice(0, 18e4);
}
function checkName(username) {
	return NAME_RULE.test(username) ? "" : NAME_MSG;
}
function checkInvite(code) {
	return INVITE_RULE.test(code) ? "" : INVITE_MSG;
}
async function loginUser(transport, username, pin) {
	return identityFrom(await callBackend(transport, {
		action: "login",
		username,
		pin,
		device: "iPhone"
	}));
}
async function signupUser(transport, username, pin, invite) {
	return identityFrom(await callBackend(transport, {
		action: "signup",
		username,
		pin,
		invite,
		device: "iPhone"
	}));
}
async function whoami(transport, session) {
	const res = await callBackend(transport, {
		action: "whoami",
		session
	});
	if (res.ok !== true) return {
		ok: false,
		session: "",
		username: "",
		role: "",
		message: messageFor(res) || "Sign in again"
	};
	return {
		ok: true,
		session,
		username: String(res.username ?? ""),
		role: res.role === "admin" ? "admin" : "player",
		message: ""
	};
}
function identityFrom(res) {
	if (res.ok === true && typeof res.session === "string") return {
		ok: true,
		session: res.session,
		username: String(res.username ?? ""),
		role: res.role === "admin" ? "admin" : "player",
		message: ""
	};
	return {
		ok: false,
		session: "",
		username: "",
		role: "",
		message: messageFor(res) || "Could not connect."
	};
}
function createMockBackend(opts = {}) {
	const pin = opts.pin ?? "";
	let configured = opts.configured !== false;
	let session = "";
	let tries = 0;
	let locked = false;
	let busyLeft = opts.busyTimes ?? 0;
	const plans = (opts.plans ?? []).map((p) => ({ ...p }));
	const skipped = opts.skipped ?? [];
	const accepted = /* @__PURE__ */ new Set();
	const reject = new Set(opts.rejectOpIds ?? []);
	const explains = opts.explains ?? [];
	let save = opts.save ? { ...opts.save } : null;
	const calls = [];
	const users = [];
	const sessions = /* @__PURE__ */ new Map();
	let invitePaused = false;
	let inviteN = 0;
	let invite = roll();
	function roll() {
		inviteN += 1;
		return `i${inviteN}${Math.random().toString(36).slice(2, 7)}`;
	}
	function who(body) {
		const token = String(body.session ?? "");
		if (!token) return null;
		const name = sessions.get(token);
		if (name) {
			if (name === "owner") return {
				username: "owner",
				role: "admin"
			};
			const user = users.find((row) => row.username === name);
			if (!user || !user.active) return null;
			return {
				username: user.username,
				role: user.role
			};
		}
		if (token === session && session) return {
			username: "owner",
			role: "admin"
		};
		return null;
	}
	function openSession(username) {
		const user = users.find((row) => row.username === username);
		session = `sess-${username}-${sessions.size + 1}`;
		sessions.set(session, username);
		return {
			ok: true,
			session,
			username,
			role: user?.role ?? "player"
		};
	}
	function handle(body) {
		calls.push(body);
		if (busyLeft > 0) {
			busyLeft -= 1;
			return {
				ok: false,
				error: "busy_try_again",
				retry_after_ms: 0
			};
		}
		if (!configured) return {
			ok: false,
			error: "not_configured"
		};
		const action = String(body.action ?? "");
		if (action === "signup") {
			const username = String(body.username ?? "");
			const nextPin = String(body.pin ?? "");
			if (!/^[A-Za-z0-9_-]{3,24}$/.test(username)) return {
				ok: false,
				error: "bad_name"
			};
			if (!/^\d{4}$/.test(nextPin)) return {
				ok: false,
				error: "bad_pin_format"
			};
			if (users.some((row) => row.username.toLowerCase() === username.toLowerCase())) return {
				ok: false,
				error: "taken"
			};
			if (users.length > 0) {
				if (invitePaused) return {
					ok: false,
					error: "paused"
				};
				if (String(body.invite ?? "") !== invite) return {
					ok: false,
					error: "bad_invite"
				};
			}
			const role = users.length === 0 ? "admin" : "player";
			users.push({
				username,
				pin: nextPin,
				role,
				active: true
			});
			return openSession(username);
		}
		if (action === "login") {
			if (locked) return {
				ok: false,
				error: "locked"
			};
			if (typeof body.username === "string" && body.username) {
				const user = users.find((row) => row.username.toLowerCase() === String(body.username).toLowerCase());
				if (!user || user.pin !== body.pin) {
					tries += 1;
					if (tries >= 5) {
						locked = true;
						return {
							ok: false,
							error: "locked"
						};
					}
					return {
						ok: false,
						error: "bad_pin",
						tries_left: 5 - tries
					};
				}
				if (!user.active) return {
					ok: false,
					error: "off"
				};
				tries = 0;
				return openSession(user.username);
			}
			if (body.pin !== pin) {
				tries += 1;
				if (tries >= 5) {
					locked = true;
					return {
						ok: false,
						error: "locked"
					};
				}
				return {
					ok: false,
					error: "bad_pin",
					tries_left: 5 - tries
				};
			}
			tries = 0;
			session = "sess-mock-token";
			return {
				ok: true,
				session,
				username: "owner",
				role: "admin"
			};
		}
		const actor = who(body);
		if (!actor) return {
			ok: false,
			error: "bad_session"
		};
		if (action === "logout") {
			session = "";
			return { ok: true };
		}
		if (action === "whoami") return {
			ok: true,
			username: actor.username,
			role: actor.role
		};
		if (action === "users_list" || action === "user_active" || action === "pin_reset" || action === "invite_get" || action === "invite_set" || action === "invite_rotate" || action === "invite_pause") {
			if (actor.role !== "admin") return {
				ok: false,
				error: "not_admin"
			};
			if (action === "users_list") return {
				ok: true,
				users: users.map((row) => ({
					username: row.username,
					role: row.role,
					active: row.active
				}))
			};
			if (action === "user_active") {
				if (String(body.username) === actor.username) return {
					ok: false,
					error: "self"
				};
				const user = users.find((row) => row.username === body.username);
				if (!user) return {
					ok: false,
					error: "missing"
				};
				user.active = body.active === true;
				return { ok: true };
			}
			if (action === "pin_reset") {
				if (String(body.username) === actor.username) return {
					ok: false,
					error: "self"
				};
				const user = users.find((row) => row.username === body.username);
				if (!user) return {
					ok: false,
					error: "missing"
				};
				if (!/^\d{4}$/.test(String(body.pin ?? ""))) return {
					ok: false,
					error: "bad_pin_format"
				};
				user.pin = String(body.pin);
				return { ok: true };
			}
			if (action === "invite_get") return {
				ok: true,
				code: invite,
				paused: invitePaused
			};
			if (action === "invite_set") {
				const code = String(body.code ?? "");
				if (!/^[A-Za-z0-9-]{6,32}$/.test(code)) return {
					ok: false,
					error: "bad_invite"
				};
				invite = code;
				return {
					ok: true,
					code: invite,
					paused: invitePaused
				};
			}
			if (action === "invite_rotate") {
				invite = roll();
				return {
					ok: true,
					code: invite,
					paused: invitePaused
				};
			}
			invitePaused = body.paused === true;
			return {
				ok: true,
				code: invite,
				paused: invitePaused
			};
		}
		if (action === "plans_list") return {
			ok: true,
			plans: plans.map((p) => ({
				plan_id: p.plan_id,
				plan_version: p.plan_version,
				updated_at: p.updated_at,
				title: p.title,
				tagline: p.tagline,
				kind: p.kind,
				parent_plan_id: p.parent_plan_id ?? "",
				emblem: p.emblem,
				accent: p.accent,
				units: p.units,
				levels: p.levels
			})),
			skipped
		};
		if (action === "plan_get") {
			const row = plans.find((p) => p.plan_id === body.plan_id);
			if (!row) return {
				ok: false,
				error: "missing"
			};
			if (body.have_version === row.plan_version && body.have_updated_at === row.updated_at) return {
				ok: true,
				not_modified: true
			};
			return {
				ok: true,
				plan: row.plan,
				plan_version: row.plan_version,
				updated_at: row.updated_at
			};
		}
		if (action === "progress_push") {
			const events = Array.isArray(body.events) ? body.events : [];
			const acceptedIds = [];
			const duplicates = [];
			const rejected = [];
			for (const event of events.slice(0, 100)) {
				const op = String(event.op_id ?? "");
				if (!op) {
					rejected.push({
						op_id: "",
						error: "missing op_id"
					});
					continue;
				}
				if (reject.has(op)) {
					rejected.push({
						op_id: op,
						error: "rejected by sheet"
					});
					continue;
				}
				if (accepted.has(op)) duplicates.push(op);
				else {
					accepted.add(op);
					acceptedIds.push(op);
				}
			}
			return {
				ok: true,
				accepted: acceptedIds,
				duplicates,
				rejected
			};
		}
		if (action === "explain_results") {
			const ids = Array.isArray(body.op_ids) ? body.op_ids : null;
			return {
				ok: true,
				results: explains.filter((row) => !ids || ids.includes(row.op_id))
			};
		}
		if (action === "save_get") {
			if (!save) return {
				ok: true,
				exists: false
			};
			return {
				ok: true,
				exists: true,
				rev: save.rev,
				updated_at: save.updated_at,
				device: save.device,
				data: save.data
			};
		}
		if (action === "save_put") {
			const data = String(body.data ?? "");
			if (data.length > 18e4) return {
				ok: false,
				error: "too_big"
			};
			const base = Number(body.base_rev ?? 0);
			const serverRev = save?.rev ?? 0;
			if (save && base !== serverRev && body.force !== true) return {
				ok: false,
				error: "conflict",
				server_rev: serverRev
			};
			const rev = serverRev + 1;
			save = {
				rev,
				updated_at: (/* @__PURE__ */ new Date()).toISOString(),
				device: String(body.device ?? ""),
				data
			};
			return {
				ok: true,
				rev
			};
		}
		return {
			ok: false,
			error: "unknown_action"
		};
	}
	return {
		calls,
		handle,
		setConfigured(next) {
			configured = next;
		},
		lock() {
			locked = true;
		}
	};
}
var plan = {
	"schema": "sq-plan/1",
	"plan_id": "test-world",
	"plan_version": 1,
	"kind": "world",
	"title": "Test World",
	"tagline": "A small second world for the camp.",
	"author": "Gandalf",
	"created_at": "2026-11-23T00:00:00.000Z",
	"review": { "intervals_days": [7, 21] },
	"theme": {
		"biome": "lab",
		"accent": "teal",
		"emblem": "flask",
		"enemy_names": [
			"Drip",
			"Coil",
			"Wisp"
		]
	},
	"story": {
		"intro": "A side camp opens beside the main road. Learn the four small rules and light the lamp.",
		"outro": "The lamp stays lit. This little world can rest."
	},
	"sources": [{
		"source_id": "src",
		"title": "Camp notes",
		"publisher": "Lab",
		"url": "https://example.com/camp-notes",
		"accessed": "2026-11-23"
	}],
	"units": [{
		"unit_id": "test-world-u",
		"title": "Camp",
		"region_name": "Side Camp",
		"story_beat": "Four rules keep the lamp burning.",
		"levels": [{
			"level_id": "test-world-l1",
			"title": "Four rules",
			"objective": "Hold the four camp rules.",
			"cards": [{
				"card_id": "test-world-c1",
				"title": "The lamp",
				"body": "The camp lamp stays lit when the four rules are true.",
				"visual": {
					"type": "stat",
					"value": "4",
					"label": "Rules"
				},
				"source_ids": ["src"]
			}],
			"checks": [
				{
					"check_id": "test-world-k1",
					"concept": "Idea 1",
					"difficulty": 1,
					"card_ids": ["test-world-c1"],
					"versions": [
						{
							"version_id": "test-world-k1v1",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 1 version 1 is true.",
							"answer": true
						},
						{
							"version_id": "test-world-k1v2",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 1 version 2 is true.",
							"answer": false
						},
						{
							"version_id": "test-world-k1v3",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 1 version 3 is true.",
							"answer": true
						}
					]
				},
				{
					"check_id": "test-world-k2",
					"concept": "Idea 2",
					"difficulty": 1,
					"card_ids": ["test-world-c1"],
					"versions": [
						{
							"version_id": "test-world-k2v1",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 2 version 1 is true.",
							"answer": true
						},
						{
							"version_id": "test-world-k2v2",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 2 version 2 is true.",
							"answer": false
						},
						{
							"version_id": "test-world-k2v3",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 2 version 3 is true.",
							"answer": true
						}
					]
				},
				{
					"check_id": "test-world-k3",
					"concept": "Idea 3",
					"difficulty": 2,
					"card_ids": ["test-world-c1"],
					"versions": [
						{
							"version_id": "test-world-k3v1",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 3 version 1 is true.",
							"answer": true
						},
						{
							"version_id": "test-world-k3v2",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 3 version 2 is true.",
							"answer": false
						},
						{
							"version_id": "test-world-k3v3",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 3 version 3 is true.",
							"answer": true
						}
					]
				},
				{
					"check_id": "test-world-k4",
					"concept": "Idea 4",
					"difficulty": 3,
					"card_ids": ["test-world-c1"],
					"versions": [
						{
							"version_id": "test-world-k4v1",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 4 version 1 is true.",
							"answer": true
						},
						{
							"version_id": "test-world-k4v2",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 4 version 2 is true.",
							"answer": false
						},
						{
							"version_id": "test-world-k4v3",
							"type": "tf",
							"hint": "Read the card again.",
							"why": "The card says this is the rule.",
							"source_ids": ["src"],
							"statement": "Statement 4 version 3 is true.",
							"answer": true
						}
					]
				}
			]
		}],
		"boss": {
			"boss_id": "test-world-b",
			"name": "Lamp Warden",
			"title": "Keeper of the camp",
			"intro_line": "Name the four rules or the lamp goes dark.",
			"defeat_line": "The lamp holds. The camp is yours.",
			"check_ids": [
				"test-world-k1",
				"test-world-k2",
				"test-world-k3",
				"test-world-k4"
			],
			"checks": [{
				"check_id": "test-world-bk",
				"concept": "Boss rule",
				"difficulty": 3,
				"card_ids": ["test-world-c1"],
				"versions": [
					{
						"version_id": "test-world-bkv1",
						"type": "tf",
						"hint": "Read the card again.",
						"why": "The card says this is the rule.",
						"source_ids": ["src"],
						"statement": "The warden rule 1 is true.",
						"answer": true
					},
					{
						"version_id": "test-world-bkv2",
						"type": "tf",
						"hint": "Read the card again.",
						"why": "The card says this is the rule.",
						"source_ids": ["src"],
						"statement": "The warden rule 2 is true.",
						"answer": true
					},
					{
						"version_id": "test-world-bkv3",
						"type": "tf",
						"hint": "Read the card again.",
						"why": "The card says this is the rule.",
						"source_ids": ["src"],
						"statement": "The warden rule 3 is true.",
						"answer": true
					}
				]
			}]
		}
	}]
};
function practicePlans() {
	const row = plan;
	return [{
		plan_id: row.plan_id,
		plan_version: row.plan_version,
		updated_at: "2026-11-23T00:00:00.000Z",
		title: row.title,
		tagline: row.tagline,
		kind: row.kind,
		emblem: row.theme.emblem,
		accent: row.theme.accent,
		units: row.units.length,
		levels: row.units.reduce((n, unit) => n + unit.levels.length, 0),
		plan,
		valid: true
	}];
}
function emptyVault(profile) {
	return {
		profile,
		progress: [],
		runs: [],
		outbox: [],
		explains: []
	};
}
function swapOwner(archives, from, to, live, fresh) {
	const next = {
		...archives,
		[from]: live
	};
	return {
		archives: next,
		live: next[to] ?? emptyVault(fresh)
	};
}
var SESSION_KEY = "sq.v1.session";
var BACKEND_KEY = "sq.v1.backend";
var REV_KEY = "sq.v1.rev";
var NOTES_KEY = "sq.v1.plannotes";
var USER_KEY = "sq.v1.clouduser";
var ROLE_KEY = "sq.v1.cloudrole";
var ARCHIVE_KEY = "sq.v1.owners";
var devMock = null;
function cloudUrl() {
	try {
		return localStorage.getItem("sq.v1.backend") ?? "";
	} catch {
		return "";
	}
}
function cloudSession() {
	try {
		return localStorage.getItem("sq.v1.session") ?? "";
	} catch {
		return "";
	}
}
function cloudRev() {
	const n = Number(localStorage.getItem("sq.v1.rev") ?? 0);
	return Number.isFinite(n) ? n : 0;
}
function setCloud(url, session) {
	localStorage.setItem(BACKEND_KEY, url);
	localStorage.setItem(SESSION_KEY, session);
}
function cloudUser() {
	try {
		return localStorage.getItem(USER_KEY) ?? "";
	} catch {
		return "";
	}
}
function cloudRole() {
	const role = localStorage.getItem(ROLE_KEY);
	return role === "admin" || role === "player" ? role : "";
}
function remember(url, id) {
	localStorage.setItem(SESSION_KEY, id.session);
	localStorage.setItem(USER_KEY, id.username);
	localStorage.setItem(ROLE_KEY, id.role);
	if (url && url !== "https://script.google.com/macros/s/AKfycbzmdtI0bEbVxPap91sCCJHwdzizpoHY-hiDU8ASHkHn35Yj4euXlKWaGorBNNarxL6rqg/exec" && BACKEND_URL.test(url)) localStorage.setItem(BACKEND_KEY, url);
	else localStorage.removeItem(BACKEND_KEY);
}
function resetBackendUrl() {
	localStorage.removeItem(BACKEND_KEY);
}
function saveBackendOverride(url) {
	const trimmed = url.trim();
	if (!trimmed || trimmed === "https://script.google.com/macros/s/AKfycbzmdtI0bEbVxPap91sCCJHwdzizpoHY-hiDU8ASHkHn35Yj4euXlKWaGorBNNarxL6rqg/exec") {
		localStorage.removeItem(BACKEND_KEY);
		return "";
	}
	if (!BACKEND_URL.test(trimmed)) return "That backend link is not a cloud script link.";
	localStorage.setItem(BACKEND_KEY, trimmed);
	return "";
}
function setRev(rev) {
	localStorage.setItem(REV_KEY, String(rev));
}
function mockEnabled() {
	return false;
}
function transportFor() {
	if (mockEnabled()) {
		if (!devMock) devMock = createMockBackend({ plans: practicePlans() });
		return (body) => Promise.resolve(devMock.handle(body));
	}
	const url = getBackendUrl();
	if (!url) return null;
	return httpTransport(url);
}
function buildSave(profile, runs, history, tiers) {
	const byMode = {};
	for (const run of runs) {
		const list = byMode[run.mode] ?? [];
		if (list.length < 50) list.push(run);
		byMode[run.mode] = list;
	}
	return compactSave({
		profile: {
			level: profile.level,
			xp: profile.xp,
			coins: profile.coins,
			streak: profile.streak,
			callsign: profile.callsign,
			lastHero: profile.lastHero,
			lastMain: profile.lastMain,
			lastBackup: profile.lastBackup
		},
		unlocks: profile.bossesBeaten,
		loadout: {
			hero: profile.lastHero,
			main: profile.lastMain,
			backup: profile.lastBackup
		},
		gear: profile.gear,
		coins: profile.coins,
		base: profile.base,
		history: history.map((row) => ({
			...row,
			attempts: row.attempts.slice(-3)
		})),
		tiers,
		reviews: profile.reviews,
		runs: byMode
	});
}
async function connectCloud(url, pin) {
	const transport = mockEnabled() ? transportFor() : BACKEND_URL.test(url) ? httpTransport(url) : null;
	if (!transport) return {
		ok: false,
		message: "That backend link is not a cloud script link."
	};
	const res = await loginPin(transport, pin);
	if (!res.ok) return {
		ok: false,
		message: res.message
	};
	setCloud(url, res.session);
	return {
		ok: true,
		message: ""
	};
}
async function signOutCloud() {
	const transport = transportFor();
	const session = cloudSession();
	if (transport && session) await logoutSession(transport, session);
	localStorage.removeItem(SESSION_KEY);
	localStorage.removeItem(USER_KEY);
	localStorage.removeItem(ROLE_KEY);
}
async function syncPhone(profile, runs, history, tiers) {
	const transport = transportFor();
	const session = cloudSession();
	if (!transport || !session) return null;
	const outbox = await allOutbox();
	const plans = await listPlanRecords();
	const explains = await allExplains();
	const result = await syncAll({
		transport,
		session,
		outbox,
		plans: plans.map((p) => ({
			plan_id: p.plan_id,
			plan_version: p.plan_version,
			updated_at: "",
			plan: p.plan,
			valid: p.valid
		})),
		explainOpIds: explains.filter((e) => !e.grade).map((e) => e.op_id),
		saveJson: buildSave(profile, runs, history, tiers),
		baseRev: cloudRev()
	});
	const keep = new Set(result.outbox.map((e) => e.op_id));
	for (const event of outbox) if (!keep.has(event.op_id)) await removeOutbox(event.op_id);
	for (const row of result.rejected) await pushRejected(row);
	for (const plan of result.plans) await putPlan({
		plan_id: plan.plan_id,
		plan_version: plan.plan_version,
		plan: plan.plan,
		valid: plan.valid,
		errors: []
	});
	if (result.sessionCleared) localStorage.removeItem(SESSION_KEY);
	if (result.save === "ok") setRev(result.rev);
	const notes = [
		...JSON.parse(localStorage.getItem("sq.v1.plannotes") || "[]"),
		...result.notes,
		...result.skipped
	];
	localStorage.setItem(NOTES_KEY, JSON.stringify(notes.slice(-20)));
	for (const grade of result.grades) {
		const existing = explains.find((e) => e.op_id === grade.op_id);
		if (existing) await saveExplain({
			...existing,
			grade: grade.grade,
			feedback: grade.feedback,
			graded_at: grade.graded_at
		});
	}
	return {
		...result,
		notices: noticesFor(plans, result.plans)
	};
}
async function forcePhoneSave(profile, runs, history, tiers) {
	const transport = transportFor();
	const session = cloudSession();
	if (!transport || !session) return null;
	const rev = await forceSave(transport, session, buildSave(profile, runs, history, tiers), cloudRev());
	if (rev !== null) setRev(rev);
	return rev;
}
async function applyCloudCopy(raw) {
	let data;
	try {
		data = JSON.parse(raw);
	} catch {
		return false;
	}
	const current = loadProfile();
	const incoming = data.profile ?? {};
	const loadout = data.loadout ?? {};
	saveProfile(mergeProfile({
		...current,
		...incoming,
		coins: typeof data.coins === "number" ? data.coins : incoming.coins ?? current.coins,
		gear: data.gear ?? current.gear,
		base: {
			...current.base,
			...data.base ?? {}
		},
		reviews: data.reviews ?? current.reviews,
		bossesBeaten: data.unlocks ?? current.bossesBeaten,
		lastHero: loadout.hero ?? incoming.lastHero ?? current.lastHero,
		lastMain: loadout.main ?? incoming.lastMain ?? current.lastMain,
		lastBackup: loadout.backup ?? incoming.lastBackup ?? current.lastBackup
	}));
	const history = Array.isArray(data.history) ? data.history : [];
	for (const row of history) {
		if (!row || typeof row !== "object") continue;
		const item = row;
		if (!item.plan_id || !item.check_id || !item.level_id) continue;
		await saveProgress({
			plan_id: item.plan_id,
			unit_id: "",
			level_id: item.level_id,
			check_id: item.check_id,
			attempts: (item.attempts ?? []).slice(-3).map((mark) => ({
				correct: !!mark.correct,
				ts: (/* @__PURE__ */ new Date()).toISOString(),
				version_id: ""
			}))
		});
	}
	return true;
}
async function peekCloudSave() {
	const transport = transportFor();
	const session = cloudSession();
	if (!transport || !session) return {
		exists: false,
		rev: 0,
		updatedAt: "",
		data: ""
	};
	return fetchSave(transport, session);
}
function noticesFor(before, after) {
	const out = [];
	for (const plan of after) {
		const prev = before.find((row) => row.plan_id === plan.plan_id);
		const title = plan.plan && typeof plan.plan === "object" && "title" in plan.plan ? String(plan.plan.title) : plan.plan_id;
		if (!prev) out.push({
			kind: "new",
			title,
			version: plan.plan_version,
			planId: plan.plan_id
		});
		else if (plan.plan_version > prev.plan_version) out.push({
			kind: "updated",
			title,
			version: plan.plan_version,
			planId: plan.plan_id
		});
	}
	return out;
}
function readArchives() {
	try {
		const parsed = JSON.parse(localStorage.getItem(ARCHIVE_KEY) || "{}");
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
async function readVault() {
	return {
		profile: loadProfile(),
		progress: await everyProgress(),
		runs: await allRuns(),
		outbox: await allOutbox(),
		explains: await allExplains()
	};
}
async function writeVault(vault) {
	saveProfile(mergeProfile(vault.profile));
	await idbClear("progress");
	await idbClear("runs");
	await idbClear("outbox");
	await idbClear("explains");
	for (const row of vault.progress) await saveProgress(row);
	for (const run of vault.runs) await saveRun(run);
	for (const event of vault.outbox) if (event.op_id) await pushOutbox(event);
	for (const row of vault.explains) await saveExplain(row);
}
function formProblem(pin, username, mode, invite) {
	if (!/^\d{4}$/.test(pin)) return "PIN is 4 digits.";
	const name = checkName(username);
	if (name) return name;
	if (mode === "signup" && invite && checkInvite(invite)) return checkInvite(invite);
	return "";
}
async function enterCloud(url, username, pin, mode, invite = "") {
	const problem = formProblem(pin, username, mode, invite);
	if (problem) return {
		ok: false,
		message: problem
	};
	const transport = mockEnabled() ? transportFor() : httpTransport(url && BACKEND_URL.test(url) ? url : getBackendUrl());
	if (!transport) return {
		ok: false,
		message: "That backend link is not a cloud script link."
	};
	const id = mode === "signup" ? await signupUser(transport, username, pin, invite) : await loginUser(transport, username, pin);
	if (!id.ok) return {
		ok: false,
		message: id.message
	};
	const from = cloudUser();
	if (from && from !== id.username) {
		const swapped = swapOwner(readArchives(), from, id.username, await readVault(), defaultProfile());
		localStorage.setItem(ARCHIVE_KEY, JSON.stringify(swapped.archives));
		await writeVault(swapped.live);
	}
	remember(mockEnabled() ? "" : url, id);
	return {
		ok: true,
		message: ""
	};
}
async function refreshIdentity() {
	const transport = transportFor();
	const session = cloudSession();
	if (!transport || !session) return null;
	const id = await whoami(transport, session);
	if (!id.ok) {
		localStorage.removeItem(SESSION_KEY);
		localStorage.removeItem(USER_KEY);
		localStorage.removeItem(ROLE_KEY);
		return id;
	}
	localStorage.setItem(USER_KEY, id.username);
	localStorage.setItem(ROLE_KEY, id.role);
	return id;
}
async function authed(action, extra) {
	const transport = transportFor();
	const session = cloudSession();
	if (!transport || !session) return {
		ok: false,
		error: "bad_session"
	};
	return callBackend(transport, {
		action,
		session,
		...extra
	});
}
async function cloudUsers() {
	const res = await authed("users_list", {});
	return Array.isArray(res.users) ? res.users : [];
}
async function setUserActive(username, active) {
	const res = await authed("user_active", {
		username,
		active
	});
	return res.ok === true ? "" : messageFor(res);
}
async function resetUserPin(username, pin) {
	if (!/^\d{4}$/.test(pin)) return "PIN is 4 digits.";
	const res = await authed("pin_reset", {
		username,
		pin
	});
	return res.ok === true ? "" : messageFor(res);
}
async function cloudInvite() {
	const res = await authed("invite_get", {});
	if (res.ok !== true) return null;
	return {
		code: String(res.code ?? ""),
		paused: res.paused === true
	};
}
async function setInvite(code) {
	const res = await authed("invite_set", { code });
	return res.ok === true ? "" : messageFor(res);
}
async function rotateInvite() {
	const res = await authed("invite_rotate", {});
	if (res.ok !== true) return null;
	return {
		code: String(res.code ?? ""),
		paused: res.paused === true
	};
}
async function pauseInvite(paused) {
	const res = await authed("invite_pause", { paused });
	return res.ok === true ? "" : messageFor(res);
}
function CloudPanel({ lastSync, syncMsg, onSync, onRefresh }) {
	const [username, setUsername] = (0, import_react.useState)("");
	const [pin, setPin] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [invite, setInviteCode] = (0, import_react.useState)("");
	const [showPin, setShowPin] = (0, import_react.useState)(false);
	const [showConfirm, setShowConfirm] = (0, import_react.useState)(false);
	const [showReset, setShowReset] = (0, import_react.useState)(false);
	const [mode, setMode] = (0, import_react.useState)("login");
	const [error, setError] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [user, setUser] = (0, import_react.useState)(() => cloudUser());
	const [role, setRole] = (0, import_react.useState)(() => cloudRole());
	const [signed, setSigned] = (0, import_react.useState)(() => !!cloudSession());
	const [mock, setMock] = (0, import_react.useState)(() => mockEnabled());
	const [sheet, setSheet] = (0, import_react.useState)(null);
	const [users, setUsers] = (0, import_react.useState)([]);
	const [code, setCode] = (0, import_react.useState)("");
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [resetFor, setResetFor] = (0, import_react.useState)("");
	const [resetPin, setResetPin] = (0, import_react.useState)("");
	const [resetConfirm, setResetConfirm] = (0, import_react.useState)("");
	const [offFor, setOffFor] = (0, import_react.useState)("");
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [advanced, setAdvanced] = (0, import_react.useState)(false);
	const [custom, setCustom] = (0, import_react.useState)(() => cloudUrl());
	const [linkNote, setLinkNote] = (0, import_react.useState)("");
	const screenRef = (0, import_react.useRef)(null);
	const noteTimer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!cloudSession()) return;
		refreshIdentity().then(async (id) => {
			if (!id?.ok) {
				setSigned(false);
				setUser("");
				setRole("");
				return;
			}
			setSigned(true);
			setUser(id.username);
			setRole(id.role);
			if (id.role === "admin") await loadAdmin();
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (!sheet) return;
		const onKey = (event) => {
			if (event.key === "Escape") setSheet(null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [sheet]);
	(0, import_react.useEffect)(() => {
		if (screenRef.current) screenRef.current.scrollTop = 0;
	}, []);
	function reveal(event) {
		event.currentTarget.scrollIntoView({ block: "center" });
	}
	function clearPins() {
		setPin("");
		setConfirm("");
		setResetPin("");
		setResetConfirm("");
	}
	function clearFields() {
		setUsername("");
		setPin("");
		setConfirm("");
		setInviteCode("");
		setResetPin("");
		setResetConfirm("");
	}
	async function loadAdmin() {
		setUsers(await cloudUsers());
		const card = await cloudInvite();
		if (card) {
			setCode(card.code);
			setPaused(card.paused);
		}
	}
	async function submit(nextMode) {
		const typed = pin;
		const named = username.trim();
		const typedInvite = invite;
		const again = confirm;
		setError("");
		setNote("");
		if (nextMode === "signup" && typed !== again) {
			setError("Those PINs do not match.");
			clearPins();
			return;
		}
		const nameError = checkName(named);
		if (nameError) {
			setError(nameError);
			clearPins();
			return;
		}
		if (nextMode === "signup" && typedInvite && checkInvite(typedInvite)) {
			setError(checkInvite(typedInvite));
			clearPins();
			return;
		}
		setBusy(true);
		const res = await enterCloud("", named, typed, nextMode, nextMode === "signup" ? typedInvite.trim() : "");
		setBusy(false);
		clearFields();
		if (!res.ok) {
			setError(res.message);
			return;
		}
		setSigned(true);
		setUser(cloudUser());
		setRole(cloudRole());
		setSheet(null);
		if (cloudRole() === "admin") await loadAdmin();
		await onRefresh();
	}
	async function logOut() {
		await signOutCloud();
		setSigned(false);
		setUser("");
		setRole("");
		setSheet(null);
		setNote("");
		clearFields();
		await onRefresh();
	}
	const pinField = (value, setValue, shown, label, toggle, hideLabel) => {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "sq-field",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "sq-pinrow",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: shown ? "text" : "password",
					inputMode: "numeric",
					autoComplete: "off",
					maxLength: 4,
					value,
					onFocus: reveal,
					onChange: (e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 4))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sq-mini sq-press",
					onClick: toggle,
					children: hideLabel
				})]
			})]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen sq-cloud",
		ref: screenRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sq-display",
				children: "Cloud"
			}),
			signed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-strip",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: user }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sq-chip",
						children: role === "admin" ? "Admin" : "Player"
					})]
				}),
				syncMsg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: syncMsg }) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					"aria-live": "assertive",
					children: error
				}) : linkNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: linkNote
				}) : null,
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: note }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sq-num",
					children: lastSync ? `Last synced ${lastSync}` : "Not synced yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press sq-wide",
					onClick: onSync,
					children: "Sync now"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press sq-wide",
					onClick: () => {
						setMode("login");
						setError("");
						clearFields();
						setSheet("switch");
					},
					children: "Switch account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press sq-wide",
					onClick: () => void logOut(),
					children: "Log out"
				}),
				role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Admin" }),
					users.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "sq-statline",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.username }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-chip",
								children: row.role === "admin" ? "Admin" : "Player"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-chip",
								children: row.active ? "On" : "Off"
							}),
							row.username !== user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => {
									if (row.active) {
										setOffFor(row.username);
										setError("");
										setSheet("off");
										return;
									}
									setUserActive(row.username, true).then(async (msg) => {
										setError(msg);
										setUsers(await cloudUsers());
									});
								},
								children: row.active ? "Turn off" : "Turn on"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => {
									setResetFor(row.username);
									setResetPin("");
									setResetConfirm("");
									setError("");
									setSheet("reset");
								},
								children: "Reset PIN"
							})] }) : null
						]
					}, row.username)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Invite" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sq-num",
						children: code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-chips",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => {
									navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
								},
								children: copied ? "Copied" : "Copy"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => {
									setError("");
									setSheet("rotate");
								},
								children: "Rotate"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => void pauseInvite(!paused).then(async (msg) => {
									setError(msg);
									const card = await cloudInvite();
									if (card) {
										setCode(card.code);
										setPaused(card.paused);
									}
								}),
								children: paused ? "Resume" : "Pause"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "sq-field",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Change invite" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: invite,
							autoCapitalize: "off",
							onFocus: reveal,
							onChange: (e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: () => {
							const next = invite;
							const bad = checkInvite(next);
							if (bad) {
								setError(bad);
								clearFields();
								return;
							}
							setInvite(next).then(async (msg) => {
								setError(msg);
								clearFields();
								const card = await cloudInvite();
								if (card) setCode(card.code);
							});
						},
						children: "Save invite"
					})
				] }) : null
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Side Quest Cloud ready" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sq-chip",
					children: "Not connected"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-pick-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `sq-mini sq-press ${mode === "login" ? "is-picked" : ""}`,
						onClick: () => {
							setMode("login");
							setError("");
						},
						children: "Log in"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `sq-mini sq-press ${mode === "signup" ? "is-picked" : ""}`,
						onClick: () => {
							setMode("signup");
							setError("");
						},
						children: "Sign up"
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					"aria-live": "assertive",
					children: error
				}) : linkNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: linkNote
				}) : null,
				null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "sq-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: username,
						autoCapitalize: "off",
						onFocus: reveal,
						onChange: (e) => setUsername(e.target.value.replace(/[^A-Za-z0-9_-]/g, ""))
					})]
				}),
				pinField(pin, setPin, showPin, "PIN", () => setShowPin((v) => !v), showPin ? "Hide" : "Show"),
				mode === "signup" ? pinField(confirm, setConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show") : null,
				mode === "signup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "sq-field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Invite" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: invite,
						autoCapitalize: "off",
						onFocus: reveal,
						onChange: (e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press sq-wide",
					disabled: busy,
					onClick: () => void submit(mode),
					children: mode === "signup" ? "Sign up" : "Log in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sq-mini sq-press",
					onClick: () => setAdvanced((v) => !v),
					children: "Advanced: Server link"
				}),
				advanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-field",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Server link" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "url",
							placeholder: "Using the default link",
							value: custom,
							autoCapitalize: "off",
							autoCorrect: "off",
							onFocus: reveal,
							onChange: (e) => setCustom(e.target.value.trim())
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-mini sq-press",
							onClick: () => {
								if (saveBackendOverride(custom)) {
									setLinkNote("");
									setError("That link doesn't look right. Check it and try again.");
									return;
								}
								setError("");
								setCustom(cloudUrl());
							},
							children: "Save link"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-mini sq-press",
							onClick: () => {
								resetBackendUrl();
								setCustom("");
								setError("");
								setLinkNote("Reset to default link");
								if (noteTimer.current) window.clearTimeout(noteTimer.current);
								noteTimer.current = window.setTimeout(() => setLinkNote(""), 3e3);
							},
							children: "Reset to default"
						})
					]
				}) : null
			] }),
			sheet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				onClick: (e) => {
					if (e.target === e.currentTarget) setSheet(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "sq-sheet sq-sheet-fit",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-x sq-press",
							"aria-label": "Close",
							onClick: () => setSheet(null),
							children: "X"
						}),
						sheet === "switch" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Switch account" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This phone keeps one player at a time. The other player's progress is parked, not merged." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-pick-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `sq-mini sq-press ${mode === "login" ? "is-picked" : ""}`,
									onClick: () => setMode("login"),
									children: "Log in"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `sq-mini sq-press ${mode === "signup" ? "is-picked" : ""}`,
									onClick: () => setMode("signup"),
									children: "Sign up"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "sq-field",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: username,
									onChange: (e) => setUsername(e.target.value.replace(/[^A-Za-z0-9_-]/g, ""))
								})]
							}),
							pinField(pin, setPin, showPin, "PIN", () => setShowPin((v) => !v), showPin ? "Hide" : "Show"),
							mode === "signup" ? pinField(confirm, setConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show") : null,
							mode === "signup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "sq-field",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Invite" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: invite,
									autoCapitalize: "off",
									onFocus: reveal,
									onChange: (e) => setInviteCode(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))
								})]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-pick-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-gold sq-press",
									disabled: busy,
									onClick: () => void submit("login"),
									children: "Log in"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-mini sq-press",
									disabled: busy,
									onClick: () => void submit("signup"),
									children: "Sign up"
								})]
							})
						] }) : null,
						sheet === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Reset PIN" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: resetFor }),
							pinField(resetPin, setResetPin, showReset, "New PIN", () => setShowReset((v) => !v), showReset ? "Hide" : "Show"),
							pinField(resetConfirm, setResetConfirm, showConfirm, "Confirm PIN", () => setShowConfirm((v) => !v), showConfirm ? "Hide" : "Show"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-gold sq-press sq-wide",
								onClick: () => {
									if (resetPin !== resetConfirm) {
										setError("Those PINs do not match.");
										setResetPin("");
										setResetConfirm("");
										return;
									}
									const next = resetPin;
									const who = resetFor;
									setResetPin("");
									setResetConfirm("");
									resetUserPin(who, next).then((msg) => {
										if (msg) setError(msg);
										else {
											setError("");
											setNote(`PIN reset for ${who}. Tell them in person.`);
											setSheet(null);
										}
									});
								},
								children: "Save PIN"
							})
						] }) : null,
						sheet === "off" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
								users.find((row) => row.username === offFor)?.active ? "Turn off" : "Turn on",
								" ",
								offFor,
								"?"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nothing is sent until you confirm." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-gold sq-press",
								onClick: () => {
									const row = users.find((item) => item.username === offFor);
									const next = row ? !row.active : false;
									setSheet(null);
									setUserActive(offFor, next).then(async (msg) => {
										setError(msg);
										setUsers(await cloudUsers());
									});
								},
								children: "Confirm"
							})
						] }) : null,
						sheet === "rotate" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Rotate the invite?" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nothing is sent until you confirm." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-gold sq-press",
								onClick: () => {
									setSheet(null);
									rotateInvite().then((card) => {
										if (card) {
											setCode(card.code);
											setPaused(card.paused);
										}
									});
								},
								children: "Confirm"
							})
						] }) : null,
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							"aria-live": "assertive",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "sq-mini sq-press",
							onClick: () => setSheet(null),
							children: "Cancel"
						})
					]
				})
			}) : null
		]
	});
}
/** 1.0 + 0.25 per correct after the first, capped at 3. Vex steps 20% faster. */
function comboMultiplier(consecutive, hero) {
	const step = hero === "vex" ? .3 : .25;
	const extra = Math.max(0, consecutive - 1);
	return Math.min(3, 1 + step * extra);
}
/** Up to +50% when answered inside the first 40% of the timer (Nova widens that window 25%). */
function speedMultiplier(elapsed, budget, hero) {
	if (budget <= 0) return 1;
	const window = .4 * (hero === "nova" ? 1.25 : 1);
	const ratio = Math.max(0, elapsed) / budget;
	if (ratio >= window) return 1;
	return 1 + .5 * (1 - ratio / window);
}
function questionBudget(wave, main, backup) {
	return 12 - (Math.min(6, Math.max(1, wave)) - 1) * 1.2 + 3 * perkPower("more_time", main, backup);
}
function shotScore(opts) {
	const combo = comboMultiplier(opts.consecutive, opts.hero);
	const speed = speedMultiplier(opts.elapsed, opts.budget, opts.hero);
	const forgeMul = 1 + .03 * Math.min(5, opts.forge ?? 0);
	const dmgPerk = 1 + .25 * perkPower("damage_boost", opts.main, opts.backup) * forgeMul;
	const damage = 100 * combo * speed * dmgPerk * (1 + (opts.booster ?? 0));
	return {
		damage,
		scoreGain: damage * (1 + .2 * perkPower("extra_points", opts.main, opts.backup)),
		combo,
		speed
	};
}
function dropRewards(score, extracted) {
	const base = Math.max(0, Math.round(score / 25));
	return {
		xp: extracted ? Math.round(base * 1.25) : base,
		coins: Math.max(0, Math.round(score / 40))
	};
}
var CONTRACTS = [
	"headhunter",
	"scavenger",
	"untouchable",
	"hot_streak",
	"speed_demon",
	"deep_drop"
];
function drawContracts(seed) {
	const list = CONTRACTS.slice();
	let a = seed >>> 0 || 1;
	const next = () => {
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
	for (let i = list.length - 1; i > 0; i--) {
		const j = Math.floor(next() * (i + 1));
		const tmp = list[i];
		list[i] = list[j];
		list[j] = tmp;
	}
	return [list[0], list[1]];
}
function contractLabel(id) {
	if (id === "headhunter") return "Headhunter";
	if (id === "scavenger") return "Scavenger";
	if (id === "untouchable") return "Untouchable";
	if (id === "hot_streak") return "Hot Streak";
	if (id === "speed_demon") return "Speed Demon";
	return "Deep Drop";
}
function contractMet(id, stats) {
	if (id === "headhunter") return stats.headshots >= 6;
	if (id === "scavenger") return stats.bounties >= 2;
	if (id === "untouchable") return stats.zone >= 3 && !stats.platesBroken;
	if (id === "hot_streak") return stats.combo >= 3;
	if (id === "speed_demon") return stats.fast >= 5;
	return stats.zone >= 5;
}
/** Zone 1 is x1.0. Each later zone adds 0.5, so zone 6 is x3.5. */
function zoneMultiplier(zone) {
	return 1 + (Math.min(6, Math.max(1, zone)) - 1) * .5;
}
function zoneHit(zone) {
	if (zone >= 6) return 30;
	if (zone >= 4) return 25;
	return 20;
}
function startPlates(extra, hp) {
	const plates = 2 + Math.max(0, extra);
	return {
		plates,
		plateHp: 25,
		maxPlates: plates,
		hp
	};
}
/** Plates (25 each) break before hp. */
function absorbHit(state, dmg) {
	let plates = state.plates;
	let plateHp = state.plateHp;
	let hp = state.hp;
	let left = Math.max(0, dmg);
	let cracked = false;
	while (left > 0 && plates > 0) {
		cracked = true;
		const use = Math.min(plateHp, left);
		plateHp -= use;
		left -= use;
		if (plateHp <= 0) {
			plates -= 1;
			plateHp = plates > 0 ? 25 : 0;
		}
	}
	if (left > 0) hp = Math.max(0, hp - left);
	return {
		plates,
		plateHp,
		maxPlates: state.maxPlates,
		hp,
		cracked
	};
}
/** Two fast corrects in a row restore one broken plate. */
function replate(state, fastStreak) {
	if (fastStreak >= 2 && state.plates < state.maxPlates) {
		const plateHp = state.plates === 0 ? 25 : state.plateHp || 25;
		return {
			state: {
				...state,
				plates: state.plates + 1,
				plateHp
			},
			restored: true
		};
	}
	return {
		state,
		restored: false
	};
}
function bountyStrike(pips, correct) {
	if (!correct) return {
		pips: 3,
		dead: false,
		reset: true
	};
	const next = pips - 1;
	if (next <= 0) return {
		pips: 0,
		dead: true,
		reset: false
	};
	return {
		pips: next,
		dead: false,
		reset: false
	};
}
function crateTake(value, tapped) {
	return tapped ? value : Math.round(value * .5);
}
function lootCoins(loot) {
	return Math.min(150, Math.max(0, Math.round(loot / 50)));
}
function bankLoot(loot, eliminated) {
	if (eliminated) return Math.round(loot * .25);
	return Math.round(loot);
}
var BUY_PRICE = {
	plate: 300,
	revive: 600,
	hazard: 250
};
function buyStation(loot, item, revived) {
	if (item === "revive" && revived) return {
		loot,
		ok: false,
		revived
	};
	const price = BUY_PRICE[item];
	if (loot < price) return {
		loot,
		ok: false,
		revived
	};
	return {
		loot: loot - price,
		ok: true,
		revived: item === "revive" ? true : revived
	};
}
function headshotWindow(hero, scopeBonus = 0) {
	return Math.min(.8, .4 * (hero === "nova" ? 1.25 : 1) + scopeBonus);
}
/** Boss hit points: 1500 times the region number (1-based). */
function bossMaxHp(unitNumber) {
	return 1500 * Math.max(1, unitNumber);
}
function raidPlayerMax(hero) {
	return maxHealth(hero);
}
/** Phase 2 at 66% HP and below. Phase 3 at 33% and below. */
function raidPhase(hp, max) {
	if (max <= 0) return 3;
	const ratio = hp / max;
	if (ratio <= .33) return 3;
	if (ratio <= .66) return 2;
	return 1;
}
function fuseSeconds(phase) {
	return phase >= 3 ? 6 : 8;
}
function classifyFuse(elapsedMs, fuseMs, correct) {
	if (elapsedMs >= fuseMs) return "landed";
	return correct ? "parry" : "wrong";
}
/** 100 x Drop Zone combo x damage perk. No speed term: the raid formula is combo and perks only. */
function parryDamage(opts) {
	const combo = comboMultiplier(opts.consecutive, opts.hero);
	const forgeMul = 1 + .03 * Math.min(5, opts.forge ?? 0);
	const dmgPerk = 1 + .25 * perkPower("damage_boost", opts.main, opts.backup) * forgeMul;
	return {
		damage: 100 * combo * dmgPerk * (1 + (opts.booster ?? 0)),
		combo
	};
}
function applyRaidHit(state, kind, hit) {
	if (kind === "parry" && hit) {
		const streak = state.comboStreak + 1;
		return {
			...state,
			bossHp: Math.max(0, state.bossHp - hit.damage),
			comboStreak: streak,
			bestCombo: Math.max(state.bestCombo, streak),
			damage: state.damage + hit.damage,
			parries: state.parries + 1,
			answered: state.answered + 1,
			correct: state.correct + 1
		};
	}
	return {
		...state,
		health: Math.max(0, state.health - 15),
		comboStreak: 0,
		answered: state.answered + (kind === "wrong" ? 1 : 0)
	};
}
function raidOutcome(state) {
	if (state.bossHp <= 0) return "win";
	if (state.health <= 0) return "loss";
	return "playing";
}
function bossChecks(plan, unitId) {
	const unit = findUnit(plan, unitId);
	if (!unit) return {
		linked: [],
		own: []
	};
	const byId = /* @__PURE__ */ new Map();
	for (const level of unit.levels) for (const check of level.checks) byId.set(check.check_id, check);
	return {
		linked: unit.boss.check_ids.map((id) => byId.get(id)).filter((c) => !!c),
		own: unit.boss.checks ?? []
	};
}
/** Phase 1: linked checks plus the boss's own. Phase 2: difficulty 2+. Phase 3: boss-only, difficulty 3. */
function poolForPhase(linked, own, phase) {
	const all = [...linked, ...own];
	if (phase <= 1) return all.length ? all : own;
	if (phase === 2) {
		const hard = all.filter((c) => c.difficulty >= 2);
		return hard.length ? hard : all;
	}
	const bossHard = own.filter((c) => c.difficulty >= 3);
	if (bossHard.length) return bossHard;
	return own.length ? own : all;
}
function QuestionPanel({ version, accent, disabled, hiddenChoices, assist, onAnswer }) {
	if (version.type === "mc") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mc, {
		version,
		accent,
		disabled,
		hidden: hiddenChoices ?? [],
		assist,
		onAnswer
	});
	if (version.type === "tf") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tf, {
		version,
		accent,
		disabled,
		assist,
		onAnswer
	});
	if (version.type === "order") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Order, {
		version,
		accent,
		disabled,
		assist,
		onAnswer
	});
	if (version.type === "match") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Match, {
		version,
		accent,
		disabled,
		assist,
		onAnswer
	});
	if (version.type === "fill") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fill, {
		version,
		accent,
		disabled,
		assist,
		onAnswer
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Explain, {
		version,
		disabled,
		onAnswer
	});
}
function Mc({ version, accent, disabled, hidden, assist, onAnswer }) {
	const tiles = (0, import_react.useMemo)(() => {
		const rng = mulberry32(hash(version.version_id));
		const all = (version.choices ?? []).map((text, index) => ({
			text,
			index
		}));
		const extra = assist ? all.map((t) => t.index).filter((i) => i !== version.answer).slice(0, 2) : [];
		const gone = /* @__PURE__ */ new Set([...hidden, ...extra]);
		return shuffle(all, rng).filter((t) => !gone.has(t.index));
	}, [
		version,
		hidden,
		assist
	]);
	const stacked = (version.choices ?? []).some((choice) => choice.length > 22);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sq-prompt",
			children: version.prompt
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: stacked ? "sq-mc is-stacked" : "sq-mc",
			children: tiles.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-tile sq-press",
				style: { borderColor: accent },
				disabled,
				onClick: () => onAnswer({
					type: "mc",
					index: t.index
				}),
				children: t.text
			}, t.index))
		})]
	});
}
function Tf({ version, accent, disabled, assist, onAnswer }) {
	const [dx, setDx] = (0, import_react.useState)(0);
	const start = (0, import_react.useRef)({
		x: 0,
		t: 0,
		dragging: false
	});
	const send = (value) => {
		if (disabled) return;
		onAnswer({
			type: "tf",
			value
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-kicker",
				children: "Swipe right for true, left for false"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-tf-card",
				style: {
					transform: `translateX(${dx}px) rotate(${dx / 12}deg)`,
					borderColor: dx > 24 ? "var(--sq-green)" : dx < -24 ? "var(--sq-hot)" : accent
				},
				onPointerDown: (e) => {
					if (disabled) return;
					start.current = {
						x: e.clientX,
						t: performance.now(),
						dragging: true
					};
					e.currentTarget.setPointerCapture(e.pointerId);
				},
				onPointerMove: (e) => {
					if (!start.current.dragging) return;
					setDx(e.clientX - start.current.x);
				},
				onPointerUp: (e) => {
					if (!start.current.dragging) return;
					const moved = e.clientX - start.current.x;
					const dt = Math.max(1, performance.now() - start.current.t);
					const flick = Math.abs(moved) / dt > .55 && Math.abs(moved) > 36;
					start.current.dragging = false;
					if (moved > 80 || flick && moved > 0) send(true);
					else if (moved < -80 || flick && moved < 0) send(false);
					setDx(0);
				},
				onPointerCancel: () => {
					start.current.dragging = false;
					setDx(0);
				},
				children: version.statement
			}),
			assist ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-hint",
				children: version.hint
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-tf-actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-tile sq-press sq-false",
					disabled,
					onClick: () => send(false),
					children: "False"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-tile sq-press sq-true",
					disabled,
					onClick: () => send(true),
					children: "True"
				})]
			})
		]
	});
}
function Order({ version, accent, disabled, assist, onAnswer }) {
	const items = (0, import_react.useMemo)(() => {
		const base = [...version.items_in_order ?? []];
		if (assist) {
			const head = base.slice(0, 2);
			const rest = shuffle(base.slice(2), mulberry32(hash(version.version_id) + 3));
			return [...head, ...rest];
		}
		return shuffle(base, mulberry32(hash(version.version_id) + 3));
	}, [version, assist]);
	const locked = assist ? Math.min(2, items.length) : 0;
	const [rows, setRows] = (0, import_react.useState)(items);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const drag = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => setRows(items), [items]);
	const move = (from, to) => {
		if (from === to || to < 0 || to >= rows.length || from < locked || to < locked) return;
		const next = rows.slice();
		const [row] = next.splice(from, 1);
		next.splice(to, 0, row);
		setRows(next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-prompt",
				children: version.prompt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-order",
				children: rows.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: `sq-tile sq-order-row ${picked === index ? "is-picked" : ""}`,
					style: { borderColor: accent },
					disabled,
					onPointerDown: (e) => {
						drag.current = {
							index,
							y: e.clientY,
							moved: false
						};
					},
					onPointerMove: (e) => {
						const d = drag.current;
						if (!d) return;
						const delta = e.clientY - d.y;
						if (Math.abs(delta) > 28) {
							const dir = delta > 0 ? 1 : -1;
							move(d.index, d.index + dir);
							drag.current = {
								index: d.index + dir,
								y: e.clientY,
								moved: true
							};
						}
					},
					onPointerUp: () => {
						const d = drag.current;
						drag.current = null;
						if (!d || d.moved) return;
						if (index < locked) return;
						if (picked === null) setPicked(index);
						else if (picked === index) setPicked(null);
						else {
							const next = rows.slice();
							const a = next[picked];
							next[picked] = next[index];
							next[index] = a;
							setRows(next);
							setPicked(null);
						}
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sq-num",
						children: index + 1
					}), row]
				}, row))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				disabled,
				onClick: () => onAnswer({
					type: "order",
					order: rows
				}),
				children: "Lock in"
			})
		]
	});
}
function Match({ version, accent, disabled, assist, onAnswer }) {
	const pairs = version.pairs ?? [];
	const rights = (0, import_react.useMemo)(() => shuffle(pairs.map((p) => p.right), mulberry32(hash(version.version_id) + 9)), [version]);
	const [leftSel, setLeftSel] = (0, import_react.useState)(null);
	const [linked, setLinked] = (0, import_react.useState)([]);
	const sent = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		sent.current = false;
		const seed = assist && pairs[0] ? [{
			left: pairs[0].left,
			right: pairs[0].right
		}] : [];
		setLinked(seed);
		setLeftSel(null);
	}, [version.version_id, assist]);
	(0, import_react.useEffect)(() => {
		if (!sent.current && linked.length === pairs.length && pairs.length > 0) {
			sent.current = true;
			onAnswer({
				type: "match",
				pairs: linked
			});
		}
	}, [
		linked,
		pairs.length,
		onAnswer
	]);
	const undo = (left) => setLinked((list) => list.filter((p) => p.left !== left));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sq-prompt",
			children: version.prompt
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-match",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: pairs.map((p) => {
				const hit = linked.find((l) => l.left === p.left);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-tile sq-match-chip ${leftSel === p.left ? "is-picked" : ""}`,
					style: { borderColor: accent },
					disabled,
					onClick: () => {
						if (hit) undo(p.left);
						else setLeftSel(p.left);
					},
					children: p.left
				}, p.left);
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: rights.map((right) => {
				const hit = linked.find((l) => l.right === right);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-tile sq-match-chip",
					disabled: disabled || !!hit,
					onClick: () => {
						if (!leftSel) return;
						setLinked((list) => [...list.filter((p) => p.left !== leftSel && p.right !== right), {
							left: leftSel,
							right
						}]);
						setLeftSel(null);
					},
					children: hit ? `${hit.left} with ${right}` : right
				}, right);
			}) })]
		})]
	});
}
function Fill({ version, accent, disabled, assist, onAnswer }) {
	const bank = (0, import_react.useMemo)(() => {
		const all = shuffle([...version.bank ?? []], mulberry32(hash(version.version_id) + 11));
		if (!assist) return all;
		const answer = typeof version.answer === "string" ? version.answer : version.accept?.[0] ?? "";
		const wrong = all.filter((tile) => tile !== answer);
		const drop = new Set(wrong.slice(0, Math.ceil(wrong.length / 2)));
		return all.filter((tile) => !drop.has(tile));
	}, [version, assist]);
	const [choice, setChoice] = (0, import_react.useState)(null);
	const [before, after] = (version.prompt ?? "").split("___");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-prompt",
				children: [
					before,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sq-blank",
						children: choice ?? " "
					}),
					after
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-bank",
				children: bank.map((tile) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-tile sq-press ${choice === tile ? "is-picked" : ""}`,
					style: { borderColor: accent },
					disabled,
					onClick: () => setChoice(tile),
					children: tile
				}, tile))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				disabled: disabled || !choice,
				onClick: () => choice && onAnswer({
					type: "fill",
					text: choice
				}),
				children: "Lock in"
			})
		]
	});
}
function Explain({ version, disabled, onAnswer }) {
	const [text, setText] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-q",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-prompt",
				children: version.prompt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "sq-area",
				maxLength: 1200,
				value: text,
				disabled,
				onChange: (e) => setText(e.target.value),
				placeholder: "Say it in your own words"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				disabled: disabled || text.trim().length === 0,
				onClick: () => onAnswer({
					type: "explain",
					text: text.slice(0, 1200)
				}),
				children: "Save"
			})
		]
	});
}
function hash(id) {
	let h = 2166136261;
	for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
	return h >>> 0;
}
var ctx = null;
var enabled = true;
function setSoundEnabled(on) {
	enabled = on;
}
function unlockSound() {
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return;
	if (!ctx) ctx = new AC();
	if (ctx.state === "suspended") ctx.resume();
}
function blip(kind) {
	if (!enabled || !ctx) return;
	const o = ctx.createOscillator();
	const g = ctx.createGain();
	o.type = "square";
	o.connect(g);
	g.connect(ctx.destination);
	const now = ctx.currentTime;
	const start = kind === "ok" ? 620 : kind === "bad" ? 160 : kind === "go" ? 480 : 360;
	o.frequency.setValueAtTime(start, now);
	if (kind === "ok") o.frequency.exponentialRampToValueAtTime(920, now + .1);
	if (kind === "bad") o.frequency.exponentialRampToValueAtTime(90, now + .12);
	g.gain.setValueAtTime(.045, now);
	g.gain.exponentialRampToValueAtTime(1e-4, now + .16);
	o.start(now);
	o.stop(now + .17);
}
function buzz(ms, haptics) {
	if (!haptics) return;
	try {
		navigator.vibrate?.(ms);
	} catch {}
	const label = document.getElementById("sq-haptic-label");
	if (label) label.click();
}
function note(channel, value) {
	const key = channel === "cue" ? "__sqCue" : "__sqHaptic";
	const host = window;
	host[key] = [...host[key] ?? [], value].slice(-16);
}
/** Local oscillator only. Silent when Sound is off. */
function cue(kind) {
	if (!enabled || !ctx) {
		note("cue", "off");
		return;
	}
	note("cue", kind);
	const o = ctx.createOscillator();
	const g = ctx.createGain();
	o.type = kind === "thock" || kind === "buzz" || kind === "lose" ? "sine" : "triangle";
	o.connect(g);
	g.connect(ctx.destination);
	const now = ctx.currentTime;
	const [from, to, dur] = {
		place: [
			520,
			700,
			.09
		],
		thock: [
			210,
			90,
			.07
		],
		rise: [
			540,
			920,
			.16
		],
		buzz: [
			150,
			70,
			.14
		],
		chime: [
			660,
			990,
			.22
		],
		win: [
			523,
			784,
			.28
		],
		lose: [
			196,
			90,
			.32
		],
		shot: [
			740,
			420,
			.12
		],
		slip: [
			180,
			60,
			.2
		],
		wave: [
			480,
			760,
			.18
		],
		go: [
			420,
			640,
			.1
		],
		pick: [
			560,
			820,
			.14
		],
		streak: [
			640,
			880,
			.12
		],
		speed: [
			480,
			720,
			.08
		],
		spend: [
			500,
			680,
			.12
		],
		ink: [
			420,
			640,
			.1
		]
	}[kind];
	o.frequency.setValueAtTime(from, now);
	o.frequency.exponentialRampToValueAtTime(Math.max(40, to), now + dur * .85);
	g.gain.setValueAtTime(.04, now);
	g.gain.exponentialRampToValueAtTime(1e-4, now + dur);
	o.start(now);
	o.stop(now + dur + .02);
}
/** Silent when Haptics is off. Patterns are a single pulse or light-medium-heavy steps. */
function feel(pattern, haptics, name) {
	if (!haptics) {
		note("haptic", `off:${name}`);
		return;
	}
	note("haptic", `on:${name}`);
	try {
		navigator.vibrate?.(pattern);
	} catch {}
	const label = document.getElementById("sq-haptic-label");
	if (label) label.click();
}
function BossRaid({ plan, scope, hero, main, backup, server, onServer, quitSignal, haptics, reduce, bonusHealth = 0, bonusSeconds = 0, forge = 0, booster = 0, onFinish, onShowCard }) {
	const unitIndex = Math.max(0, plan.units.findIndex((u) => u.unit_id === scope.unitId));
	const unit = plan.units[unitIndex];
	const bossMax = bossMaxHp(unitIndex + 1);
	const playerMax = raidPlayerMax(hero) + bonusHealth;
	const vitals = (0, import_react.useRef)({
		bossHp: bossMax,
		bossMax,
		health: playerMax,
		comboStreak: 0,
		bestCombo: 0,
		damage: 0,
		parries: 0,
		answered: 0,
		correct: 0
	});
	const rng = (0, import_react.useRef)(mulberry32((Date.now() ^ 20958) >>> 0));
	const finished = (0, import_react.useRef)(false);
	const started = (0, import_react.useRef)(performance.now());
	const fuseLeft = (0, import_react.useRef)(8);
	const fuseBudget = (0, import_react.useRef)(8);
	const qStarted = (0, import_react.useRef)(performance.now());
	const attempts = (0, import_react.useRef)([]);
	const missed = (0, import_react.useRef)([]);
	const fastest = (0, import_react.useRef)(0);
	const packs = bossChecks(plan, scope.unitId);
	const [phase, setPhase] = (0, import_react.useState)(1);
	const [cinematic, setCinematic] = (0, import_react.useState)("");
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [view, setView] = (0, import_react.useState)(0);
	const [q, setQ] = (0, import_react.useState)(null);
	const current = (0, import_react.useRef)(null);
	function pull(nextPhase) {
		const pool = poolForPhase(packs.linked, packs.own, nextPhase);
		const check = pool[Math.floor(rng.current() * Math.max(1, pool.length))] ?? pool[0];
		if (!check || !unit) return null;
		const version = serveCheck(check, server, rng.current, { includeExplain: false });
		onServer(server);
		const level = unit.levels.find((l) => l.checks.some((c) => c.check_id === check.check_id));
		const fuse = fuseSeconds(nextPhase) + bonusSeconds + 3 * perkPower("more_time", main, backup);
		fuseBudget.current = fuse;
		fuseLeft.current = fuse;
		qStarted.current = performance.now();
		return {
			check,
			version,
			levelId: level?.level_id ?? "",
			cardId: check.card_ids[0] ?? ""
		};
	}
	function finish(result) {
		if (finished.current) return;
		finished.current = true;
		const s = vitals.current;
		const seconds = Math.round((performance.now() - started.current) / 1e3);
		onFinish({
			result,
			score: Math.round(s.damage),
			accuracy: s.answered ? s.correct / s.answered : 0,
			best_combo: s.bestCombo,
			damage: Math.round(s.damage),
			fastest_ms: fastest.current,
			duration_s: seconds,
			waves: raidPhase(s.bossHp, s.bossMax),
			timeline: [],
			missed: missed.current,
			lives: s.health,
			towers: 0,
			overdrives: s.parries,
			leaks: 0,
			score_per_wave: [],
			answered: s.answered,
			correct: s.correct,
			waves_cleared: result === "win" ? 3 : raidPhase(s.bossHp, s.bossMax) - 1,
			xp: result === "win" ? 40 : 12,
			coins: result === "win" ? 20 : 4,
			attempts: attempts.current,
			parries: s.parries
		});
	}
	(0, import_react.useEffect)(() => {
		if (quitSignal > 0) finish("quit");
	}, [quitSignal]);
	(0, import_react.useEffect)(() => {
		const onVis = () => {
			if (document.hidden) setPaused(true);
		};
		document.addEventListener("visibilitychange", onVis);
		const first = pull(1);
		current.current = first;
		if (first) setQ({
			checkId: first.check.check_id,
			levelId: first.levelId,
			cardId: first.cardId,
			versionId: first.version.version_id
		});
		return () => document.removeEventListener("visibilitychange", onVis);
	}, []);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		let last = performance.now();
		const loop = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			if (!paused && !finished.current && !cinematic) {
				fuseLeft.current -= dt;
				if (fuseLeft.current <= 0) resolve(null, true);
			}
			setView((n) => (n + 1) % 1e5);
			if (!paused) raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [
		paused,
		cinematic,
		q?.versionId
	]);
	function resolve(response, timeout) {
		const cur = current.current;
		if (!cur || finished.current || cinematic) return;
		const elapsed = performance.now() - qStarted.current;
		const correct = !timeout && response ? grade(cur.version, response).correct : false;
		const kind = classifyFuse(elapsed, fuseBudget.current * 1e3, correct);
		const hit = kind === "parry" ? parryDamage({
			consecutive: vitals.current.comboStreak + 1,
			hero,
			main,
			backup,
			forge,
			booster
		}) : void 0;
		vitals.current = applyRaidHit(vitals.current, kind, hit);
		if (correct && fastest.current === 0) fastest.current = elapsed;
		else if (correct) fastest.current = Math.min(fastest.current, elapsed);
		attempts.current.push({
			unit_id: unit?.unit_id ?? "",
			level_id: cur.levelId,
			check_id: cur.check.check_id,
			version_id: cur.version.version_id,
			qtype: cur.version.type,
			correct,
			ms: Math.round(elapsed),
			hint_used: false
		});
		if (!correct) missed.current.push({
			check_id: cur.check.check_id,
			version_id: cur.version.version_id,
			why: cur.version.why,
			card_id: cur.cardId,
			level_id: cur.levelId
		});
		blip(correct ? "ok" : "bad");
		buzz(correct ? 12 : 20, haptics);
		const outcome = raidOutcome(vitals.current);
		if (outcome !== "playing") {
			finish(outcome);
			return;
		}
		const nextPhase = raidPhase(vitals.current.bossHp, vitals.current.bossMax);
		const changed = nextPhase !== phase;
		const next = pull(nextPhase);
		current.current = next;
		if (next) setQ({
			checkId: next.check.check_id,
			levelId: next.levelId,
			cardId: next.cardId,
			versionId: next.version.version_id
		});
		if (changed) {
			setPhase(nextPhase);
			setCinematic(nextPhase === 3 ? "Phase 3" : "Phase 2");
			window.setTimeout(() => setCinematic(""), reduce ? 200 : 700);
		}
	}
	const s = vitals.current;
	const accent = accentOf(plan);
	const cur = current.current;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sq-play ${cinematic && !reduce ? "sq-shake" : ""}`,
		"data-tick": view,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sq-hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-boss-stage",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name: "crown" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: unit?.boss.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: unit?.boss.intro_line })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-health",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
							width: `${s.bossHp / s.bossMax * 100}%`,
							background: accent
						} })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-hud-row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [Math.round(s.bossHp), " boss"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: ["Phase ", phase]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [Math.round(s.health), " hp"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-health sq-fuse",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.max(0, fuseLeft.current / fuseBudget.current * 100)}%` } })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-qwrap",
				children: [
					cur ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
						version: cur.version,
						accent,
						onAnswer: (response) => resolve(response, false)
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The boss has nothing left to ask." }),
					fiftyUses(main, backup) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sq-kicker",
						children: "Perks are live."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: () => cur && onShowCard(cur.cardId, cur.levelId),
						children: "Show card"
					})
				]
			}),
			cinematic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: cinematic }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: phase === 3 ? unit?.boss.name + " drops the easy questions." : "The fight gets harder." })]
				})
			}) : null,
			paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Paused" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: () => setPaused(false),
						children: "Resume"
					})]
				})
			}) : null
		]
	});
}
var PAYOUT = {
	1: {
		win: 10,
		loss: 5
	},
	2: {
		win: 20,
		loss: 15
	},
	3: {
		win: 30,
		loss: 30
	}
};
/** Practice chips under 30 coins: the slip does not change the coin balance. Otherwise coins never drop below 0. */
function settleSlip(legs, coins) {
	const practice = coins < 30;
	let winnings = 0;
	let losses = 0;
	for (const leg of legs) {
		const row = PAYOUT[leg.confidence];
		if (leg.correct) winnings += row.win;
		else losses += row.loss;
	}
	const parlay = legs.length >= 5 && legs.every((l) => l.correct);
	if (parlay) winnings = Math.round(winnings * 1.5);
	const profit = practice ? 0 : winnings - losses;
	const next = practice ? coins : Math.max(0, coins + profit);
	return {
		practice,
		parlay,
		winnings,
		losses,
		profit: practice ? 0 : next - coins,
		coins: next,
		score: Math.max(0, practice ? 0 : next - coins)
	};
}
function rate(legs, confidence) {
	const rows = legs.filter((l) => l.confidence === confidence);
	if (!rows.length) return {
		rate: 0,
		n: 0
	};
	return {
		rate: rows.filter((l) => l.correct).length / rows.length,
		n: rows.length
	};
}
/** Highest hit rate wins. Ties prefer Lock, then Solid, then Lean. */
function calibration(legs) {
	const lean = rate(legs, 1);
	const solid = rate(legs, 2);
	const lock = rate(legs, 3);
	const live = [
		{
			name: "Locks",
			rate: lock.rate,
			n: lock.n,
			trust: "Trust them."
		},
		{
			name: "Solids",
			rate: solid.rate,
			n: solid.n,
			trust: "Stay with them."
		},
		{
			name: "Leans",
			rate: lean.rate,
			n: lean.n,
			trust: "The big calls are shakier."
		}
	].filter((b) => b.n > 0);
	live.sort((a, b) => b.rate - a.rate);
	const best = live[0];
	const line = best ? `Your ${best.name} hit ${Math.round(best.rate * 100)}%. ${best.trust}` : "No settled picks yet.";
	return {
		lean: lean.rate,
		solid: solid.rate,
		lock: lock.rate,
		counts: {
			lean: lean.n,
			solid: solid.n,
			lock: lock.n
		},
		line
	};
}
function Pickem({ plan, scope, coins, quitSignal = 0, server, onServer, onFinish }) {
	const rng = (0, import_react.useRef)(mulberry32((Date.now() ^ 29123) >>> 0));
	const slip = (0, import_react.useMemo)(() => drawSlip(plan, scope, server, rng.current, onServer), [
		plan,
		scope,
		server,
		onServer
	]);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [confidence, setConfidence] = (0, import_react.useState)(0);
	const [legs, setLegs] = (0, import_react.useState)([]);
	const [reveal, setReveal] = (0, import_react.useState)(0);
	const [done, setDone] = (0, import_react.useState)(false);
	const accent = accentOf(plan);
	const practice = coins < 30;
	const current = slip[index];
	const finished = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!quitSignal || finished.current) return;
		finished.current = true;
		onFinish({
			result: "quit",
			score: 0,
			accuracy: legs.length ? legs.filter((leg) => leg.correct).length / legs.length : 0,
			best_combo: 0,
			damage: 0,
			fastest_ms: 0,
			duration_s: 0,
			waves: legs.length,
			timeline: [],
			missed: [],
			lives: 0,
			towers: 0,
			overdrives: 0,
			leaks: 0,
			score_per_wave: [],
			answered: legs.length,
			correct: legs.filter((leg) => leg.correct).length,
			waves_cleared: 0,
			xp: 0,
			coins: 0,
			attempts: legs.map((leg, i) => ({
				unit_id: slip[i]?.unitId ?? "",
				level_id: slip[i]?.levelId ?? "",
				check_id: slip[i]?.checkId ?? "",
				version_id: slip[i]?.version.version_id ?? "",
				qtype: "tf",
				correct: leg.correct,
				ms: 0,
				hint_used: false,
				confidence: leg.confidence
			}))
		});
	}, [
		quitSignal,
		legs,
		onFinish,
		slip
	]);
	function lock(answer) {
		if (!current || !confidence) return;
		const correct = grade(current.version, {
			type: "tf",
			value: answer
		}).correct;
		const next = [...legs, {
			correct,
			confidence,
			why: current.version.why,
			statement: current.version.statement ?? ""
		}];
		setLegs(next);
		blip(correct ? "ok" : "bad");
		setConfidence(0);
		if (next.length >= slip.length) {
			setDone(true);
			setReveal(1);
		} else setIndex(next.length);
	}
	if (done) {
		const settled = settleSlip(legs, coins);
		const shown = legs.slice(0, reveal);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-play",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sq-hud",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sq-kicker",
					children: settled.parlay ? "Parlay" : "Slip settled"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sq-num",
					children: practice ? "Practice chips" : `${settled.profit >= 0 ? "+" : ""}${settled.profit} coins`
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-qwrap",
				children: [shown.map((leg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: `sq-why ${leg.correct ? "ok" : "bad"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: leg.statement }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: leg.correct ? "Hit" : leg.why })]
				}, leg.statement + i)), reveal < legs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press",
					onClick: () => setReveal((n) => n + 1),
					children: "Flip next"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: calibration(legs).line }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press",
					onClick: () => {
						const settled = settleSlip(legs, coins);
						const cal = calibration(legs);
						onFinish({
							result: "done",
							score: settled.score,
							accuracy: legs.length ? legs.filter((l) => l.correct).length / legs.length : 0,
							best_combo: legs.filter((l) => l.correct).length,
							damage: 0,
							fastest_ms: 0,
							duration_s: 0,
							waves: legs.length,
							timeline: [],
							missed: legs.flatMap((l, i) => l.correct ? [] : [{
								check_id: slip[i]?.checkId ?? "",
								version_id: slip[i]?.version.version_id ?? "",
								why: l.why,
								card_id: "",
								level_id: slip[i]?.levelId ?? ""
							}]),
							lives: 0,
							towers: 0,
							overdrives: 0,
							leaks: 0,
							score_per_wave: [],
							answered: legs.length,
							correct: legs.filter((l) => l.correct).length,
							waves_cleared: legs.length,
							xp: 8,
							coins: settled.profit,
							attempts: legs.map((l, i) => ({
								unit_id: slip[i]?.unitId ?? "",
								level_id: slip[i]?.levelId ?? "",
								check_id: slip[i]?.checkId ?? "",
								version_id: slip[i]?.version.version_id ?? "",
								qtype: "tf",
								correct: l.correct,
								ms: 0,
								hint_used: false,
								confidence: l.confidence
							})),
							hit_rate: legs.length ? legs.filter((l) => l.correct).length / legs.length : 0,
							note: cal.line,
							picks: legs.map((l) => ({
								confidence: l.confidence,
								correct: l.correct
							}))
						});
					},
					children: "Done"
				})] })]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-play",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "sq-hud",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-kicker",
				children: [
					"Pick ",
					index + 1,
					" / ",
					slip.length
				]
			}), practice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-chip",
				children: "Practice chips"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-num",
				children: [coins, " coins"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-qwrap",
			children: [
				current ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No true or false props in this scope." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sq-qtools sq-pick-row",
					children: [
						1,
						2,
						3
					].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `sq-mini sq-press ${confidence === n ? "is-picked" : ""}`,
						onClick: () => setConfidence(n),
						children: n === 1 ? "Lean" : n === 2 ? "Solid" : "Lock"
					}, n))
				}),
				current && confidence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
					version: current.version,
					accent,
					onAnswer: (response) => response.type === "tf" && lock(response.value)
				}) : current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
					version: current.version,
					accent,
					disabled: true,
					onAnswer: () => {}
				}) : null
			]
		})]
	});
}
function drawSlip(plan, scope, server, rng, onServer) {
	const items = poolFor(plan, scope).filter((item) => item.check.versions.some((v) => v.type === "tf"));
	const slip = [];
	let guard = 0;
	while (slip.length < 5 && items.length && guard < 40) {
		const item = items[Math.floor(rng() * items.length)];
		const version = serveCheck(item.check, server, rng, { includeExplain: false });
		guard += 1;
		if (version.type !== "tf") continue;
		slip.push({
			version,
			checkId: item.check.check_id,
			levelId: item.level?.level_id ?? "",
			unitId: item.unit.unit_id
		});
	}
	onServer(server);
	return slip;
}
function IdleBase({ plans, tierSum, base, coins, boosted, reduce, server, onServer, onChange }) {
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	const [hidden, setHidden] = (0, import_react.useState)(false);
	const [challenge, setChallenge] = (0, import_react.useState)(null);
	const rng = (0, import_react.useRef)(mulberry32((Date.now() ^ 2748) >>> 0));
	const current = (0, import_react.useRef)(null);
	const perHour = incomePerHour(tierSum, base.library, boosted);
	const purse = accrue({
		now,
		lastCollect: base.lastCollect || now,
		perHour,
		capHours: vaultCapHours(base.vault)
	});
	const accent = plans[0] ? accentOf(plans[0]) : "var(--sq-yellow)";
	(0, import_react.useEffect)(() => {
		const onVis = () => setHidden(document.hidden);
		document.addEventListener("visibilitychange", onVis);
		const tick = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => {
			document.removeEventListener("visibilitychange", onVis);
			window.clearInterval(tick);
		};
	}, []);
	function pull() {
		const pools = plans.flatMap((plan) => poolFor(plan, {
			kind: "world",
			unitId: "",
			levelId: ""
		}));
		if (!pools.length) return null;
		const item = pools[Math.floor(rng.current() * pools.length)];
		const version = serveCheck(item.check, server, rng.current, { includeExplain: false });
		onServer(server);
		return { version };
	}
	function collect() {
		const fresh = accrue({
			now: Date.now(),
			lastCollect: base.lastCollect || Date.now(),
			perHour,
			capHours: vaultCapHours(base.vault)
		});
		onChange({
			...base,
			lastCollect: fresh.rewound ? fresh.baseline : Date.now()
		}, fresh.coins);
	}
	function startUpgrade(id) {
		if (coins < upgradeCost(base[id])) return;
		current.current = pull();
		setChallenge({
			id,
			step: 0,
			hits: 0,
			versionId: current.current?.version.version_id ?? ""
		});
	}
	function answer(response) {
		if (!challenge || !current.current) return;
		const correct = grade(current.current.version, response).correct;
		const hits = challenge.hits + (correct ? 1 : 0);
		const step = challenge.step + 1;
		if (step >= 3) {
			const passed = hits >= 2;
			const level = base[challenge.id];
			const result = tryUpgrade(coins, level, passed);
			if (result.spent) onChange({
				...base,
				[challenge.id]: result.level
			}, result.coins - coins);
			setChallenge(null);
			return;
		}
		current.current = pull();
		setChallenge({
			...challenge,
			step,
			hits,
			versionId: current.current?.version.version_id ?? ""
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Command Post" }),
			boosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-chip on",
				children: "2x income for the next review hour"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `sq-base ${reduce || hidden ? "still" : ""}`,
				children: BUILDINGS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `sq-bldg lv-${Math.min(3, base[b.id])}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name: b.id === "library" ? "book" : b.id === "forge" ? "flame" : b.id === "lab" ? "flask" : b.id === "vault" ? "coin" : "shield" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: b.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sq-num",
							children: ["Lv ", base[b.id]]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "sq-worker" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "sq-worker late" })
					]
				}, b.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-num",
				children: [
					Math.floor(perHour),
					" coins / hour · ",
					purse.coins,
					" ready"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				disabled: purse.coins <= 0,
				onClick: collect,
				children: "Collect"
			}),
			BUILDINGS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "sq-upgrade sq-press",
				onClick: () => startUpgrade(b.id),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: b.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Lv ", base[b.id]] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b.blurb }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [upgradeCost(base[b.id]), " coins"] })
				]
			}, b.id)),
			challenge && current.current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-sheet",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "sq-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
							"Upgrade challenge ",
							challenge.step + 1,
							" / 3"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Get 2 of 3. A miss leaves your coins where they are." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
							version: current.current.version,
							accent,
							onAnswer: answer
						})
					]
				})
			}) : null
		]
	});
}
var BUILD_ID = "sq-20261225-a11y";
/** Raw plan JSON, filled by the app loader and by tests. Games never read these files. */
var PACK_SOURCES = [];
var CONTENT_SEEN = "sq.v1.content.seen";
function loadBundledPlans(extra = []) {
	const plans = [];
	const seen = /* @__PURE__ */ new Set();
	for (const raw of [...PACK_SOURCES, ...extra]) {
		const checked = validatePlan(raw);
		if (!checked.ok || !checked.plan) continue;
		if (seen.has(checked.plan.plan_id)) continue;
		seen.add(checked.plan.plan_id);
		plans.push(checked.plan);
	}
	return plans;
}
function rowsOf(plans) {
	const rows = [];
	for (const plan of plans) for (const unit of plan.units) for (const level of unit.levels) for (const check of level.checks) rows.push({
		plan,
		unitId: unit.unit_id,
		levelId: level.level_id,
		check
	});
	return rows;
}
function viewOf(row, version) {
	const tags = [row.check.concept];
	if (version.type === "mc" && Array.isArray(version.choices) && typeof version.answer === "number") return {
		id: version.version_id,
		packId: row.plan.plan_id,
		checkId: row.check.check_id,
		levelId: row.levelId,
		unitId: row.unitId,
		prompt: version.prompt || "",
		choices: version.choices.slice(0, 4),
		answer: version.answer,
		why: version.why,
		difficulty: row.check.difficulty,
		tags,
		version
	};
	if (version.type === "tf" && typeof version.answer === "boolean") return {
		id: version.version_id,
		packId: row.plan.plan_id,
		checkId: row.check.check_id,
		levelId: row.levelId,
		unitId: row.unitId,
		prompt: version.statement || version.prompt || "",
		choices: ["True", "False"],
		answer: version.answer ? 0 : 1,
		why: version.why,
		difficulty: row.check.difficulty,
		tags,
		version
	};
	if (!version.version_id) return null;
	return {
		id: version.version_id,
		packId: row.plan.plan_id,
		checkId: row.check.check_id,
		levelId: row.levelId,
		unitId: row.unitId,
		prompt: version.prompt || version.statement || "",
		choices: version.choices?.slice(0, 4) ?? [],
		answer: typeof version.answer === "number" ? version.answer : 0,
		why: version.why,
		difficulty: row.check.difficulty,
		tags,
		version
	};
}
/** The only question door. Uses the live picker (history, bags, miss lock, last type). */
function createQuestionService(plans, rng = mulberry32(1), server = createServer()) {
	const runSeen = /* @__PURE__ */ new Set();
	const pool = rowsOf(plans);
	function next(prefer = "any") {
		const order = shuffle(pool, rng);
		for (const row of order) {
			const versions = row.check.versions.filter((version) => {
				if (runSeen.has(version.version_id)) return false;
				if (prefer === "mc") return version.type === "mc";
				return version.type === "mc" || version.type === "tf" || version.type === "fill" || version.type === "order" || version.type === "match";
			});
			if (!versions.length) continue;
			const served = serveCheck({
				...row.check,
				versions
			}, server, rng, { includeExplain: false });
			if (runSeen.has(served.version_id)) continue;
			runSeen.add(served.version_id);
			const card = viewOf(row, served);
			if (card) return card;
		}
		return null;
	}
	return {
		server,
		seen: () => [...runSeen],
		noteMiss(checkId) {
			noteMiss(server, checkId);
		},
		next
	};
}
function seenKey(packId, checkId, versionId) {
	return `${packId}|${checkId}|${versionId}`;
}
function readSeenKeys() {
	try {
		const parsed = JSON.parse(localStorage.getItem("sq.v1.content.seen") || "[]");
		return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
	} catch {
		return [];
	}
}
function rememberCard(card) {
	const key = seenKey(card.packId, card.checkId, card.id);
	const cur = readSeenKeys();
	if (!cur.includes(key)) {
		cur.push(key);
		localStorage.setItem(CONTENT_SEEN, JSON.stringify(cur));
	}
	return key;
}
var FAST = /* @__PURE__ */ new Set([
	"tf",
	"mc",
	"fill"
]);
/** Prefer tf, mc and a short fill bank. Slow types only when nothing faster exists, or at a calm beat. */
function routeTypes(types, calm) {
	const fast = types.filter((type) => FAST.has(type));
	if (!calm && fast.length) return {
		types: fast,
		slow: false,
		budgetScale: 1
	};
	if (fast.length && !types.some((type) => type === "order" || type === "match")) return {
		types: fast,
		slow: false,
		budgetScale: 1
	};
	if (calm) return {
		types,
		slow: types.some((type) => type === "order" || type === "match"),
		budgetScale: types.some((type) => !FAST.has(type)) ? 1.6 : 1
	};
	if (fast.length) return {
		types: fast,
		slow: false,
		budgetScale: 1
	};
	return {
		types,
		slow: true,
		budgetScale: 1.6
	};
}
/** Drop Zone: one question, then a 4.5s beat. Hold the Line: one burst per wave, then a 6s (last wave 7s) beat.
*  Path defend: an 8s wave, then one question. The burst beatMs is the 1.8s why-line and counts as question time.
*/
function paceScript(mode) {
	const steps = [];
	if (mode === "path_defend") {
		for (let i = 1; i <= 3; i++) {
			steps.push({
				kind: "beat",
				questions: 0,
				beatMs: 8e3,
				target: "wave"
			});
			steps.push({
				kind: "burst",
				questions: 1,
				beatMs: 1800,
				target: "why"
			});
		}
		return steps;
	}
	if (mode === "drop_zone") {
		for (let i = 1; i <= 6; i++) {
			steps.push({
				kind: "burst",
				questions: 1,
				beatMs: 0,
				target: ""
			});
			steps.push({
				kind: "beat",
				questions: 0,
				beatMs: 4500,
				target: i % 3 === 0 ? "dash" : i % 3 === 1 ? "crate" : "target"
			});
			if (i >= 2 && i <= 5) steps.push({
				kind: "card",
				questions: 0,
				beatMs: 400,
				target: "extract"
			});
		}
		return steps;
	}
	for (let i = 1; i <= 8; i++) {
		const last = i === 8;
		steps.push({
			kind: "burst",
			questions: last ? 2 : 1,
			beatMs: 0,
			target: ""
		});
		steps.push({
			kind: "beat",
			questions: 0,
			beatMs: last ? 7e3 : 6e3,
			target: i % 3 === 0 ? "enemy" : i % 3 === 1 ? "pad" : "tower"
		});
	}
	return steps;
}
/** 80% player, fixed answer time. Cards and beats are the scripted game time. Wrong taps add no extra pause. */
function botPace(mode, answerMs = 3e3) {
	const steps = paceScript(mode);
	let qMs = 0;
	let gameMs = 0;
	let bursts = 0;
	let beats = 0;
	for (const step of steps) if (step.kind === "burst") {
		bursts += 1;
		qMs += step.questions * answerMs + step.beatMs;
	} else {
		beats += 1;
		gameMs += Math.min(1e4, step.beatMs);
	}
	return {
		qMs,
		gameMs,
		bursts,
		beats
	};
}
/** One line per game. The shell reads this list and does not keep its own. */
var GAMES = [
	{
		id: "path_defend",
		title: "Path",
		tile: "Hold the path",
		unlock: () => true,
		teach: "Place one tower. Answer to power it. Keep three hearts.",
		start(ctx) {
			const card = ctx.questions.next("mc") ?? ctx.questions.next("any");
			return {
				gameId: "path_defend",
				kind: "path",
				card: card ? {
					id: card.id,
					packId: card.packId
				} : null,
				pace: botPace("path_defend", 3e3),
				seen: ctx.questions.seen()
			};
		}
	},
	{
		id: "drop_zone",
		title: "Drop Zone",
		tile: "Short rounds",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. Answer, then move. The path is still home.",
		start: (ctx) => ({
			gameId: "drop_zone",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("drop_zone", 3e3),
			seen: []
		})
	},
	{
		id: "hold_the_line",
		title: "Hold the Line",
		tile: "Tower line",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. Build, then answer. Not the first path.",
		start: (ctx) => ({
			gameId: "hold_the_line",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("hold_the_line", 3e3),
			seen: []
		})
	},
	{
		id: "boss_raid",
		title: "Boss Raid",
		tile: "One boss",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. One boss, no second chance. Finish the path first.",
		start: (ctx) => ({
			gameId: "boss_raid",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("drop_zone", 3e3),
			seen: []
		})
	},
	{
		id: "pickem",
		title: "Pick'em",
		tile: "Call it",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. Call the answer before you lock it in.",
		start: (ctx) => ({
			gameId: "pickem",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("drop_zone", 3e3),
			seen: []
		})
	},
	{
		id: "quick_check",
		title: "Quick Check",
		tile: "Three cards",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. Three short checks, then you are done.",
		start: (ctx) => ({
			gameId: "quick_check",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("drop_zone", 3e3),
			seen: []
		})
	},
	{
		id: "idle_base",
		title: "Idle Base",
		tile: "Rest camp",
		unlock: ({ coreClears }) => coreClears >= 5,
		teach: "Extra game. A camp that studies while you rest.",
		start: (ctx) => ({
			gameId: "idle_base",
			kind: "legacy",
			card: null,
			pace: ctx.pace.bot("drop_zone", 3e3),
			seen: []
		})
	}
];
function gameById(id) {
	return GAMES.find((game) => game.id === id);
}
/** Play Next is always path defend. Legacy games show under More games only after 5 clears. */
function arcadeListing(coreClears) {
	const play = GAMES.find((game) => game.id === "path_defend") ?? GAMES[0];
	return {
		play,
		more: GAMES.filter((game) => game.id !== play.id && game.unlock({ coreClears }))
	};
}
var CORE_KEY = "sq.v1.ui.coreClears";
var TAUGHT_KEY = "sq.v1.ui.taught";
function readCoreClears() {
	try {
		const n = Number(localStorage.getItem("sq.v1.ui.coreClears") || "0");
		if (!Number.isFinite(n) || n < 0) return 0;
		return Math.floor(n);
	} catch {
		return 0;
	}
}
function writeCoreClears(n) {
	localStorage.setItem(CORE_KEY, String(Math.max(0, Math.floor(n))));
}
function readTaught() {
	try {
		const parsed = JSON.parse(localStorage.getItem("sq.v1.ui.taught") || "[]");
		return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
	} catch {
		return [];
	}
}
function markTaught(id) {
	const next = readTaught();
	if (!next.includes(id)) next.push(id);
	localStorage.setItem(TAUGHT_KEY, JSON.stringify(next));
	return next;
}
function pathBeatSeconds() {
	return (paceScript("path_defend").find((step) => step.kind === "beat")?.beatMs ?? 8e3) / 1e3;
}
/** S-Rank only when the run is perfect. A leak cannot earn it. */
function pathMedal(result, hearts, asked, correct) {
	if (result === "quit" || result === "loss" || asked <= 0) return 0;
	const accuracy = asked > 0 ? correct / asked : 0;
	if (hearts >= 3 && accuracy >= .999 && asked > 0) return 4;
	if (hearts >= 3 && accuracy >= .8) return 3;
	if (hearts >= 2) return 2;
	if (result === "win" || result === "done") return 1;
	return 0;
}
/** Juice bible. Reduce motion keeps 30% of the particles and shortens punches. */
var pathJuice = {
	placeMs: 280,
	hitMs: 140,
	hitParticles: 7,
	hitLifeMs: 380,
	correctMs: 200,
	sparks: 12,
	sparkLifeMs: 450,
	wrongMs: 160,
	wrongPx: 4,
	heartMs: 220,
	shakeMs: 120,
	shakePx: 3,
	shakeCap: 4,
	cardMs: 320,
	medalMs: 500,
	confetti: 14,
	coinParticles: 4,
	confettiLifeMs: 900,
	floatMs: 600,
	reducePunchMs: 80,
	particleCap: 20,
	slotMs: 900,
	beamMs: 200,
	beamReduceMs: 80,
	waveMs: 450,
	waveParticles: 10,
	leakSlipMs: 360,
	leakReduceMs: 160,
	crackMs: 240,
	spendMs: 220,
	inkGrowMs: 280
};
function juiceCount(count, reduce) {
	if (!reduce) return count;
	return Math.max(0, Math.round(count * .3));
}
function capBits(alive, want, cap = pathJuice.particleCap) {
	return Math.max(0, Math.min(want, cap - alive));
}
function shakePx(px) {
	return Math.max(0, Math.min(pathJuice.shakeCap, px));
}
var WALK_KEY = "sq.v1.ui.walkMul";
function parseWalkMul(raw) {
	if (raw === "1.5") return 1.5;
	if (raw === "2.3") return 2.3;
	return 1;
}
function readWalkMul() {
	try {
		return parseWalkMul(localStorage.getItem(WALK_KEY));
	} catch {
		return 1;
	}
}
function writeWalkMul(mul) {
	const next = mul === 1.5 || mul === 2.3 ? mul : 1;
	localStorage.setItem(WALK_KEY, String(next));
	return next;
}
function cycleWalkMul(mul) {
	if (mul === 1) return 1.5;
	if (mul === 1.5) return 2.3;
	return 1;
}
/** Walk length in ms. Tutorial stays 2400 at every speed. 1x is the 8000ms pace beat. */
function walkMs(mul, tutorial = false) {
	if (tutorial) return 2400;
	const m = mul === 1.5 ? 1.5 : mul === 2.3 ? 2.3 : 1;
	return Math.round(pathBeatSeconds() * 1e3 / m);
}
function speedLabel(mul) {
	if (mul === 1.5) return "1.5x";
	if (mul === 2.3) return "2.3x";
	return "1x";
}
var inkCost = {
	ink: 5,
	stamp: 4,
	heart: 8,
	streak: 8,
	double: 7,
	double2: 9
};
/** A correct answer pays ink. A first try pays slightly more. A miss or leak pays 0. */
function inkFromAnswer(correct, firstTry) {
	if (!correct) return 0;
	return firstTry ? 5 : 4;
}
function upgradeOffers(hearts, step = 0) {
	const ink = {
		id: "ink",
		title: "Next ink step",
		detail: "Thicken the tower ink.",
		cost: inkCost.ink
	};
	const stamp = {
		id: "stamp",
		title: "Support stamp",
		detail: "One wave. Correct answers pop the doodle.",
		cost: inkCost.stamp
	};
	const streak = {
		id: "streak",
		title: "Streak starts at x2",
		detail: "Your chain starts at x2.",
		cost: inkCost.streak
	};
	const double = {
		id: "double",
		title: "Next first-try pays double",
		detail: "The next correct answer scores double.",
		cost: inkCost.double
	};
	const heart = {
		id: "heart",
		title: "Extra heart",
		detail: "Gain one heart. Three is the cap.",
		cost: inkCost.heart
	};
	const cards = [];
	if (step < 2) cards.push(ink);
	if (hearts < 3) cards.push(heart);
	else cards.push(streak);
	if (cards.length < 3) cards.push(stamp);
	if (cards.length < 3) cards.push(double);
	return cards.slice(0, 3);
}
function grantUpgrade(id, hearts, floor, doubleLeft, ink, step = 0, support = 0) {
	const priced = typeof ink === "number";
	const purse = priced ? ink : 0;
	const cost = priced ? inkCost[id] : 0;
	const held = {
		hearts,
		floor,
		doubleLeft,
		ink: purse,
		step,
		support,
		ok: false
	};
	if (priced && purse < cost) return held;
	const nextInk = Math.max(0, purse - cost);
	if (id === "heart") {
		if (hearts >= 3) return held;
		return {
			hearts: hearts + 1,
			floor,
			doubleLeft,
			ink: nextInk,
			step,
			support,
			ok: true
		};
	}
	if (id === "streak") return {
		hearts,
		floor: 2,
		doubleLeft,
		ink: nextInk,
		step,
		support,
		ok: true
	};
	if (id === "double2") return {
		hearts,
		floor,
		doubleLeft: doubleLeft + 2,
		ink: nextInk,
		step,
		support,
		ok: true
	};
	if (id === "double") return {
		hearts,
		floor,
		doubleLeft: doubleLeft + 1,
		ink: nextInk,
		step,
		support,
		ok: true
	};
	if (id === "ink") {
		if (step >= 2) return held;
		return {
			hearts,
			floor,
			doubleLeft,
			ink: nextInk,
			step: step + 1,
			support,
			ok: true
		};
	}
	if (id === "stamp") return {
		hearts,
		floor,
		doubleLeft,
		ink: nextInk,
		step,
		support: 1,
		ok: true
	};
	return held;
}
function nextChain(chain, floor, correct) {
	if (!correct) return 0;
	return Math.max(floor, chain + 1);
}
function popScore(chain, doubleLeft) {
	let gain = 100 * Math.max(1, chain);
	if (doubleLeft > 0) return {
		gain: gain * 2,
		doubleLeft: doubleLeft - 1
	};
	return {
		gain,
		doubleLeft
	};
}
function streakFloat(chain) {
	if (chain >= 3) return `CASCADE x${chain}`;
	if (chain >= 2) return `x${chain}`;
	return "";
}
function scoreLabel(score) {
	return `Score ${score}`;
}
/** Hearts stay put on the tutorial's first teach miss. Later misses spend one. */
function heartsAfterMiss(hearts, tutorial, asked) {
	if (tutorial && asked <= 1) return hearts;
	return Math.max(0, hearts - 1);
}
function runContinues(tutorial, wave, hearts) {
	return hearts > 0 && !tutorial && wave < 3;
}
var PATH_RUN_KEY = "sq.v1.ui.pathRun";
var PATH_BEST_KEY = "sq.v1.ui.pathBest";
var LIVE_PHASES = /* @__PURE__ */ new Set([
	"place",
	"pop",
	"walk",
	"ask",
	"slip",
	"hit",
	"why",
	"stamp",
	"upgrade",
	"gap"
]);
function asFinite(value, fallback) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : fallback;
}
function asCount(value, fallback = 0) {
	return Math.max(0, Math.floor(asFinite(value, fallback)));
}
/** Mid-question and juice phases resume on the walk so a phone session does not lose the wave. */
function resumePhase(phase, tutorial, tower) {
	if (phase === "upgrade" || phase === "gap" || phase === "pop" || phase === "place") return phase;
	if (phase === "walk") return "walk";
	if (!tower) return tutorial ? "place" : "walk";
	return "walk";
}
function resumeWalkLeft(phase, walkLeft) {
	if (phase === "ask" || phase === "why" || phase === "slip" || phase === "hit" || phase === "stamp") return 1.2;
	return Math.max(.2, asFinite(walkLeft, 1.2));
}
function parsePathRun(raw) {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw);
		if (!parsed || parsed.version !== 1) return null;
		const mission = asCount(parsed.mission, -1);
		if (mission < 0) return null;
		const tutorial = parsed.tutorial === true || mission <= 0;
		const tower = parsed.tower === true;
		const phaseRaw = typeof parsed.phase === "string" && LIVE_PHASES.has(parsed.phase) ? parsed.phase : "walk";
		const enemies = Array.isArray(parsed.enemies) ? parsed.enemies.map((enemy) => ({
			id: asCount(enemy?.id, 0),
			t: Math.max(0, Math.min(1.2, asFinite(enemy?.t, 0)))
		})).filter((enemy) => enemy.id > 0).slice(0, 6) : [];
		const walkMul = parsed.walkMul === 1.5 || parsed.walkMul === 2.3 ? parsed.walkMul : 1;
		return {
			version: 1,
			mission,
			tutorial,
			phase: resumePhase(phaseRaw, tutorial, tower),
			hearts: Math.min(3, Math.max(0, asCount(parsed.hearts, 3))),
			score: asCount(parsed.score),
			wave: Math.min(3, Math.max(1, asCount(parsed.wave, 1))),
			wavesCleared: Math.min(3, asCount(parsed.wavesCleared)),
			enemies,
			tower,
			walkLeft: resumeWalkLeft(phaseRaw, asFinite(parsed.walkLeft, 1.2)),
			chain: asCount(parsed.chain),
			chainFloor: Math.max(1, asCount(parsed.chainFloor, 1)),
			doubleLeft: asCount(parsed.doubleLeft),
			ink: asCount(parsed.ink),
			inkStep: Math.min(2, asCount(parsed.inkStep)),
			supportLeft: asCount(parsed.supportLeft),
			walkMul,
			asked: asCount(parsed.asked),
			correct: asCount(parsed.correct),
			leaks: asCount(parsed.leaks),
			qMs: asCount(parsed.qMs),
			gameMs: asCount(parsed.gameMs),
			bursts: asCount(parsed.bursts),
			beats: asCount(parsed.beats)
		};
	} catch {
		return null;
	}
}
function readPathRun() {
	try {
		return parsePathRun(localStorage.getItem(PATH_RUN_KEY));
	} catch {
		return null;
	}
}
var bootPathRun;
/** First read wins so a Strict Mode remount does not treat this session's autosave as a resume. */
function readBootPathRun() {
	if (bootPathRun === void 0) bootPathRun = readPathRun();
	return bootPathRun;
}
function forgetBootPathRun() {
	bootPathRun = void 0;
}
function writePathRun(save) {
	try {
		localStorage.setItem(PATH_RUN_KEY, JSON.stringify(save));
	} catch {}
}
function clearPathRun() {
	try {
		localStorage.removeItem(PATH_RUN_KEY);
	} catch {}
}
function readBestScore() {
	try {
		return asCount(localStorage.getItem(PATH_BEST_KEY));
	} catch {
		return 0;
	}
}
function writeBestScore(score) {
	const next = Math.max(readBestScore(), asCount(score));
	try {
		localStorage.setItem(PATH_BEST_KEY, String(next));
	} catch {}
	return next;
}
function towerRangeLabel() {
	return "Full path";
}
function towerDamageLabel(chainFloor) {
	return `1 doodle · ${100 * Math.max(1, Math.floor(chainFloor) || 1)} x streak`;
}
function nextWavePreview(tutorial, wave, phase) {
	if (tutorial) return "Tutorial";
	const current = Math.min(3, Math.max(1, Math.floor(wave) || 1));
	if (phase === "upgrade" || phase === "stamp") {
		if (current >= 3) return "Last wave cleared";
		return `Wave ${current + 1} of 3 · 3 doodles`;
	}
	return `Wave ${current} of 3 · 3 doodles`;
}
function feelFlags(reduce) {
	if (reduce) return {
		shake: false,
		hitStop: false,
		floats: false,
		particles: 60
	};
	return {
		shake: true,
		hitStop: true,
		floats: true,
		particles: 120
	};
}
/** One animation loop. Stops when the page hides or the caller disposes it. */
function startFrameLoop(tick) {
	let raf = 0;
	let last = 0;
	let stopped = false;
	const frame = (now) => {
		if (stopped || document.hidden) return;
		const dt = last ? Math.min(.05, (now - last) / 1e3) : 0;
		last = now;
		tick(dt, now);
		raf = requestAnimationFrame(frame);
	};
	const onVis = () => {
		if (document.hidden) {
			cancelAnimationFrame(raf);
			last = 0;
			return;
		}
		if (!stopped) {
			last = 0;
			raf = requestAnimationFrame(frame);
		}
	};
	document.addEventListener("visibilitychange", onVis);
	raf = requestAnimationFrame(frame);
	return () => {
		stopped = true;
		cancelAnimationFrame(raf);
		document.removeEventListener("visibilitychange", onVis);
	};
}
var SLOT = {
	x: .28,
	y: .48
};
var SPEED = 1 / 16;
function spawnWave(at = 0) {
	return [
		{
			id: at + 1,
			t: .08
		},
		{
			id: at + 2,
			t: .2
		},
		{
			id: at + 3,
			t: .32
		}
	];
}
function snapshotOf(sim) {
	const phase = sim.phase === "upgrade" || sim.phase === "gap" || sim.phase === "pop" || sim.phase === "place" || sim.phase === "walk" ? sim.phase : sim.tower ? "walk" : "place";
	return {
		version: 1,
		mission: sim.mission,
		tutorial: sim.tutorial,
		phase,
		hearts: sim.hearts,
		score: sim.score,
		wave: sim.wave,
		wavesCleared: sim.wavesCleared,
		enemies: sim.enemies.map((enemy) => ({
			id: enemy.id,
			t: enemy.t
		})),
		tower: sim.tower,
		walkLeft: sim.walkLeft,
		chain: sim.chain,
		chainFloor: sim.chainFloor,
		doubleLeft: sim.doubleLeft,
		ink: sim.ink,
		inkStep: sim.inkStep,
		supportLeft: sim.supportLeft,
		walkMul: sim.walkMul,
		asked: sim.asked,
		correct: sim.correct,
		leaks: sim.leaks,
		qMs: sim.qMs,
		gameMs: sim.gameMs,
		bursts: sim.bursts,
		beats: sim.beats
	};
}
function createSim(mission, walkMul = 1, saved = null) {
	const tutorial = mission <= 0;
	const base = {
		mission,
		tutorial,
		phase: tutorial ? "place" : "walk",
		hearts: 3,
		score: 0,
		wave: 1,
		wavesCleared: 0,
		enemies: tutorial ? [] : spawnWave(),
		tower: !tutorial,
		popLeft: 0,
		popMax: pathJuice.placeMs / 1e3,
		walkLeft: walkMs(walkMul, tutorial) / 1e3,
		hitLeft: 0,
		slipLeft: 0,
		stampLeft: 0,
		stampFresh: false,
		chain: 0,
		chainFloor: 1,
		doubleLeft: 0,
		ink: 0,
		inkStep: 0,
		inkPop: 0,
		inkPopLeft: 0,
		supportLeft: 0,
		sign: "idle",
		signLeft: 0,
		walkMul,
		hint: false,
		whyLeft: 0,
		gapLeft: 0,
		placeAge: 0,
		idleHint: false,
		asked: 0,
		correct: 0,
		leaks: 0,
		qMs: 0,
		gameMs: 0,
		bursts: 0,
		beats: tutorial ? 0 : 1,
		card: null,
		why: "",
		askStarted: 0,
		attempts: [],
		settled: false,
		result: "win"
	};
	if (!saved || saved.mission !== mission) return base;
	const phase = saved.phase;
	return {
		...base,
		tutorial: saved.tutorial,
		phase,
		hearts: saved.hearts,
		score: saved.score,
		wave: saved.wave,
		wavesCleared: saved.wavesCleared,
		enemies: saved.enemies.length ? saved.enemies.map((enemy) => ({
			id: enemy.id,
			t: enemy.t
		})) : phase === "walk" && saved.tower ? spawnWave(saved.wave * 10) : [],
		tower: saved.tower,
		walkLeft: saved.walkLeft,
		chain: saved.chain,
		chainFloor: saved.chainFloor,
		doubleLeft: saved.doubleLeft,
		ink: saved.ink,
		inkStep: saved.inkStep,
		supportLeft: saved.supportLeft,
		walkMul: saved.walkMul,
		asked: saved.asked,
		correct: saved.correct,
		leaks: saved.leaks,
		qMs: saved.qMs,
		gameMs: saved.gameMs,
		bursts: saved.bursts,
		beats: saved.beats,
		popLeft: phase === "pop" ? pathJuice.placeMs / 1e3 : 0,
		gapLeft: phase === "gap" ? .2 : 0
	};
}
function summaryOf(sim) {
	const accuracy = sim.asked ? sim.correct / sim.asked : 0;
	const result = sim.result;
	return {
		mission: sim.mission,
		result,
		score: sim.score,
		hearts: sim.hearts,
		asked: sim.asked,
		correct: sim.correct,
		leaks: sim.leaks,
		waves: sim.wavesCleared,
		accuracy,
		pace: {
			qMs: sim.qMs,
			gameMs: sim.gameMs,
			bursts: sim.bursts,
			beats: sim.beats
		},
		attempts: sim.attempts,
		medal: pathMedal(result, sim.hearts, sim.asked, sim.correct)
	};
}
function finish(sim) {
	if (sim.phase === "results") return;
	if (sim.hearts <= 0) sim.result = "loss";
	else if (sim.tutorial) sim.result = "done";
	else sim.result = "win";
	sim.phase = "results";
}
function openQuestion(sim, pull) {
	const card = pull();
	sim.card = card;
	sim.phase = card ? "ask" : "gap";
	sim.askStarted = performance.now();
	if (card) sim.bursts += 1;
	else sim.gapLeft = .2;
}
function beginStamp(sim) {
	for (const enemy of sim.enemies) sim.score += 100;
	sim.enemies = [];
	sim.wavesCleared += 1;
	sim.phase = "stamp";
	sim.stampLeft = pathJuice.waveMs / 1e3;
	sim.stampFresh = true;
	sim.sign = "clear";
	sim.signLeft = pathJuice.waveMs / 1e3;
	if (sim.supportLeft > 0) sim.supportLeft -= 1;
}
function afterStamp(sim) {
	if (!runContinues(sim.tutorial, sim.wave, sim.hearts)) {
		finish(sim);
		return;
	}
	sim.phase = "upgrade";
}
function startWalk(sim) {
	sim.wave += 1;
	sim.enemies = spawnWave(sim.wave * 10);
	sim.walkLeft = walkMs(sim.walkMul, false) / 1e3;
	sim.beats += 1;
	sim.phase = "walk";
}
function clearRest(sim) {
	for (const enemy of sim.enemies) sim.score += 100;
	sim.enemies = [];
	sim.wavesCleared += 1;
	if (sim.hearts <= 0 || sim.tutorial || sim.wave >= 3) {
		finish(sim);
		return;
	}
	startWalk(sim);
}
function answer(sim, correct, calm) {
	if (sim.phase !== "ask" || !sim.card) return {
		poppedT: null,
		leaked: false
	};
	sim.asked += 1;
	if (correct) sim.correct += 1;
	const ms = Math.max(0, performance.now() - sim.askStarted);
	sim.attempts.push({
		card: sim.card,
		correct,
		ms
	});
	const front = sim.enemies.shift() ?? null;
	sim.why = sim.card.why;
	const firstTry = sim.chain === 0;
	if (!correct) {
		sim.leaks += 1;
		sim.hearts = heartsAfterMiss(sim.hearts, sim.tutorial, sim.asked);
		sim.chain = nextChain(sim.chain, sim.chainFloor, false);
		sim.inkPop = 0;
		sim.sign = "droop";
		sim.signLeft = .7;
		sim.phase = "slip";
		sim.slipLeft = (calm ? pathJuice.leakReduceMs : pathJuice.leakSlipMs) / 1e3;
	} else {
		const gained = inkFromAnswer(true, firstTry);
		sim.ink += gained;
		sim.inkPop = gained;
		sim.inkPopLeft = .6;
		sim.sign = "tick";
		sim.signLeft = .55;
		sim.chain = nextChain(sim.chain, sim.chainFloor, true);
		if (front) {
			const pay = popScore(sim.chain, sim.doubleLeft);
			sim.doubleLeft = pay.doubleLeft;
			sim.score += pay.gain;
		}
		sim.phase = "hit";
		sim.hitLeft = ((calm ? pathJuice.beamReduceMs : pathJuice.beamMs) + (calm ? pathJuice.reducePunchMs : pathJuice.hitMs)) / 1e3;
	}
	return {
		poppedT: front ? front.t : null,
		leaked: !correct
	};
}
function tick$1(sim, dt, pull) {
	if (sim.phase === "results" || sim.phase === "upgrade") return false;
	let changed = false;
	if (sim.signLeft > 0) {
		sim.signLeft = Math.max(0, sim.signLeft - dt);
		if (sim.signLeft === 0) {
			sim.sign = "idle";
			changed = true;
		}
	}
	if (sim.inkPopLeft > 0) {
		sim.inkPopLeft = Math.max(0, sim.inkPopLeft - dt);
		if (sim.inkPopLeft === 0) {
			sim.inkPop = 0;
			changed = true;
		}
	}
	if (sim.phase === "place") {
		sim.placeAge += dt;
		if (!sim.hint && sim.placeAge >= .45) {
			sim.hint = true;
			changed = true;
		}
		if (!sim.idleHint && sim.placeAge >= 10) {
			sim.idleHint = true;
			changed = true;
		}
		return changed;
	}
	if (sim.phase === "pop") {
		sim.popLeft -= dt;
		sim.gameMs += dt * 1e3;
		if (sim.popLeft <= 0) {
			sim.phase = "walk";
			sim.walkLeft = walkMs(sim.walkMul, sim.tutorial) / 1e3;
			sim.enemies = spawnWave();
			sim.beats += 1;
			changed = true;
		}
		return changed;
	}
	if (sim.phase === "walk") {
		sim.gameMs += dt * 1e3;
		sim.walkLeft -= dt;
		const scale = sim.tutorial ? 1 : sim.walkMul;
		for (const enemy of sim.enemies) enemy.t += dt * SPEED * scale;
		if (sim.walkLeft <= 0) {
			openQuestion(sim, pull);
			changed = true;
		}
		return changed;
	}
	if (sim.phase === "ask" || sim.phase === "why") sim.qMs += dt * 1e3;
	if (sim.phase === "slip") {
		sim.gameMs += dt * 1e3;
		sim.slipLeft -= dt;
		if (sim.slipLeft <= 0) {
			sim.phase = "why";
			changed = true;
		}
	}
	if (sim.phase === "hit") {
		sim.gameMs += dt * 1e3;
		sim.hitLeft -= dt;
		if (sim.hitLeft <= 0) {
			beginStamp(sim);
			changed = true;
		}
	}
	if (sim.phase === "stamp") {
		sim.gameMs += dt * 1e3;
		sim.stampLeft -= dt;
		if (sim.stampLeft <= 0) {
			afterStamp(sim);
			changed = true;
		}
	}
	if (sim.phase === "gap") {
		sim.gameMs += dt * 1e3;
		sim.gapLeft -= dt;
		if (sim.gapLeft <= 0) {
			clearRest(sim);
			changed = true;
		}
	}
	return changed;
}
function markJuice(name, ms, n) {
	const host = window;
	host.__sqJuice = [...host.__sqJuice ?? [], {
		name,
		ms,
		n
	}].slice(-24);
}
function freshJuice() {
	return {
		bits: [],
		pops: [],
		shakeLeft: 0,
		tiltLeft: 0,
		flash: "",
		flashLeft: 0,
		heartLeft: 0,
		towerPunch: 0,
		towerMax: pathJuice.hitMs / 1e3,
		cardOut: 0,
		beam: null,
		flashAt: null,
		shot: null,
		slips: [],
		crackLeft: 0,
		crackMax: 0,
		waveLeft: 0,
		waveMax: 0,
		growLeft: 0,
		growMax: 0,
		dripAcc: 0
	};
}
function pathEnds(height) {
	const top = Math.min(Math.max(height * .28, 168), height * .42);
	return {
		top,
		bot: Math.max(top + 80, height - 150)
	};
}
function laneX(width, y) {
	return width * .62 + Math.sin(y * .045) * 8 + Math.sin(y * .11) * 3;
}
function enemyPoint(width, height, t) {
	const ends = pathEnds(height);
	const y = ends.top + 18 + t * (ends.bot - ends.top - 36);
	return {
		x: laneX(width, y),
		y
	};
}
function finishPoint(width, height) {
	const ends = pathEnds(height);
	return {
		x: laneX(width, ends.bot),
		y: ends.bot
	};
}
var TOWER_LEAN = -.18;
function towerMuzzle(x, y) {
	const localY = -34;
	const c = Math.cos(TOWER_LEAN);
	return {
		x: x - localY * Math.sin(TOWER_LEAN),
		y: y + localY * c
	};
}
function roadside(width, height) {
	const ends = pathEnds(height);
	return [
		.2,
		.46,
		.68
	].map((u, i) => {
		const y = ends.top + u * (ends.bot - ends.top);
		const side = i === 1 ? 1 : -1;
		return {
			x: laneX(width, y) + side * (i === 2 ? 56 : 48),
			y,
			kind: i
		};
	});
}
function traceLane(ctx, width, height) {
	const ends = pathEnds(height);
	ctx.beginPath();
	for (let i = 0; i <= 28; i++) {
		const y = ends.top + i / 28 * (ends.bot - ends.top);
		const x = laneX(width, y);
		if (i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
}
function punchScale(left, max) {
	if (max <= 0 || left <= 0) return 1;
	const u = 1 - left / max;
	const up = u < .45 ? u / .45 : 1 - (u - .45) / .55;
	return 1 + .18 * Math.max(0, Math.min(1, up));
}
function spawnBits(juice, x, y, count, life, color, speed, reduce) {
	const want = capBits(juice.bits.length, juiceCount(count, reduce));
	for (let i = 0; i < want; i++) {
		const a = Math.PI * 2 * i / Math.max(1, want) + .4;
		juice.bits.push({
			x,
			y,
			vx: Math.cos(a) * speed,
			vy: Math.sin(a) * speed - 8,
			life,
			max: life,
			color,
			r: 3.5
		});
	}
}
function stepJuice(juice, dt) {
	let changed = false;
	if (juice.flashLeft > 0) {
		juice.flashLeft -= dt;
		if (juice.flashLeft <= 0) {
			juice.flash = "";
			juice.flashLeft = 0;
			changed = true;
		}
	}
	if (juice.heartLeft > 0) {
		juice.heartLeft -= dt;
		if (juice.heartLeft <= 0) {
			juice.heartLeft = 0;
			changed = true;
		}
	}
	if (juice.shakeLeft > 0) {
		juice.shakeLeft = Math.max(0, juice.shakeLeft - dt);
		if (juice.shakeLeft === 0) changed = true;
	}
	if (juice.tiltLeft > 0) {
		juice.tiltLeft = Math.max(0, juice.tiltLeft - dt);
		if (juice.tiltLeft === 0) changed = true;
	}
	if (juice.cardOut > 0) {
		juice.cardOut = Math.max(0, juice.cardOut - dt);
		if (juice.cardOut === 0) changed = true;
	}
	if (juice.towerPunch > 0) juice.towerPunch = Math.max(0, juice.towerPunch - dt);
	if (juice.beam) {
		juice.beam.life -= dt;
		if (juice.beam.life <= 0) {
			juice.beam = null;
			changed = true;
		}
	}
	if (juice.flashAt) {
		juice.flashAt.life -= dt;
		if (juice.flashAt.life <= 0) {
			juice.flashAt = null;
			changed = true;
		}
	}
	if (juice.crackLeft > 0) {
		juice.crackLeft = Math.max(0, juice.crackLeft - dt);
		if (juice.crackLeft === 0) changed = true;
	}
	if (juice.waveLeft > 0) {
		juice.waveLeft = Math.max(0, juice.waveLeft - dt);
		if (juice.waveLeft === 0) changed = true;
	}
	if (juice.growLeft > 0) juice.growLeft = Math.max(0, juice.growLeft - dt);
	if (juice.slips.length) {
		for (const slip of juice.slips) slip.life -= dt;
		const before = juice.slips.length;
		juice.slips = juice.slips.filter((slip) => slip.life > 0);
		if (juice.slips.length !== before) changed = true;
	}
	if (juice.shot?.started) {
		juice.shot.life -= dt;
		if (juice.shot.life <= 0) {
			juice.shot = null;
			changed = true;
		}
	}
	for (const pop of juice.pops) pop.life -= dt;
	if (juice.pops.some((pop) => pop.life <= 0)) juice.pops = juice.pops.filter((pop) => pop.life > 0);
	for (const bit of juice.bits) {
		bit.life -= dt;
		const k = Math.max(0, bit.life / bit.max);
		bit.x += bit.vx * dt * (.35 + k);
		bit.y += bit.vy * dt * (.35 + k);
	}
	if (juice.bits.some((bit) => bit.life <= 0)) juice.bits = juice.bits.filter((bit) => bit.life > 0);
	if (juice.bits.length > pathJuice.particleCap) juice.bits.splice(0, juice.bits.length - pathJuice.particleCap);
	const host = window;
	host.__sqPeak = Math.max(host.__sqPeak ?? 0, juice.bits.length);
	return changed;
}
function inkEnemy(ctx, x, y, id, scale) {
	const coral = COLORS.coral;
	const ink = COLORS.ink;
	const cream = COLORS.cream;
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, scale);
	ctx.lineWidth = 3;
	ctx.lineJoin = "round";
	ctx.strokeStyle = ink;
	ctx.fillStyle = coral;
	ctx.beginPath();
	ctx.ellipse(0, 2, 18, 15, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	const kind = Math.abs(id) % 3;
	if (kind === 0) {
		ctx.fillStyle = cream;
		ctx.beginPath();
		ctx.arc(0, 0, 6, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = ink;
		ctx.beginPath();
		ctx.arc(1, 0, 2.4, 0, Math.PI * 2);
		ctx.fill();
	} else if (kind === 1) {
		ctx.fillStyle = COLORS.sand;
		ctx.beginPath();
		ctx.moveTo(-12, -8);
		ctx.lineTo(0, -20);
		ctx.lineTo(12, -8);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	} else {
		ctx.strokeStyle = ink;
		ctx.beginPath();
		ctx.arc(0, 6, 6, .15 * Math.PI, .85 * Math.PI);
		ctx.stroke();
	}
	ctx.restore();
}
function drawTower(ctx, x, y, scale, crack, step = 0) {
	const teal = accentHex("teal");
	const ink = COLORS.ink;
	const cream = COLORS.cream;
	const weight = 3 + step * 1.5;
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, scale);
	ctx.fillStyle = teal;
	ctx.globalAlpha = .4;
	ctx.beginPath();
	ctx.ellipse(0, 22, 26 + step * 4, 9, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalAlpha = 1;
	ctx.lineWidth = weight;
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	ctx.strokeStyle = ink;
	ctx.fillStyle = teal;
	ctx.beginPath();
	ctx.moveTo(-18 - step * 2, 22);
	ctx.lineTo(-13 - step, 2);
	ctx.lineTo(13 + step, 2);
	ctx.lineTo(18 + step * 2, 22);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.save();
	ctx.rotate(TOWER_LEAN);
	ctx.fillStyle = teal;
	ctx.beginPath();
	ctx.roundRect(-7 - step, -28 - step * 4, 14 + step * 2, 34 + step * 4, 5);
	ctx.fill();
	ctx.stroke();
	if (step >= 1) {
		ctx.strokeStyle = ink;
		ctx.lineWidth = weight;
		ctx.beginPath();
		ctx.moveTo(-12 - step, 8);
		ctx.lineTo(12 + step, 8);
		ctx.moveTo(-8, 14);
		ctx.lineTo(8, 14);
		ctx.stroke();
	}
	ctx.fillStyle = cream;
	ctx.beginPath();
	ctx.roundRect(-8, -36 - step * 4, 16, 12, 4);
	ctx.fill();
	ctx.stroke();
	ctx.restore();
	if (step >= 1) {
		ctx.strokeStyle = ink;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(-16, 6);
		ctx.lineTo(16, 6);
		ctx.stroke();
	}
	if (step >= 2) {
		ctx.fillStyle = COLORS.coral;
		ctx.beginPath();
		ctx.moveTo(8, -2);
		ctx.lineTo(20, -12);
		ctx.lineTo(16, 2);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	}
	if (crack > 0) {
		ctx.globalAlpha = Math.max(.35, Math.min(1, crack / .24));
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.moveTo(-8, 10);
		ctx.lineTo(-1, 2);
		ctx.lineTo(6, 14);
		ctx.moveTo(2, 6);
		ctx.lineTo(9, 16);
		ctx.stroke();
	}
	ctx.restore();
}
function drawPost(ctx, x, y, flash) {
	ctx.save();
	ctx.translate(x, y);
	ctx.lineWidth = 3;
	ctx.lineJoin = "round";
	ctx.strokeStyle = COLORS.ink;
	ctx.fillStyle = COLORS.sand;
	ctx.beginPath();
	ctx.roundRect(-6, -34, 12, 40, 3);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = flash ? COLORS.yellow : COLORS.cream;
	ctx.beginPath();
	ctx.moveTo(6, -30);
	ctx.lineTo(30, -18);
	ctx.lineTo(6, -8);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.restore();
}
function drawDecor(ctx, x, y, kind) {
	ctx.save();
	ctx.translate(x, y);
	ctx.lineWidth = 3;
	ctx.lineJoin = "round";
	ctx.strokeStyle = COLORS.ink;
	if (kind === 0) {
		ctx.fillStyle = COLORS.sand;
		ctx.beginPath();
		ctx.ellipse(0, 0, 14, 9, -.2, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.ellipse(-10, 4, 7, 5, .2, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	} else if (kind === 1) {
		ctx.strokeStyle = COLORS.cream;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(-8, 8);
		ctx.quadraticCurveTo(-10, -6, -4, -12);
		ctx.moveTo(0, 8);
		ctx.quadraticCurveTo(1, -8, 0, -16);
		ctx.moveTo(8, 8);
		ctx.quadraticCurveTo(10, -4, 6, -12);
		ctx.stroke();
		ctx.strokeStyle = COLORS.ink;
		ctx.lineWidth = 3;
		ctx.stroke();
	} else {
		ctx.fillStyle = COLORS.sand;
		ctx.fillRect(-2, -2, 5, 18);
		ctx.strokeRect(-2, -2, 5, 18);
		ctx.fillStyle = COLORS.yellow;
		ctx.beginPath();
		ctx.roundRect(-16, -22, 28, 16, 3);
		ctx.fill();
		ctx.stroke();
	}
	ctx.restore();
}
function paint(canvas, sim, juice, reduce) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const rect = canvas.getBoundingClientRect();
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	const w = Math.max(1, Math.round(rect.width * dpr));
	const h = Math.max(1, Math.round(rect.height * dpr));
	if (canvas.width !== w || canvas.height !== h) {
		canvas.width = w;
		canvas.height = h;
	}
	const navy = COLORS.navy;
	const sand = COLORS.sand;
	const cream = COLORS.cream;
	const ink = COLORS.ink;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	const width = rect.width;
	const height = rect.height;
	ctx.fillStyle = navy;
	ctx.fillRect(0, 0, width, height);
	ctx.fillStyle = COLORS.panel;
	ctx.globalAlpha = .55;
	ctx.beginPath();
	ctx.ellipse(width * .2, height * .78, 90, 36, 0, 0, Math.PI * 2);
	ctx.ellipse(width * .82, height * .7, 70, 28, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalAlpha = .18;
	ctx.fillStyle = sand;
	for (let i = 0; i < 18; i++) {
		const sx = (Math.sin(i * 12.3) * .5 + .5) * width;
		const sy = (Math.cos(i * 4.7) * .5 + .5) * height;
		ctx.beginPath();
		ctx.ellipse(sx, sy, 2 + i % 3, 1.5, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.globalAlpha = 1;
	traceLane(ctx, width, height);
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = ink;
	ctx.lineWidth = 34;
	ctx.stroke();
	ctx.strokeStyle = sand;
	ctx.lineWidth = 28;
	ctx.stroke();
	ctx.globalAlpha = .35;
	ctx.fillStyle = cream;
	const ends = pathEnds(height);
	for (let i = 2; i < 12; i++) {
		const y = ends.top + i / 12 * (ends.bot - ends.top);
		const x = laneX(width, y);
		ctx.beginPath();
		ctx.ellipse(x + (i % 2 === 0 ? 16 : -16), y, 2.4, 1.6, .3, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.globalAlpha = 1;
	for (const spot of roadside(width, height)) drawDecor(ctx, spot.x, spot.y, spot.kind);
	const post = finishPoint(width, height);
	drawPost(ctx, post.x, post.y, juice.waveLeft > 0 && !reduce);
	if (sim.supportLeft > 0) {
		ctx.save();
		ctx.translate(post.x - 52, post.y - 28);
		ctx.lineWidth = 3;
		ctx.lineJoin = "round";
		ctx.strokeStyle = ink;
		ctx.fillStyle = cream;
		ctx.beginPath();
		ctx.roundRect(-14, -10, 28, 18, 4);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(-6, -2);
		ctx.lineTo(-1, 4);
		ctx.lineTo(8, -6);
		ctx.stroke();
		ctx.restore();
	}
	if (sim.tower) {
		const x = width * SLOT.x;
		const y = height * SLOT.y;
		const scale = (sim.phase === "pop" ? .6 + .4 * (1 - Math.max(0, sim.popLeft) / Math.max(.001, sim.popMax)) : 1) * punchScale(juice.towerPunch, juice.towerMax);
		const crack = juice.crackLeft;
		drawTower(ctx, x, y, scale, crack, sim.inkStep);
	}
	const drawOne = (id, t, scale) => {
		if (t < -.05 || t > 1.05) return;
		const p = enemyPoint(width, height, t);
		inkEnemy(ctx, p.x, p.y, id, scale);
	};
	for (const enemy of sim.enemies) drawOne(enemy.id, enemy.t, 1);
	for (const pop of juice.pops) drawOne(pop.id, pop.t, punchScale(pop.life, pop.max));
	const shown = reduce ? juice.bits.slice(0, 6) : juice.bits;
	for (const bit of shown) {
		ctx.globalAlpha = Math.max(0, bit.life / bit.max);
		ctx.fillStyle = bit.color;
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(bit.x, bit.y, bit.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
}
function fitCanvas(canvas) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	const rect = canvas.getBoundingClientRect();
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	const w = Math.max(1, Math.round(rect.width * dpr));
	const h = Math.max(1, Math.round(rect.height * dpr));
	if (canvas.width !== w || canvas.height !== h) {
		canvas.width = w;
		canvas.height = h;
	}
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.clearRect(0, 0, rect.width, rect.height);
	return {
		ctx,
		width: rect.width,
		height: rect.height
	};
}
function paintFx(canvas, sim, juice) {
	const cover = sim.phase === "ask" || sim.phase === "why" || juice.cardOut > 0;
	const moment = !!(juice.beam || juice.flashAt || juice.slips.length || juice.crackLeft > 0 || juice.shot || juice.pops.length);
	if (!(moment || cover && juice.bits.length > 0) || !sim.tower) {
		if (canvas.dataset.hot === "1") {
			const ctx = canvas.getContext("2d");
			if (ctx) {
				ctx.setTransform(1, 0, 0, 1, 0, 0);
				ctx.clearRect(0, 0, canvas.width, canvas.height);
			}
			canvas.dataset.hot = "0";
		}
		return;
	}
	const fitted = fitCanvas(canvas);
	if (!fitted) return;
	canvas.dataset.hot = "1";
	const { ctx, width, height } = fitted;
	const teal = accentHex("teal");
	const ink = COLORS.ink;
	const x = width * SLOT.x;
	const y = height * SLOT.y;
	if (moment) {
		drawTower(ctx, x, y, punchScale(juice.towerPunch, juice.towerMax), juice.crackLeft, sim.inkStep);
		if (juice.shot && !juice.shot.started) {
			const p = enemyPoint(width, height, juice.shot.t);
			inkEnemy(ctx, p.x, p.y, juice.shot.id, 1);
		}
		for (const pop of juice.pops) {
			const p = enemyPoint(width, height, pop.t);
			inkEnemy(ctx, p.x, p.y, pop.id, punchScale(pop.life, pop.max));
		}
		for (const slip of juice.slips) {
			const u = 1 - slip.life / Math.max(.001, slip.max);
			if (slip.calm) {
				const p = enemyPoint(width, height, slip.t0);
				ctx.save();
				ctx.globalAlpha = Math.max(0, 1 - u);
				inkEnemy(ctx, p.x, p.y, slip.id, 1);
				ctx.restore();
			} else {
				const start = enemyPoint(width, height, slip.t0);
				const post = finishPoint(width, height);
				const eased = u * u;
				inkEnemy(ctx, start.x + (post.x - start.x) * Math.min(1, eased * 1.15), start.y + (height + 40 - start.y) * eased, slip.id, 1);
			}
		}
		if (juice.beam && juice.beam.life > 0) {
			const p = 1 - juice.beam.life / juice.beam.max;
			const e = 1 - (1 - p) * (1 - p);
			const x1 = juice.beam.x0 + (juice.beam.x1 - juice.beam.x0) * e;
			const y1 = juice.beam.y0 + (juice.beam.y1 - juice.beam.y0) * e;
			ctx.lineCap = "round";
			ctx.strokeStyle = ink;
			ctx.lineWidth = 7;
			ctx.beginPath();
			ctx.moveTo(juice.beam.x0, juice.beam.y0);
			ctx.lineTo(x1, y1);
			ctx.stroke();
			ctx.strokeStyle = teal;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(juice.beam.x0, juice.beam.y0);
			ctx.lineTo(x1, y1);
			ctx.stroke();
		}
		if (juice.flashAt && juice.flashAt.life > 0) {
			ctx.globalAlpha = Math.max(0, juice.flashAt.life / juice.flashAt.max);
			ctx.strokeStyle = teal;
			ctx.lineWidth = 5;
			ctx.beginPath();
			ctx.arc(juice.flashAt.x, juice.flashAt.y, 20, 0, Math.PI * 2);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
	}
	for (const bit of juice.bits) {
		ctx.globalAlpha = Math.max(0, bit.life / bit.max);
		ctx.fillStyle = bit.color;
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(bit.x, bit.y, bit.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
}
function PathDefend({ mission, plans, haptics, reduce, walkMul, onWalk, onSettled, onNext, onAgain, onQuit, onMap, paused = false }) {
	const canvasRef = (0, import_react.useRef)(null);
	const fxRef = (0, import_react.useRef)(null);
	const walkRef = (0, import_react.useRef)(walkMul);
	walkRef.current = walkMul;
	const simRef = (0, import_react.useRef)(createSim(mission, walkMul, (() => {
		const saved = readBootPathRun();
		return saved && saved.mission === mission ? saved : null;
	})()));
	const juiceRef = (0, import_react.useRef)(freshJuice());
	const hapticsRef = (0, import_react.useRef)(haptics);
	hapticsRef.current = haptics;
	const serviceRef = (0, import_react.useRef)(createQuestionService(plans.length ? plans : loadBundledPlans(), mulberry32((Date.now() ^ (mission + 1) * 997) >>> 0)));
	const [tickN, setTick] = (0, import_react.useState)(0);
	const [more, setMore] = (0, import_react.useState)(false);
	const [guideOpen, setGuideOpen] = (0, import_react.useState)(() => {
		const saved = readBootPathRun();
		return !!(saved && saved.mission === mission);
	});
	const [bestScore, setBestScore] = (0, import_react.useState)(() => readBestScore());
	const [floatText, setFloatText] = (0, import_react.useState)("");
	const floatAt = (0, import_react.useRef)(0);
	const floatTextRef = (0, import_react.useRef)("");
	const floatTimer = (0, import_react.useRef)(0);
	const reported = (0, import_react.useRef)(false);
	const celebrated = (0, import_react.useRef)(false);
	const calm = reduce || typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const calmRef = (0, import_react.useRef)(calm);
	calmRef.current = calm;
	const pausedRef = (0, import_react.useRef)(paused);
	pausedRef.current = paused;
	(0, import_react.useEffect)(() => {
		const saved = readBootPathRun();
		const resume = saved && saved.mission === mission ? saved : null;
		simRef.current = createSim(mission, walkRef.current, resume);
		juiceRef.current = freshJuice();
		reported.current = false;
		celebrated.current = false;
		setMore(false);
		setGuideOpen(!!resume);
		setBestScore(readBestScore());
		setFloatText("");
		serviceRef.current = createQuestionService(plans.length ? plans : loadBundledPlans(), mulberry32((Date.now() ^ (mission + 1) * 997) >>> 0));
		setTick((n) => n + 1);
	}, [mission, reduce]);
	const frozen = paused || guideOpen;
	(0, import_react.useEffect)(() => {
		if (frozen) return;
		const pull = () => {
			const card = serviceRef.current.next("mc") ?? serviceRef.current.next("any");
			if (card) rememberCard(card);
			return card;
		};
		return startFrameLoop((dt) => {
			const sim = simRef.current;
			const juice = juiceRef.current;
			const changed = tick$1(sim, dt, pull);
			let beatOn = false;
			if (sim.phase === "stamp" && sim.stampFresh) {
				sim.stampFresh = false;
				beatOn = true;
				const calmNow = calmRef.current;
				if (!calmNow) juice.tiltLeft = .42;
				const beat = pathJuice.waveMs / 1e3;
				juice.waveLeft = beat;
				juice.waveMax = beat;
				const board = canvasRef.current;
				if (board) {
					const rect = board.getBoundingClientRect();
					const post = finishPoint(rect.width, rect.height);
					spawnBits(juice, post.x, post.y - 10, pathJuice.waveParticles, beat, accentHex("teal"), 80, calmNow);
				}
				cue("wave");
				feel(calmNow ? 8 : [
					12,
					20,
					16
				], hapticsRef.current, "wave");
				markJuice("wave", pathJuice.waveMs, juiceCount(pathJuice.waveParticles, calmNow));
			}
			if (juice.shot && !juice.shot.started) {
				juice.shot.delay -= dt;
				if (juice.shot.delay <= 0) {
					juice.shot.started = true;
					const calmNow = calmRef.current;
					const hitMs = calmNow ? pathJuice.reducePunchMs : pathJuice.hitMs;
					juice.shot.life = hitMs / 1e3;
					juice.towerPunch = hitMs / 1e3;
					juice.towerMax = hitMs / 1e3;
					juice.pops.push({
						id: juice.shot.id,
						t: juice.shot.t,
						life: hitMs / 1e3,
						max: hitMs / 1e3
					});
					const board = canvasRef.current;
					if (board) {
						const rect = board.getBoundingClientRect();
						const point = enemyPoint(rect.width, rect.height, juice.shot.t);
						spawnBits(juice, point.x, point.y, pathJuice.hitParticles, pathJuice.hitLifeMs / 1e3, COLORS.coral, 70, calmNow);
					}
					markJuice("hit", hitMs, juiceCount(pathJuice.hitParticles, calmNow));
				}
			}
			if (!calmRef.current && sim.tower && (sim.phase === "walk" || sim.phase === "pop")) {
				juice.dripAcc += dt;
				if (juice.dripAcc >= .9) {
					juice.dripAcc = 0;
					const drips = juice.bits.reduce((n, bit) => n + (bit.drip ? 1 : 0), 0);
					const board = canvasRef.current;
					if (drips < 2 && board && capBits(juice.bits.length, 1) > 0) {
						const rect = board.getBoundingClientRect();
						juice.bits.push({
							x: rect.width * SLOT.x + 6,
							y: rect.height * SLOT.y - 6,
							vx: 0,
							vy: 26,
							life: .8,
							max: .8,
							color: accentHex("teal"),
							r: 2,
							drip: true
						});
					}
				}
			} else juice.dripAcc = 0;
			const juiceChanged = stepJuice(juice, dt);
			if (dt > 0 && (sim.phase === "walk" || sim.phase === "pop")) {
				const host = window;
				const list = host.__sqFrames ?? [];
				list.push(Math.round(dt * 1e3 * 10) / 10);
				if (list.length > 240) list.splice(0, list.length - 240);
				host.__sqFrames = list;
			}
			const canvas = canvasRef.current;
			if (canvas && sim.phase !== "results") paint(canvas, sim, juice, calmRef.current);
			const fx = fxRef.current;
			if (fx && sim.phase !== "results") paintFx(fx, sim, juice);
			if (changed || juiceChanged || beatOn) setTick((n) => n + 1);
		});
	}, [
		frozen,
		mission,
		reduce
	]);
	(0, import_react.useEffect)(() => {
		const sim = simRef.current;
		if (sim.phase === "results") {
			clearPathRun();
			forgetBootPathRun();
			setBestScore(writeBestScore(sim.score));
			return;
		}
		writePathRun(snapshotOf(sim));
	}, [
		tickN,
		mission,
		guideOpen
	]);
	(0, import_react.useEffect)(() => {
		const flush = () => {
			const sim = simRef.current;
			if (sim.phase === "results") return;
			writePathRun(snapshotOf(sim));
		};
		const onHide = () => {
			if (document.visibilityState === "hidden") flush();
		};
		window.addEventListener("pagehide", flush);
		document.addEventListener("visibilitychange", onHide);
		return () => {
			window.removeEventListener("pagehide", flush);
			document.removeEventListener("visibilitychange", onHide);
		};
	}, [mission]);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			if (event.key !== "Escape" && event.key !== "p" && event.key !== "P") return;
			if (pausedRef.current || simRef.current.phase === "results") return;
			event.preventDefault();
			setGuideOpen((open) => !open);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const sim = simRef.current;
	const juice = juiceRef.current;
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (canvas && sim.phase !== "results") paint(canvas, sim, juice, calmRef.current);
	}, [
		tickN,
		frozen,
		mission,
		sim,
		juice
	]);
	(0, import_react.useEffect)(() => {
		if (sim.phase === "results" && !reported.current) {
			reported.current = true;
			onSettled(summaryOf(sim));
		}
	}, [
		tickN,
		sim,
		onSettled
	]);
	(0, import_react.useEffect)(() => {
		if (sim.phase !== "results" || celebrated.current) return;
		celebrated.current = true;
		if (summaryOf(sim).result === "loss") {
			cue("lose");
			feel(26, haptics, "lose");
			markJuice("lose", 400, 0);
		} else {
			cue("win");
			cue("chime");
			feel([
				12,
				28,
				20,
				28,
				46
			], haptics, "win");
			markJuice("medal", calmRef.current ? pathJuice.reducePunchMs : pathJuice.medalMs, calmRef.current ? 0 : pathJuice.confetti + pathJuice.coinParticles);
			markJuice("float", pathJuice.floatMs, pathJuice.coinParticles);
		}
	}, [
		tickN,
		sim,
		haptics
	]);
	const label = sim.phase === "place" ? sim.idleHint ? "Tap the glowing spot" : "Tap to place your first tower." : sim.phase === "walk" && sim.tutorial ? "Answer to power it." : "";
	function place() {
		const live = simRef.current;
		if (live.phase !== "place") return;
		const ms = calmRef.current ? pathJuice.reducePunchMs : pathJuice.placeMs;
		live.tower = true;
		live.hint = false;
		live.phase = "pop";
		live.popLeft = ms / 1e3;
		live.popMax = ms / 1e3;
		feel(18, haptics, "place");
		cue("place");
		markJuice("place", ms, 0);
		setTick((n) => n + 1);
	}
	function onAnswer(response) {
		const live = simRef.current;
		if (!live.card || live.phase !== "ask") return;
		const front = live.enemies[0];
		const calmNow = calmRef.current;
		const ok = grade(live.card.version, response).correct;
		if (!ok) serviceRef.current.noteMiss(live.card.checkId);
		answer(live, ok, calmNow);
		if (ok && live.chain >= 2) {
			const text = streakFloat(live.chain);
			const now = performance.now();
			const merged = now - floatAt.current < 120 && floatTextRef.current ? floatTextRef.current : text;
			floatAt.current = now;
			floatTextRef.current = merged;
			setFloatText(merged);
			window.clearTimeout(floatTimer.current);
			floatTimer.current = window.setTimeout(() => {
				floatTextRef.current = "";
				setFloatText("");
			}, calmNow ? pathJuice.reducePunchMs : 500);
			cue("streak");
			feel(calmNow ? 8 : [10, 18], haptics, "streak");
			markJuice("streak", calmNow ? pathJuice.reducePunchMs : 500, live.chain);
		}
		const fx = juiceRef.current;
		if (ok) {
			fx.flash = "right";
			fx.flashLeft = pathJuice.sparkLifeMs / 1e3;
			const rect = canvasRef.current?.getBoundingClientRect();
			if (front && rect) {
				const origin = towerMuzzle(rect.width * SLOT.x, rect.height * SLOT.y);
				const point = enemyPoint(rect.width, rect.height, front.t);
				if (calmNow) {
					fx.flashAt = {
						x: point.x,
						y: point.y,
						life: pathJuice.beamReduceMs / 1e3,
						max: pathJuice.beamReduceMs / 1e3
					};
					fx.shot = {
						id: front.id,
						t: front.t,
						delay: pathJuice.beamReduceMs / 1e3,
						life: 0,
						started: false
					};
					markJuice("beam", pathJuice.beamReduceMs, 0);
				} else {
					fx.beam = {
						x0: origin.x,
						y0: origin.y,
						x1: point.x,
						y1: point.y,
						life: pathJuice.beamMs / 1e3,
						max: pathJuice.beamMs / 1e3
					};
					fx.shot = {
						id: front.id,
						t: front.t,
						delay: pathJuice.beamMs / 1e3,
						life: 0,
						started: false
					};
					spawnBits(fx, origin.x, origin.y, 2, pathJuice.beamMs / 1e3, accentHex("teal"), 36, false);
					markJuice("beam", pathJuice.beamMs, 1);
				}
				cue("shot");
				feel(calmNow ? 8 : [
					10,
					16,
					12
				], haptics, "beam");
			} else {
				const hitMs = calmNow ? pathJuice.reducePunchMs : pathJuice.hitMs;
				fx.towerPunch = hitMs / 1e3;
				fx.towerMax = hitMs / 1e3;
				markJuice("hit", hitMs, juiceCount(pathJuice.hitParticles, calmNow));
			}
			cue("thock");
			cue("rise");
			cue("ink");
			feel([
				12,
				30,
				10,
				36,
				18,
				36,
				10
			], haptics, "correct");
			feel(calmNow ? 8 : 10, haptics, "ink");
			markJuice("correct", pathJuice.correctMs, juiceCount(pathJuice.sparks, calmNow));
			markJuice("ink", calmNow ? pathJuice.reducePunchMs : pathJuice.spendMs, live.inkPop);
			if (live.supportLeft > 0 && rect) spawnBits(fx, rect.width * .18, rect.height * .34, 2, .4, COLORS.sand, 24, calmNow);
		} else {
			fx.flash = "wrong";
			fx.flashLeft = pathJuice.wrongMs / 1e3;
			fx.heartLeft = (calmNow ? pathJuice.reducePunchMs : pathJuice.heartMs) / 1e3;
			if (!calmNow) fx.shakeLeft = pathJuice.shakeMs / 1e3;
			const slipMs = calmNow ? pathJuice.leakReduceMs : pathJuice.leakSlipMs;
			const crackMs = calmNow ? pathJuice.leakReduceMs : pathJuice.crackMs;
			if (front) fx.slips.push({
				id: front.id,
				t0: front.t,
				life: slipMs / 1e3,
				max: slipMs / 1e3,
				calm: calmNow
			});
			fx.crackLeft = crackMs / 1e3;
			fx.crackMax = crackMs / 1e3;
			const board = canvasRef.current;
			if (!calmNow && board) {
				const rect = board.getBoundingClientRect();
				spawnBits(fx, rect.width * SLOT.x, rect.height * SLOT.y, 4, crackMs / 1e3, COLORS.sand, 48, false);
			}
			cue("buzz");
			cue("slip");
			feel([
				14,
				24,
				48
			], haptics, "leak");
			markJuice("wrong", pathJuice.wrongMs, shakePx(pathJuice.wrongPx));
			markJuice("leak", calmNow ? pathJuice.reducePunchMs : pathJuice.heartMs, calmNow ? 0 : shakePx(pathJuice.shakePx));
			markJuice("slip", slipMs, calmNow ? 0 : 1);
			markJuice("crack", crackMs, calmNow ? 0 : juiceCount(4, false));
		}
		setTick((n) => n + 1);
	}
	function skip() {
		const live = simRef.current;
		if (!live.tower || live.phase === "ask" || live.phase === "why" || live.phase === "slip" || live.phase === "hit" || live.phase === "stamp" || live.phase === "upgrade" || live.phase === "results") return;
		live.result = "done";
		live.phase = "results";
		setTick((n) => n + 1);
	}
	function onContinue() {
		const live = simRef.current;
		if (live.phase !== "why") return;
		cue("go");
		feel(calmRef.current ? 8 : 16, haptics, "continue");
		markJuice("continue", calmRef.current ? pathJuice.reducePunchMs : 160, 0);
		if (!runContinues(live.tutorial, live.wave, live.hearts)) finish(live);
		else beginStamp(live);
		setTick((n) => n + 1);
	}
	function onPick(id) {
		const live = simRef.current;
		if (live.phase !== "upgrade") return;
		const next = grantUpgrade(id, live.hearts, live.chainFloor, live.doubleLeft, live.ink, live.inkStep, live.supportLeft);
		if (!next.ok) return;
		const grew = next.step > live.inkStep;
		live.hearts = next.hearts;
		live.chainFloor = next.floor;
		live.doubleLeft = next.doubleLeft;
		live.ink = next.ink;
		live.inkStep = next.step;
		live.supportLeft = next.support;
		const calmNow = calmRef.current;
		const ms = calmNow ? pathJuice.reducePunchMs : grew ? pathJuice.inkGrowMs : pathJuice.spendMs;
		const fx = juiceRef.current;
		fx.towerPunch = ms / 1e3;
		fx.towerMax = ms / 1e3;
		if (grew) {
			fx.growLeft = ms / 1e3;
			fx.growMax = ms / 1e3;
			cue("ink");
			feel(calmNow ? 8 : [10, 16], haptics, "ink");
			markJuice("inkGrow", ms, live.inkStep);
		} else {
			cue("spend");
			feel(calmNow ? 8 : [12, 18], haptics, "spend");
			markJuice("spend", ms, 0);
		}
		cue("pick");
		feel(calmNow ? 8 : [12, 20], haptics, "pick");
		markJuice("pick", calmNow ? pathJuice.reducePunchMs : 200, 0);
		const board = canvasRef.current;
		if (board) paint(board, live, fx, calmNow);
		startWalk(live);
		setTick((n) => n + 1);
	}
	function onBank() {
		const live = simRef.current;
		if (live.phase !== "upgrade") return;
		const calmNow = calmRef.current;
		cue("spend");
		feel(calmNow ? 8 : 12, haptics, "spend");
		markJuice("spend", calmNow ? pathJuice.reducePunchMs : pathJuice.spendMs, 0);
		startWalk(live);
		setTick((n) => n + 1);
	}
	function onSpeed() {
		const live = simRef.current;
		if (live.phase === "why" || live.phase === "upgrade") return;
		const next = cycleWalkMul(live.walkMul);
		if (!live.tutorial && live.phase === "walk" && live.walkMul > 0) live.walkLeft = live.walkLeft * (live.walkMul / next);
		live.walkMul = next;
		writeWalkMul(next);
		onWalk(next);
		cue("speed");
		feel(calmRef.current ? 8 : 12, haptics, "speed");
		setTick((n) => n + 1);
	}
	function nudgeHint() {
		const live = simRef.current;
		if (live.phase !== "place") return;
		live.hint = true;
		setTick((n) => n + 1);
	}
	if (sim.phase === "results") {
		const view = summaryOf(sim);
		const medal = view.medal > 0 ? medalName(view.medal) : "None";
		const bits = !calm && view.medal > 0 && view.result !== "loss" ? pathJuice.confetti + pathJuice.coinParticles : 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: `sq-pd-results ${calm ? "is-still" : ""} ${view.result === "loss" ? "is-loss" : ""}`,
			"data-qa": "pd-results",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-pd-reward",
					"data-qa": "pd-reward",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "sq-pd-still",
						"data-qa": "pd-still",
						viewBox: "0 0 120 168",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								width: "120",
								height: "168",
								fill: "var(--sq-navy)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M78 8c6 18-4 28 4 46s-6 30 2 48  -4 36 4 58",
								fill: "none",
								stroke: "var(--sq-ink)",
								strokeWidth: "16",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M78 8c6 18-4 28 4 46s-6 30 2 48  -4 36 4 58",
								fill: "none",
								stroke: "var(--sq-sand)",
								strokeWidth: "10",
								strokeLinecap: "round"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "22",
								y: "78",
								width: "22",
								height: "28",
								rx: "4",
								fill: "var(--sq-teal)",
								stroke: "var(--sq-ink)",
								strokeWidth: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "40",
								y: "84",
								width: "16",
								height: "8",
								rx: "2",
								fill: "var(--sq-cream)",
								stroke: "var(--sq-ink)",
								strokeWidth: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "70",
								y: "132",
								width: "8",
								height: "28",
								rx: "2",
								fill: "var(--sq-sand)",
								stroke: "var(--sq-ink)",
								strokeWidth: "3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M78 136h22l-8 10h-14z",
								fill: "var(--sq-yellow)",
								stroke: "var(--sq-ink)",
								strokeWidth: "3"
							})
						]
					}), bits > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-pd-confetti",
						"data-qa": "pd-confetti",
						"data-count": bits,
						"aria-hidden": "true",
						children: Array.from({ length: bits }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
							className: i < pathJuice.coinParticles ? "is-coin" : "",
							style: { ["--i"]: String(i) }
						}, i))
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-pd-copy",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "sq-sr",
							children: "Side Quest"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-kicker",
							children: "Score"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-pd-hero",
							"data-qa": "pd-hero",
							children: view.score
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							"data-qa": "pd-hearts-left",
							children: [
								"Hearts ",
								view.hearts,
								" left"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							"data-qa": "pd-wave-cleared",
							children: [
								"Wave ",
								Math.max(1, view.waves),
								" cleared"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sq-num",
							"data-qa": "pd-best",
							children: ["Best ", Math.max(bestScore, view.score)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-pd-seal",
							"data-qa": "pd-medal",
							"data-stamp": calm ? "fade" : "flip",
							children: medal
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-pd-gain",
							"data-qa": "pd-gain",
							"data-float": calm ? "fade" : "up",
							children: view.result === "win" ? "+8 coins · +12 xp" : "+2 coins · +4 xp"
						}),
						more ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-pd-morebox",
							"data-qa": "pd-morebox",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Stopped enemies score 100. A wrong answer lets one through." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-mini sq-press",
									onClick: onMap,
									children: "Map"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-mini sq-press",
									"data-qa": "pd-again",
									onClick: onAgain,
									children: "Run it back"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-textlink",
							"data-qa": "pd-more",
							onClick: () => setMore(true),
							children: "More"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "sq-gold sq-press sq-pd-next",
					"data-qa": "pd-next",
					onClick: () => onNext(view),
					children: view.mission <= 0 || view.result === "win" || view.result === "done" ? "Next" : "Play"
				})
			]
		});
	}
	const showSlot = sim.phase === "place";
	const showCard = sim.phase === "ask" && !!sim.card;
	const showSkip = sim.tutorial && sim.tower && sim.phase === "walk";
	const showSpeed = sim.phase !== "why" && sim.phase !== "upgrade" && sim.phase !== "ask";
	const sparkN = juice.flash === "right" ? juiceCount(pathJuice.sparks, calm) : 0;
	const offers = upgradeOffers(sim.hearts, sim.inkStep);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `sq-pd ${calm ? "is-still" : ""} ${juice.shakeLeft > 0 && !calm ? "is-shake" : ""} ${juice.tiltLeft > 0 && !calm ? "is-tilt" : ""}`,
		"data-qa": "pd-field",
		"data-phase": sim.phase,
		"data-place-ms": calm ? pathJuice.reducePunchMs : pathJuice.placeMs,
		"data-hit-ms": calm ? pathJuice.reducePunchMs : pathJuice.hitMs,
		"data-walk-ms": walkMs(sim.walkMul, sim.tutorial),
		"data-beam": juice.beam ? "travel" : juice.flashAt ? "flash" : "",
		"data-slip": juice.slips.length ? calm ? "fade" : "slide" : "",
		"data-ink": sim.ink,
		"data-tower-step": sim.inkStep,
		onPointerDown: (event) => {
			if (event.target.closest("[data-qa=pd-slot]")) return;
			nudgeHint();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-pd-board",
				"data-qa": "pd-tower-step",
				"data-step": sim.inkStep,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					"data-qa": "pd-canvas"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-pd-dress",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "sq-pd-rock",
						viewBox: "0 0 48 28",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "30",
							cy: "16",
							rx: "16",
							ry: "9",
							fill: "#E4C07A",
							stroke: "#05070F",
							strokeWidth: "3"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "14",
							cy: "18",
							rx: "10",
							ry: "7",
							fill: "#C9A66B",
							stroke: "#05070F",
							strokeWidth: "3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "sq-pd-tuft a",
						viewBox: "0 0 36 28",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18",
							fill: "none",
							stroke: "#FFF4DE",
							strokeWidth: "3",
							strokeLinecap: "round"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "sq-pd-tuft b",
						viewBox: "0 0 36 28",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18",
							fill: "none",
							stroke: "#FFF4DE",
							strokeWidth: "3",
							strokeLinecap: "round"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "sq-pd-tuft c",
						viewBox: "0 0 36 28",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M6 24c2-10 1-16 4-20M16 24c0-12 1-16 0-22M26 24c-1-8 2-14 6-18",
							fill: "none",
							stroke: "#E4C07A",
							strokeWidth: "3",
							strokeLinecap: "round"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: `sq-pd-sign is-${sim.sign}`,
						"data-qa": "pd-sign",
						"data-mood": sim.sign,
						viewBox: "0 0 64 48",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "30",
							y: "18",
							width: "6",
							height: "26",
							rx: "2",
							fill: "#E4C07A",
							stroke: "#05070F",
							strokeWidth: "3"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M8 8h40l-6 14H14z",
							fill: "#FFF4DE",
							stroke: "#05070F",
							strokeWidth: "3",
							strokeLinejoin: "round"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: fxRef,
				className: "sq-pd-fx",
				"data-qa": "pd-fx"
			}),
			juice.waveLeft > 0 && sim.phase === "stamp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-pd-wave",
				"data-qa": "pd-wave-clear",
				children: "Wave clear"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sq-sr",
				children: "Side Quest"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-pd-hud",
				"data-qa": "pd-hud",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						"data-qa": "pd-hearts",
						className: juice.heartLeft > 0 ? "sq-pd-heart is-hit" : "sq-pd-heart",
						children: ["Hearts ", sim.hearts]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						"data-qa": "pd-wave",
						children: [
							"Wave ",
							sim.wave,
							"/3"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-qa": "pd-score",
						children: scoreLabel(sim.score)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("i", {
				className: `sq-pd-ink ${sim.inkPop > 0 ? "is-pop" : ""}`,
				"data-qa": "pd-ink",
				"data-pop": sim.inkPop,
				"aria-label": `Ink ${sim.ink}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 16 16",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M8 1c2 3 5 4 5 8a5 5 0 1 1-10 0c0-4 3-5 5-8z",
						fill: "#18B6A4",
						stroke: "#05070F",
						strokeWidth: "1.5"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sim.ink })]
			}),
			sim.chain >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("i", {
				className: "sq-pd-streak",
				"data-qa": "pd-streak",
				children: ["x", sim.chain]
			}) : null,
			floatText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `sq-pd-cascade ${calm ? "is-fade" : ""}`,
				"data-qa": "pd-streak-float",
				children: floatText
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-pd-quit sq-press",
				"data-qa": "pd-quit",
				onClick: onQuit,
				children: "Quit"
			}),
			label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-pd-label",
				"data-qa": "pd-label",
				children: label
			}) : null,
			showSlot && sim.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-pd-hint",
				"data-qa": "pd-hint",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 64 72",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M34 6c3 8 2 14 0 20-2 8-6 12-8 22",
							fill: "none",
							stroke: "var(--sq-ink)",
							strokeWidth: "3",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M22 46c6 2 12 1 16-2 2 6 1 12-4 16-8 4-16 1-18-6 2-2 6-1 8 0z",
							fill: "var(--sq-cream)",
							stroke: "var(--sq-ink)",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M30 18l6 4-7 2",
							fill: "none",
							stroke: "var(--sq-ink)",
							strokeWidth: "3",
							strokeLinecap: "round"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap to place" })]
			}) : null,
			showSlot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-pd-slot",
				"data-qa": "pd-slot",
				"aria-label": "Place tower",
				onClick: place
			}) : null,
			showSkip ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-mini sq-press sq-pd-skip",
				"data-qa": "pd-skip",
				onClick: skip,
				children: "Skip"
			}) : null,
			showSpeed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sq-pd-speed sq-press",
				"data-qa": "pd-walk-speed",
				"aria-label": `Walk speed ${speedLabel(sim.walkMul)}`,
				onClick: onSpeed,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 24 24",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M3 6v12l8-6-8-6zM13 6v12l8-6-8-6z",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "2",
						strokeLinejoin: "round"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speedLabel(sim.walkMul) })]
			}) : sim.phase === "why" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sq-pd-speed is-held",
				"data-qa": "pd-walk-speed",
				"aria-hidden": "true",
				children: speedLabel(sim.walkMul)
			}) : null,
			guideOpen ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-pd-pause sq-press",
				"data-qa": "pd-pause",
				"aria-label": "Pause and tower guide",
				"aria-expanded": false,
				onClick: () => setGuideOpen(true),
				children: "Pause"
			}),
			guideOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-pd-guide",
				"data-qa": "pd-guide",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "sq-pd-guide-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-pd-guide-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sq-pd-guide-title",
							children: "Pause"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-pd-guide-kicker",
							children: "Tower Guide"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "sq-pd-guide-stats",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Range" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "sq-num",
									children: towerRangeLabel()
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Damage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "sq-num",
									children: towerDamageLabel(sim.chainFloor)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Next wave" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "sq-num",
									children: nextWavePreview(sim.tutorial, sim.wave, sim.phase)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Best" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "sq-num",
									children: bestScore
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "A correct answer stops the lead doodle. A miss lets one through." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-gold sq-press",
							"data-qa": "pd-resume",
							autoFocus: true,
							onClick: () => setGuideOpen(false),
							children: "Resume"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-mini sq-press",
							"data-qa": "pd-guide-quit",
							onClick: onQuit,
							children: "Quit"
						})
					]
				})
			}) : null,
			sim.phase === "why" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-pd-strip",
				"data-qa": "pd-why",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: sim.why })
			}) : null,
			sim.phase === "why" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-gold sq-press sq-pd-continue",
				"data-qa": "pd-continue",
				onClick: onContinue,
				children: "Continue"
			}) : null,
			sim.phase === "upgrade" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-pd-upgrade",
				"data-qa": "pd-upgrade",
				children: [offers.map((offer) => {
					const afford = sim.ink >= offer.cost;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "sq-pd-offer sq-press",
						"data-qa": "pd-upgrade-card",
						"data-id": offer.id,
						"data-cost": offer.cost,
						disabled: !afford,
						"aria-disabled": !afford,
						onClick: () => {
							if (afford) onPick(offer.id);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: offer.title }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: offer.detail }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("em", { children: [offer.cost, " ink"] })
						]
					}, offer.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "sq-pd-offer sq-pd-bank sq-press",
					"data-qa": "pd-bank",
					onClick: onBank,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bank" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Keep this ink for the next wave." })]
				})]
			}) : null,
			showCard && sim.card ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-pd-card-slot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-pd-card",
					"data-qa": "pd-card",
					children: [sparkN > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-pd-sparks",
						"data-qa": "pd-sparks",
						"data-count": sparkN,
						"aria-hidden": "true",
						children: Array.from({ length: sparkN }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { ["--i"]: String(i) } }, i))
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
						version: sim.card.version,
						accent: accentHex("teal"),
						onAnswer
					})]
				})
			}) : null
		]
	});
}
function opId() {
	return crypto.randomUUID().replace(/-/g, "");
}
function makeAttempt(p) {
	return {
		op_id: opId(),
		kind: "attempt",
		ts: p.ts ?? (/* @__PURE__ */ new Date()).toISOString(),
		...strip(p)
	};
}
function makeRun(p) {
	return {
		op_id: opId(),
		kind: "run",
		ts: p.ts ?? (/* @__PURE__ */ new Date()).toISOString(),
		...strip(p)
	};
}
function makeExplain(p) {
	return {
		op_id: opId(),
		kind: "explain",
		ts: p.ts ?? (/* @__PURE__ */ new Date()).toISOString(),
		...strip(p),
		answer_text: p.answer_text.slice(0, 1200)
	};
}
function makeMastery(p) {
	return {
		op_id: opId(),
		kind: "mastery",
		ts: p.ts ?? (/* @__PURE__ */ new Date()).toISOString(),
		...strip(p)
	};
}
function strip(p) {
	const copy = { ...p };
	delete copy.ts;
	return copy;
}
function DropZone({ plan, scope, hero, main, backup, server, onServer, ghost, quitSignal, haptics, reduce, onFinish, onShowCard, bonusHealth = 0, bonusSeconds = 0, bonusFifty = 0, forge = 0, booster = 0, clockSeconds = 180, levelFilter, gear = null, player = "local" }) {
	const feel = feelFlags(reduce);
	const canvasRef = (0, import_react.useRef)(null);
	const finished = (0, import_react.useRef)(false);
	const rng = (0, import_react.useRef)(mulberry32((Date.now() ^ 2654435769) >>> 0));
	const script = (0, import_react.useRef)(paceScript("drop_zone"));
	const [hud, setHud] = (0, import_react.useState)(0);
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [version, setVersion] = (0, import_react.useState)(null);
	const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|drop_zone`;
	const medalBook = readMedals(player)[slot];
	const plates0 = startPlates(gear?.id === "plating" ? gearPlates(gear.rarity) : 0, maxHealth(hero) + bonusHealth);
	const offered = drawContracts((Date.now() ^ 81) >>> 0);
	const g = (0, import_react.useRef)({
		phase: "pick",
		bucket: "g",
		paceMark: performance.now(),
		pace: {
			qMs: 0,
			gameMs: 0,
			bursts: 0,
			beats: 0
		},
		step: 0,
		qLeftInBurst: 0,
		zone: 1,
		clock: clockSeconds,
		elapsed: 0,
		qLeft: 12,
		qBudget: 12,
		beatLeft: 0,
		beatKind: "crate",
		beatAt: 0,
		plates: plates0.plates,
		plateHp: plates0.plateHp,
		maxPlates: plates0.maxPlates,
		hp: plates0.hp,
		maxHp: plates0.hp,
		shield: shieldCharges(main, backup),
		wind: windCharges(main, backup),
		windHp: windHealth(main, backup) || 40,
		combo: 0,
		best: 0,
		fastStreak: 0,
		score: 0,
		damage: 0,
		loot: 0,
		headshots: 0,
		headLoot: 0,
		bounties: 0,
		bountyLoot: 0,
		bountyPips: 3,
		bountyLeft: 0,
		bountyOn: false,
		platesBroken: false,
		fastN: 0,
		answered: 0,
		correct: 0,
		fastest: 0,
		hits: 0,
		charge: gear?.id === "battery" ? batteryStart(gear.rarity) * 100 : 0,
		ultLeft: 0,
		ultOn: false,
		assist: false,
		hintUsed: false,
		hints: hero === "sage" ? 1 : 0,
		fifty: fiftyUses(main, backup) + bonusFifty,
		hidden: [],
		why: "",
		whyOk: false,
		whyUntil: 0,
		cardId: "",
		levelId: "",
		contract: offered[0],
		offered,
		reviveStock: false,
		reviveUsed: false,
		hazard: false,
		dashHit: false,
		dashed: false,
		timeline: [],
		missed: [],
		attempts: [],
		crates: [],
		nextId: 1,
		shakeUntil: 0,
		hitUntil: 0,
		hudAt: 0,
		critFlash: 0,
		slow: false,
		item: null
	});
	const api = (0, import_react.useRef)({ tick: (_dt, _now) => {} });
	const pausedRef = (0, import_react.useRef)(false);
	plan.theme.enemy_names?.length && plan.theme.enemy_names;
	const accent = accentOf(plan);
	const windowFrac = headshotWindow(hero, gear?.id === "scope" ? .08 * rarityMultiplier(gear.rarity) : 0);
	const charm = gear?.id === "charm" ? gearCharmBonus(gear.rarity) : 0;
	const critChance = (gear?.id === "booster" ? gearCritChance(gear.rarity) : 0) + booster;
	function bump() {
		setHud((n) => n + 1);
	}
	function setBucket(next) {
		const m = g.current;
		const now = performance.now();
		const dt = Math.max(0, now - m.paceMark);
		m.paceMark = now;
		if (m.bucket === "q") m.pace.qMs += dt;
		else m.pace.gameMs += Math.min(1e4, dt);
		m.bucket = next;
	}
	function pull(calm) {
		const wave = Math.max(1, g.current.zone);
		const [min, max] = waveBand(wave);
		let pool = poolFor(plan, scope, "drop_zone").filter((item) => !levelFilter?.length || item.level && levelFilter.includes(item.level.level_id));
		if (!pool.length) pool = poolFor(plan, scope, "drop_zone");
		const route = routeTypes([...new Set(pool.flatMap((item) => item.check.versions.map((v) => v.type)))], calm);
		const narrowed = pool.filter((item) => item.check.versions.some((v) => route.types.includes(v.type)));
		const item = pickFromPool(narrowed.length ? narrowed : pool, rng.current, min, max);
		let versionNow = serveCheck(item.check, server, rng.current, { includeExplain: false });
		onServer(server);
		if (!calm && (versionNow.type === "order" || versionNow.type === "match")) {
			const fast = item.check.versions.find((v) => v.type === "tf" || v.type === "mc" || v.type === "fill");
			if (fast) versionNow = fast;
		}
		const slow = versionNow.type === "order" || versionNow.type === "match";
		const budget = (questionBudget(wave, main, backup) + bonusSeconds) * (slow ? 1.6 : route.budgetScale) * (g.current.hazard ? .8 : 1);
		g.current.qBudget = budget;
		g.current.qLeft = budget;
		g.current.hidden = [];
		g.current.hintUsed = false;
		g.current.assist = false;
		g.current.item = {
			item,
			version: versionNow
		};
		setVersion(versionNow);
		return versionNow;
	}
	function hurt(dmg) {
		const m = g.current;
		m.hits += 1;
		if (m.shield > 0) {
			m.shield -= 1;
			return;
		}
		const next = absorbHit({
			plates: m.plates,
			plateHp: m.plateHp,
			maxPlates: m.maxPlates,
			hp: m.hp
		}, dmg);
		if (next.cracked) m.platesBroken = true;
		m.plates = next.plates;
		m.plateHp = next.plateHp;
		m.hp = next.hp;
		if (m.hp <= 0 && m.wind > 0) {
			m.hp = m.windHp;
			m.wind = 0;
		} else if (m.hp <= 0 && m.reviveStock && !m.reviveUsed) {
			m.hp = 40;
			m.reviveUsed = true;
		}
		if (feel.shake) m.shakeUntil = performance.now() + 150;
		blip("bad");
		buzz(20, haptics);
	}
	function addFloat(text) {
		const m = g.current;
		const floats = m.floats ?? [];
		floats.push({
			text,
			born: performance.now(),
			x: 40 + rng.current() * 40,
			y: 30 + rng.current() * 20
		});
		m.floats = floats.slice(-3);
	}
	function burstParticles(x, y, color) {
		const m = g.current;
		const parts = m.parts ?? [];
		const n = reduce ? 4 : 10;
		for (let i = 0; i < n; i++) parts.push({
			x,
			y,
			vx: (rng.current() - .5) * 80,
			vy: (rng.current() - .5) * 80,
			life: .45,
			color
		});
		const cap = feel.particles;
		m.parts = parts.slice(-cap);
	}
	function finish(kind) {
		if (finished.current) return;
		finished.current = true;
		setBucket(g.current.bucket);
		const m = g.current;
		const eliminated = kind === "dead";
		const win = kind === "extract" || kind === "clear";
		const met = contractMet(m.contract, {
			headshots: m.headshots,
			bounties: m.bounties,
			platesBroken: m.platesBroken,
			combo: m.best,
			fast: m.fastN,
			zone: m.zone
		});
		let loot = m.loot;
		if (met && !eliminated && kind !== "quit") loot = Math.round(loot * 1.2);
		if (kind === "clear") loot = Math.round(loot * 1.25);
		const banked = kind === "quit" ? 0 : bankLoot(loot, eliminated);
		const rewards = kind === "quit" ? {
			xp: 0,
			coins: 0
		} : dropRewards(m.damage + banked, win);
		const note = kind === "clear" ? "Full Clear" : kind === "extract" ? `Extracted at zone ${m.zone}` : kind === "dead" ? "Eliminated" : "Left early";
		onFinish({
			result: kind === "quit" ? "quit" : win ? "win" : "loss",
			score: Math.round(m.damage + (kind === "quit" ? 0 : banked)),
			accuracy: m.answered ? m.correct / m.answered : 0,
			best_combo: m.best,
			damage: Math.round(m.damage),
			fastest_ms: m.fastest,
			duration_s: Math.round(m.elapsed),
			waves: m.zone,
			timeline: m.timeline,
			missed: m.missed,
			lives: Math.round(m.hp),
			towers: 0,
			overdrives: 0,
			leaks: m.hits,
			score_per_wave: [],
			answered: m.answered,
			correct: m.correct,
			waves_cleared: win ? m.zone : Math.max(0, m.zone - 1),
			xp: rewards.xp,
			coins: kind === "quit" ? 0 : lootCoins(banked),
			attempts: m.attempts,
			note,
			pace: { ...m.pace },
			breakdown: `Damage ${Math.round(m.damage)} · Headshots +${m.headLoot} · Bounties +${m.bountyLoot} · Extract x${zoneMultiplier(m.zone).toFixed(1)} · Contract ${met ? "+20%" : "open"}`,
			zoneReached: m.zone,
			hitsTaken: m.hits,
			contractDone: met,
			fullClear: kind === "clear",
			extracted: kind === "extract"
		});
	}
	function enterStep() {
		const m = g.current;
		const step = script.current[m.step];
		if (!step) {
			finish(m.hp > 0 ? "clear" : "dead");
			return;
		}
		if (step.kind === "burst") {
			m.zone = m.pace.bursts + 1;
			m.pace.bursts += 1;
			m.qLeftInBurst = step.questions;
			m.bountyOn = true;
			m.bountyPips = 3;
			m.bountyLeft = 10;
			setBucket("q");
			m.phase = "ask";
			pull(false);
			bump();
			return;
		}
		if (step.kind === "beat") {
			setBucket("g");
			m.phase = "beat";
			m.pace.beats += 1;
			m.beatLeft = step.beatMs / 1e3;
			m.beatKind = step.target || "crate";
			m.beatAt = performance.now();
			m.dashed = false;
			m.dashHit = false;
			if (m.beatKind === "crate" && m.crates.length === 0) m.crates.push({
				id: m.nextId++,
				x: 30 + rng.current() * 40,
				y: 40 + rng.current() * 30,
				value: Math.round(60 * zoneMultiplier(m.zone) * (1 + charm)),
				taken: false
			});
			bump();
			return;
		}
		setBucket("g");
		m.phase = "card";
		m.pace.beats += 1;
		bump();
	}
	function afterBurstQuestion() {
		const m = g.current;
		m.qLeftInBurst -= 1;
		if (m.qLeftInBurst > 0) {
			setBucket("q");
			m.phase = "ask";
			pull(false);
			bump();
			return;
		}
		m.step += 1;
		enterStep();
	}
	function gradeAnswer(response, timeout) {
		const m = g.current;
		const cur = m.item;
		if (!cur || m.phase !== "ask") return;
		const ms = Math.round((m.qBudget - Math.max(0, m.qLeft)) * 1e3);
		let correct = false;
		if (!timeout && response && response.type !== "explain") correct = grade(cur.version, response).correct;
		m.answered += 1;
		m.attempts.push({
			unit_id: cur.item.unit.unit_id,
			level_id: cur.item.level?.level_id ?? "",
			check_id: cur.item.check.check_id,
			version_id: cur.version.version_id,
			qtype: cur.version.type,
			correct,
			ms,
			hint_used: m.hintUsed
		});
		const elapsed = m.qBudget - Math.max(0, m.qLeft);
		const fast = correct && (m.ultOn && hero === "nova" ? true : elapsed / Math.max(.01, m.qBudget) <= windowFrac);
		if (correct) {
			m.correct += 1;
			m.combo += 1;
			if (m.combo > m.best) m.best = m.combo;
			if (!m.fastest || ms < m.fastest) m.fastest = ms;
			if (fast) {
				m.fastN += 1;
				m.fastStreak += 1;
				m.headshots += 1;
			} else m.fastStreak = 0;
			const shot = shotScore({
				consecutive: m.combo,
				elapsed,
				budget: m.qBudget,
				hero,
				main,
				backup,
				forge,
				booster
			});
			let gain = shot.scoreGain * (fast ? 1.5 : 1);
			const crit = rng.current() < critChance;
			if (crit) gain *= 1.2;
			if (m.ultOn && hero === "vex") gain *= 1.15;
			m.damage += shot.damage * (fast ? 1.5 : 1);
			m.score = m.damage;
			const crateValue = Math.round(80 * zoneMultiplier(m.zone) * (fast ? 2 : 1) * (1 + charm) * (m.hazard ? 1.5 : 1));
			m.crates.push({
				id: m.nextId++,
				x: 28 + rng.current() * 44,
				y: 36 + rng.current() * 28,
				value: crateValue,
				taken: false
			});
			if (fast) m.headLoot += Math.round(gain * .5);
			m.charge = Math.min(100, m.charge + chargeDelta("correct") + (fast ? chargeDelta("fast") : 0));
			const plated = replate({
				plates: m.plates,
				plateHp: m.plateHp,
				maxPlates: m.maxPlates,
				hp: m.hp
			}, m.fastStreak);
			if (plated.restored) {
				m.plates = plated.state.plates;
				m.plateHp = plated.state.plateHp;
				addFloat("plate up");
			}
			if (m.bountyOn) {
				if (m.combo >= 3) {
					m.bountyOn = false;
					m.bountyPips = 0;
					const pay = Math.round(500 * zoneMultiplier(m.zone));
					m.loot += pay;
					m.bountyLoot += pay;
					m.bounties += 1;
					addFloat("BOUNTY");
				} else {
					const strike = bountyStrike(m.bountyPips, true);
					m.bountyPips = strike.pips;
					if (strike.dead) {
						m.bountyOn = false;
						const pay = Math.round(500 * zoneMultiplier(m.zone));
						m.loot += pay;
						m.bountyLoot += pay;
						m.bounties += 1;
					}
				}
			}
			if (feel.floats) addFloat(fast ? "HEADSHOT" : `+${Math.round(gain)}`);
			if (feel.hitStop && (fast || crit)) m.hitUntil = performance.now() + 60;
			if (crit) m.critFlash = performance.now() + 220;
			burstParticles(70, 55, fast ? token$1("--sq-yellow") : accent);
			blip("ok");
			buzz(12, haptics);
			m.why = cur.version.why;
			m.whyOk = true;
			m.whyUntil = performance.now() + 1200;
			m.cardId = cur.item.check.card_ids[0] ?? "";
			m.levelId = cur.item.level?.level_id ?? "";
			afterBurstQuestion();
			return;
		}
		noteMiss(server, cur.item.check.check_id);
		onServer(server);
		if (!(m.ultOn && hero === "vex")) m.combo = 0;
		m.fastStreak = 0;
		if (m.bountyOn) m.bountyPips = bountyStrike(m.bountyPips, false).pips;
		hurt(zoneHit(m.zone));
		m.missed.push({
			check_id: cur.item.check.check_id,
			version_id: cur.version.version_id,
			why: cur.version.why,
			card_id: cur.item.check.card_ids[0] ?? "",
			level_id: cur.item.level?.level_id ?? ""
		});
		m.why = cur.version.why;
		m.whyOk = false;
		m.cardId = cur.item.check.card_ids[0] ?? "";
		m.levelId = cur.item.level?.level_id ?? "";
		if (m.hp <= 0) {
			finish("dead");
			return;
		}
		m.phase = "wrong";
		bump();
	}
	function grabCrate(id) {
		const m = g.current;
		const crate = m.crates.find((c) => c.id === id && !c.taken);
		if (!crate) return;
		crate.taken = true;
		const got = crateTake(crate.value, true);
		m.loot += got;
		m.charge = Math.min(100, m.charge + chargeDelta("crate"));
		if (feel.floats) addFloat(`+${got}`);
		blip("tap");
		bump();
	}
	function buy(item) {
		const m = g.current;
		const deal = buyStation(m.loot, item, m.reviveStock);
		if (!deal.ok) return;
		m.loot = deal.loot;
		if (item === "plate") {
			m.plates += 1;
			m.maxPlates += 1;
			m.plateHp = 25;
		} else if (item === "revive") m.reviveStock = true;
		else m.hazard = true;
		blip("tap");
		bump();
	}
	function fireUlt() {
		const m = g.current;
		if (m.charge < 100 || m.phase === "pick") return;
		m.charge = 0;
		const effect = ultEffect(hero, "drop_zone");
		m.ultLeft = effect.seconds;
		m.ultOn = effect.seconds > 0 || hero === "brick" || hero === "sage";
		if (hero === "brick") {
			m.plates = m.maxPlates + 1;
			m.maxPlates += 1;
			m.plateHp = 25;
			m.ultOn = true;
			m.ultLeft = 2;
		}
		if (hero === "sage") {
			m.assist = true;
			m.hintUsed = true;
			m.slow = true;
			const cur = m.item;
			if (cur) cur.version.type === "explain" || cur.version.type;
			if (cur?.version.type === "tf") m.qLeft += 3;
			m.ultLeft = Math.max(m.ultLeft, 4);
		}
		blip("go");
		bump();
	}
	api.current.tick = (dt, now) => {
		const m = g.current;
		if (finished.current || pausedRef.current) {
			paint();
			return;
		}
		if (now < m.hitUntil) {
			paint();
			return;
		}
		if (m.ultLeft > 0) {
			m.ultLeft = Math.max(0, m.ultLeft - dt);
			if (m.ultLeft === 0) {
				m.ultOn = false;
				m.slow = false;
			}
		}
		const frozen = m.ultOn && hero === "nova";
		if (m.phase === "ask" || m.phase === "beat") {
			if (!frozen) m.clock -= dt;
			m.elapsed += dt;
			const mark = Math.floor(m.elapsed / 5) * 5;
			if (!m.timeline.length || m.timeline[m.timeline.length - 1].t !== mark) m.timeline.push({
				t: mark,
				score: Math.round(m.damage + m.loot)
			});
			if (m.bountyOn) m.bountyLeft -= dt;
			if (m.bountyLeft <= 0) m.bountyOn = false;
		}
		if (m.phase === "ask") {
			const rate = m.slow ? .7 : 1;
			if (!frozen) m.qLeft -= dt * rate;
			if (m.clock <= 0) {
				m.clock = 0;
				finish(m.zone >= 6 ? "clear" : "extract");
				return;
			}
			if (m.qLeft <= 0) gradeAnswer(null, true);
		} else if (m.phase === "beat") {
			m.beatLeft -= dt;
			if (m.beatKind === "dash" && !m.dashed && !m.dashHit && (now - m.beatAt) / 1e3 > 1.2) {
				hurt(10);
				m.dashHit = true;
				if (m.hp <= 0) {
					finish("dead");
					return;
				}
			}
			if (m.beatLeft <= 0) {
				for (const crate of m.crates) if (!crate.taken) {
					m.loot += crateTake(crate.value, false);
					crate.taken = true;
				}
				m.crates = [];
				m.step += 1;
				enterStep();
			}
		}
		const parts = m.parts;
		if (parts) {
			for (const p of parts) {
				p.x += p.vx * dt;
				p.y += p.vy * dt;
				p.life -= dt;
			}
			m.parts = parts.filter((p) => p.life > 0).slice(-feel.particles);
		}
		if (now - m.hudAt > 250) {
			m.hudAt = now;
			bump();
		}
		paint();
	};
	function paint() {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const box = canvas.parentElement?.getBoundingClientRect();
		const w = box?.width ?? 360;
		const h = box?.height ?? 280;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		if (canvas.width !== Math.floor(w * dpr)) {
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const m = g.current;
		const shake = feel.shake && performance.now() < m.shakeUntil ? (rng.current() - .5) * 8 : 0;
		ctx.clearRect(0, 0, w, h);
		ctx.save();
		ctx.translate(shake, 0);
		ctx.fillStyle = accent;
		ctx.globalAlpha = .25;
		ctx.fillRect(0, 0, w, h);
		ctx.globalAlpha = 1;
		const cx = w * .5;
		const cy = h * .58;
		const ring = Math.min(w, h) * (.46 - (m.zone - 1) * .04);
		ctx.beginPath();
		ctx.arc(cx, cy, ring, 0, Math.PI * 2);
		ctx.strokeStyle = token$1("--sq-hot");
		ctx.setLineDash([6, 6]);
		ctx.lineWidth = 3;
		ctx.stroke();
		ctx.setLineDash([]);
		const progress = m.phase === "ask" ? 1 - Math.max(0, m.qLeft) / Math.max(.01, m.qBudget) : .2;
		const ex = cx + Math.cos(m.zone) * (w * .42) * (1 - progress);
		const ey = cy - h * .34 * (1 - progress);
		ctx.strokeStyle = token$1("--sq-white");
		ctx.beginPath();
		ctx.moveTo(cx + 16, cy);
		ctx.lineTo(ex, ey);
		ctx.stroke();
		ctx.fillStyle = token$1("--sq-white");
		ctx.beginPath();
		ctx.arc(cx, cy - 8, 10, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = token$1("--sq-navy");
		ctx.fillRect(cx - 8, cy, 16, 14);
		if (m.bountyOn) {
			ctx.strokeStyle = token$1("--sq-yellow");
			ctx.lineWidth = 3;
			ctx.strokeRect(ex - 16, ey - 16, 32, 32);
		}
		ctx.fillStyle = m.bountyOn ? token$1("--sq-yellow") : token$1("--sq-hot");
		ctx.beginPath();
		ctx.arc(ex, ey, 12, 0, Math.PI * 2);
		ctx.fill();
		const parts = m.parts ?? [];
		for (const p of parts) {
			ctx.globalAlpha = Math.max(0, p.life * 2);
			ctx.fillStyle = p.color;
			ctx.fillRect(p.x / 100 * w, p.y / 100 * h, 4, 4);
		}
		ctx.globalAlpha = 1;
		if (feel.floats) {
			const keep = (m.floats ?? []).filter((f) => performance.now() - f.born < 900);
			m.floats = keep.slice(-3);
			ctx.fillStyle = performance.now() < m.critFlash ? token$1("--sq-yellow") : token$1("--sq-white");
			ctx.font = "700 14px sans-serif";
			for (const f of keep) ctx.fillText(f.text, f.x / 100 * w, f.y / 100 * h);
		}
		if (m.hp / m.maxHp < .4) {
			const vg = ctx.createRadialGradient(cx, cy, ring * .4, cx, cy, Math.max(w, h));
			vg.addColorStop(0, "rgba(0,0,0,0)");
			vg.addColorStop(1, "rgba(180,40,40,0.45)");
			ctx.fillStyle = vg;
			ctx.fillRect(0, 0, w, h);
		}
		if (performance.now() < m.critFlash) {
			ctx.fillStyle = "rgba(232,212,139,0.18)";
			ctx.fillRect(0, 0, w, h);
		}
		ctx.restore();
	}
	(0, import_react.useEffect)(() => {
		pausedRef.current = paused;
	}, [paused]);
	(0, import_react.useEffect)(() => {
		const stop = startFrameLoop((dt, now) => api.current.tick(dt, now));
		const onVis = () => {
			if (document.hidden) setPaused(true);
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			stop();
			document.removeEventListener("visibilitychange", onVis);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (quitSignal > 0) finish("quit");
	}, [quitSignal]);
	const m = g.current;
	const chip = pbChip(Math.round(m.damage + m.loot), m.elapsed, medalBook?.pbTimeline ?? ghost.map((row) => row.score));
	const coach = !readCoach(player).crate && m.phase === "beat";
	const beatClass = m.phase === "beat" ? "is-beat" : m.phase === "card" ? "is-card" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `sq-play sq-drop ${beatClass} ${feel.shake && performance.now() < m.shakeUntil ? "sq-shake" : ""}`,
		"data-qa": "drop-zone",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-arena",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", { ref: canvasRef }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-hud-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-num sq-clock",
								children: formatClock(m.clock)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-pips",
								"aria-label": `Zone ${m.zone}`,
								children: Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < m.zone ? "on" : "" }, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [m.plates, " plates"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [Math.round(m.hp), " hp"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [Math.round(m.loot), " loot"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: ["x", m.combo]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-num",
								children: contractLabel(m.contract)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `sq-num sq-pb ${chip.tone}`,
								children: chip.text
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-health",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.max(0, m.hp / m.maxHp * 100)}%` } })
					}),
					m.phase !== "pick" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UltButton, {
						hero,
						charge: m.charge,
						reduce,
						onFire: fireUlt
					}) : null,
					m.phase === "beat" && m.beatKind === "crate" ? m.crates.filter((c) => !c.taken).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-bubble sq-press",
						style: {
							position: "absolute",
							left: `${c.x}%`,
							top: `${c.y}%`
						},
						"data-qa": "crate",
						onClick: () => grabCrate(c.id),
						children: "Crate"
					}, c.id)) : null,
					m.phase === "beat" && m.beatKind === "dash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-bubble sq-press",
						style: {
							position: "absolute",
							left: "42%",
							top: "62%"
						},
						"data-qa": "dash",
						onClick: () => {
							if (g.current.dashed || g.current.dashHit) return;
							g.current.dashed = true;
							g.current.charge = Math.min(100, g.current.charge + chargeDelta("dodge"));
							blip("go");
							bump();
						},
						children: "Dash"
					}) : null,
					m.phase === "beat" && m.beatKind === "target" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-bubble sq-press",
						style: {
							position: "absolute",
							left: "18%",
							top: "48%"
						},
						"data-qa": "target",
						onClick: () => bump(),
						children: "Mark"
					}) : null,
					coach ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-coach",
						onClick: () => {
							markCoach(player, "crate");
							bump();
						},
						children: "Tap a crate to grab it"
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-qwrap",
				children: [
					m.phase === "pick" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-extract",
						"data-qa": "contract",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-kicker",
							children: "Pick a contract"
						}), m.offered.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "sq-gold sq-press sq-contract",
							onClick: () => {
								g.current.contract = id;
								setBucket("g");
								enterStep();
							},
							children: contractLabel(id)
						}, id))]
					}) : null,
					m.phase === "ask" && version ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-qscroll",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-qbar",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
									width: `${Math.max(0, m.qLeft / m.qBudget * 100)}%`,
									background: accent
								} }), gear?.id === "scope" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
									className: "sq-scope-tick",
									style: { left: `${windowFrac * 100}%` }
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
								version,
								accent,
								hiddenChoices: m.hidden,
								assist: m.assist,
								onAnswer: (response) => gradeAnswer(response, false)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-qtools",
								children: [m.fifty > 0 && version.type === "mc" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "sq-mini sq-press",
									onClick: () => {
										const wrong = (version.choices ?? []).map((_, i) => i).filter((i) => i !== version.answer);
										m.fifty -= 1;
										m.hidden = shuffle(wrong, mulberry32(m.answered + 9)).slice(0, 2);
										bump();
									},
									children: [
										"Fifty fifty (",
										m.fifty,
										")"
									]
								}) : null, m.hints > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-mini sq-press",
									onClick: () => {
										m.hints -= 1;
										m.hintUsed = true;
										m.why = version.hint;
										bump();
									},
									children: "Hint"
								}) : null]
							}),
							m.hintUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "sq-hint",
								children: version.hint
							}) : null
						]
					}) : null,
					m.phase === "wrong" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-why bad",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: m.why }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: () => onShowCard(m.cardId, m.levelId),
								children: "Show card"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-gold sq-press",
								onClick: () => afterBurstQuestion(),
								children: "Continue"
							})
						]
					}) : null,
					m.phase === "beat" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-command",
						"data-qa": "beat",
						children: [performance.now() < m.whyUntil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-why-strip",
							children: m.why
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-kicker",
							children: m.beatKind === "dash" ? "Dash the spit" : m.beatKind === "target" ? "Mark a target" : "Sweep the crates"
						})]
					}) : null,
					m.phase === "card" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-extract",
						"data-qa": "extract-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "sq-num",
								children: [Math.round(m.loot), " loot"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "sq-num",
								children: ["Next x", zoneMultiplier(Math.min(6, m.zone + 1)).toFixed(1)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "sq-num",
								children: [Math.round(m.hp), " hp"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "sq-num",
								children: [m.plates, " plates"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: contractLabel(m.contract) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "sq-mini sq-press sq-buy",
								disabled: m.loot < BUY_PRICE.plate,
								onClick: () => buy("plate"),
								children: ["Plate ", BUY_PRICE.plate]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "sq-mini sq-press sq-buy",
								disabled: m.loot < BUY_PRICE.revive || m.reviveStock,
								onClick: () => buy("revive"),
								children: ["Self-Revive ", BUY_PRICE.revive]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "sq-mini sq-press sq-buy",
								disabled: m.loot < BUY_PRICE.hazard || m.hazard,
								onClick: () => buy("hazard"),
								children: ["Hazard Pay ", BUY_PRICE.hazard]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-gold sq-press",
								"data-qa": "extract",
								onClick: () => finish("extract"),
								children: "Extract"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								"data-qa": "push",
								onClick: () => {
									g.current.step += 1;
									enterStep();
								},
								children: "Push deeper"
							})
						]
					}) : null
				]
			}),
			paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Paused" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: () => setPaused(false),
						children: "Resume"
					})]
				})
			}) : null
		]
	});
}
function formatClock(s) {
	const t = Math.max(0, Math.ceil(s));
	const min = Math.floor(t / 60);
	const r = t % 60;
	return `${min}:${String(r).padStart(2, "0")}`;
}
function token$1(name) {
	if (typeof document === "undefined") return "transparent";
	return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "transparent";
}
var PATH = [
	{
		x: 180,
		y: 18
	},
	{
		x: 180,
		y: 96
	},
	{
		x: 64,
		y: 148
	},
	{
		x: 64,
		y: 236
	},
	{
		x: 296,
		y: 292
	},
	{
		x: 296,
		y: 372
	},
	{
		x: 180,
		y: 424
	},
	{
		x: 180,
		y: 468
	}
];
var PADS = [
	{
		x: 236,
		y: 78
	},
	{
		x: 118,
		y: 148
	},
	{
		x: 118,
		y: 214
	},
	{
		x: 236,
		y: 268
	},
	{
		x: 236,
		y: 348
	},
	{
		x: 124,
		y: 400
	},
	{
		x: 236,
		y: 448
	}
];
var SEGS = [];
var PATH_LEN = 0;
for (let i = 0; i < PATH.length - 1; i++) {
	const a = PATH[i];
	const b = PATH[i + 1];
	const len = Math.hypot(b.x - a.x, b.y - a.y);
	SEGS.push({
		len,
		ax: a.x,
		ay: a.y,
		bx: b.x,
		by: b.y
	});
	PATH_LEN += len;
}
function pointOnPath(t) {
	let left = Math.max(0, Math.min(1, t)) * PATH_LEN;
	for (const s of SEGS) {
		if (left <= s.len) {
			const u = s.len === 0 ? 0 : left / s.len;
			return {
				x: s.ax + (s.bx - s.ax) * u,
				y: s.ay + (s.by - s.ay) * u
			};
		}
		left -= s.len;
	}
	const last = PATH[PATH.length - 1];
	return {
		x: last.x,
		y: last.y
	};
}
var STAT = {
	swarm: {
		hp: 16,
		speed: .078,
		leak: 1,
		score: 8
	},
	fast: {
		hp: 26,
		speed: .112,
		leak: 1,
		score: 12
	},
	tank: {
		hp: 78,
		speed: .04,
		leak: 1,
		score: 28
	},
	boss: {
		hp: 340,
		speed: .026,
		leak: 5,
		score: 180
	}
};
var TOWER_COST = {
	blaster: [
		15,
		12,
		18
	],
	mortar: [
		26,
		20,
		26
	],
	frost: [
		18,
		14,
		20
	]
};
function clone(v) {
	return structuredClone(v);
}
function createHold(seed, opts) {
	mulberry32(seed || 1)();
	const shieldP = perkPower("hint_shield", opts.main, opts.backup);
	const windP = perkPower("second_wind", opts.main, opts.backup);
	return {
		lives: baseLives(opts.hero),
		maxLives: baseLives(opts.hero),
		scrap: 36,
		score: 0,
		wave: 0,
		phase: "build",
		questionsLeft: 3,
		combo: 0,
		bestCombo: 0,
		correct: 0,
		answered: 0,
		towers: [],
		enemies: [],
		spawns: [],
		timeInWave: 0,
		overdrive: 0,
		overdrives: 0,
		leaks: 0,
		shield: shieldP >= 1 ? 2 : shieldP >= .5 ? 1 : 0,
		wind: windP > 0 ? 1 : 0,
		windLives: windP >= 1 ? 5 : windP > 0 ? 3 : 0,
		bossShown: false,
		seenNames: [],
		banner: "",
		nextId: 1,
		scorePerWave: [],
		dmgMult: 1 + .25 * perkPower("damage_boost", opts.main, opts.backup),
		scrapMult: 1 + .2 * perkPower("extra_points", opts.main, opts.backup),
		names: opts.names ?? [
			"Rust Gremlin",
			"Sludge Slime",
			"Knock Imp",
			"Carbon Crawler"
		],
		bossName: opts.bossName ?? "Crankjaw",
		bossLine: opts.bossLine ?? "Show me where the fire goes.",
		pips: 0,
		pulse: 0,
		jamUntil: 0,
		jamPad: -1,
		boostUntil: {},
		offlineUntil: {},
		empPads: [],
		empUntil: 0,
		upgrades: 0,
		chain: 0,
		barricade: 0,
		novaFreeze: 0,
		sage: 0
	};
}
function answerHold(state, correct, duringWave) {
	const s = clone(state);
	s.answered += 1;
	if (correct) {
		s.correct += 1;
		s.combo += 1;
		if (s.combo > s.bestCombo) s.bestCombo = s.combo;
		const scrap = duringWave ? 3 : 12;
		s.scrap += scrap;
		s.score += scrap;
		if (duringWave) {
			if (s.pips >= 3) s.pulse = 2;
			else s.pips = Math.min(3, s.pips + 1);
		}
	} else {
		s.combo = 0;
		if (duringWave && s.towers.length) {
			const lead = s.enemies.reduce((best, e) => e.pathT > (best?.pathT ?? -1) ? e : best, s.enemies[0]);
			let pad = s.towers[0].pad;
			if (lead) {
				const p = pointOnPath(lead.pathT);
				let bestD = Infinity;
				for (const t of s.towers) {
					const o = PADS[t.pad] ?? PADS[0];
					const d = Math.hypot(o.x - p.x, o.y - p.y);
					if (d < bestD) {
						bestD = d;
						pad = t.pad;
					}
				}
			}
			s.jamPad = pad;
			s.jamUntil = s.timeInWave + 2.5;
		}
	}
	if (!duringWave) s.questionsLeft = Math.max(0, s.questionsLeft - 1);
	return s;
}
function towerPrice(kind, level) {
	return TOWER_COST[kind][level - 1] ?? 99;
}
function placeTower(state, pad, kind) {
	const s = clone(state);
	if (s.phase !== "build" && s.phase !== "wave") return s;
	if (s.towers.some((t) => t.pad === pad)) return s;
	const cost = towerPrice(kind, 1);
	if (s.scrap < cost) return s;
	s.scrap -= cost;
	s.towers.push({
		pad,
		kind,
		level: 1,
		cooldown: .2,
		spent: cost
	});
	return s;
}
function upgradeTower(state, pad) {
	const s = clone(state);
	if (s.phase !== "build" && s.phase !== "wave") return s;
	const t = s.towers.find((tw) => tw.pad === pad);
	if (!t || t.level >= 3) return s;
	const cost = towerPrice(t.kind, t.level + 1);
	if (s.scrap < cost) return s;
	s.scrap -= cost;
	t.level += 1;
	t.spent += cost;
	s.upgrades += 1;
	return s;
}
function sellTower(state, pad) {
	const s = clone(state);
	if (s.phase !== "build" && s.phase !== "wave") return s;
	const idx = s.towers.findIndex((t) => t.pad === pad);
	if (idx < 0) return s;
	const t = s.towers[idx];
	s.scrap += Math.round(t.spent * .6);
	s.towers.splice(idx, 1);
	return s;
}
function nameFor(kind, names, n) {
	if (kind === "boss") return "";
	if (kind === "fast") return names[0] ?? "Swift";
	if (kind === "tank") return names[1] ?? "Tank";
	return names[n % Math.max(1, names.length)] ?? "Swarm";
}
function planSpawns(wave, names) {
	if (wave === 1) return [{
		kind: "swarm",
		every: 1.7,
		count: 6
	}];
	if (wave === 2) return [{
		kind: "swarm",
		every: 1.35,
		count: 8
	}];
	if (wave === 3) return [{
		kind: "fast",
		every: 1.55,
		count: 6
	}];
	if (wave === 4) return [{
		kind: "fast",
		every: 1.5,
		count: 5
	}, {
		kind: "tank",
		every: 3.2,
		count: 2
	}];
	if (wave === 5) return [{
		kind: "swarm",
		every: .85,
		count: 8
	}, {
		kind: "tank",
		every: 3.4,
		count: 2
	}];
	if (wave === 6) return [{
		kind: "tank",
		every: 2.3,
		count: 3
	}, {
		kind: "fast",
		every: 1.3,
		count: 5
	}];
	if (wave === 7) return [{
		kind: "tank",
		every: 2,
		count: 4
	}, {
		kind: "fast",
		every: 1.15,
		count: 5
	}];
	return [{
		kind: "boss",
		every: .4,
		count: 1
	}, {
		kind: "swarm",
		every: 1.6,
		count: 5
	}];
}
function beginWave(state) {
	const s = clone(state);
	if (s.phase === "won" || s.phase === "lost") return s;
	s.wave += 1;
	s.phase = "wave";
	s.timeInWave = 0;
	s.enemies = [];
	s.bossShown = false;
	s.banner = "";
	const groups = planSpawns(s.wave, s.names);
	const spawns = [];
	let cursor = .4;
	let swarmI = 2;
	for (const g of groups) {
		let at = cursor;
		for (let i = 0; i < g.count; i++) {
			const name = g.kind === "boss" ? s.bossName : nameFor(g.kind, s.names, swarmI);
			if (g.kind === "swarm") swarmI += 1;
			spawns.push({
				at,
				kind: g.kind,
				name
			});
			at += g.every;
		}
		cursor += .35;
	}
	spawns.sort((a, b) => a.at - b.at);
	s.spawns = spawns;
	return s;
}
function towerSpec(t) {
	if (t.kind === "blaster") return {
		range: 112 + t.level * 6,
		interval: .46 - t.level * .06,
		dmg: 8 + t.level * 5,
		splash: 0,
		frost: false
	};
	if (t.kind === "mortar") return {
		range: 168,
		interval: 1.3 - t.level * .1,
		dmg: 14 + t.level * 8,
		splash: 46 + t.level * 6,
		frost: false
	};
	return {
		range: 104 + t.level * 4,
		interval: .72,
		dmg: 4 + t.level * 2,
		splash: 0,
		frost: true
	};
}
function killScrap(kind) {
	if (kind === "fast") return 2;
	if (kind === "tank") return 5;
	if (kind === "swarm") return 1;
	return 0;
}
function hurt(s, e, dmg) {
	e.hp -= dmg;
	if (e.hp <= 0 && e.hp + dmg > 0) {
		const scrap = killScrap(e.kind);
		s.scrap += scrap;
		s.score += e.score;
	}
}
/** Frost holds a target at 60% speed. Blaster likes tanks and slowed targets. Mortar likes swarms and bounces off tanks. */
function slowFactor() {
	return .6;
}
function counterMult(kind, enemy, slowed) {
	let mult = 1;
	if (kind === "blaster" && enemy === "tank") mult *= 1.5;
	if (kind === "blaster" && slowed) mult *= 1.5;
	if (kind === "mortar" && enemy === "swarm") mult *= 1.5;
	if (kind === "mortar" && enemy === "tank") mult *= .5;
	return mult;
}
function tick(state, dt) {
	const s = clone(state);
	if (s.phase !== "wave") return s;
	const step = Math.max(0, Math.min(.1, dt));
	s.timeInWave += step;
	if (s.overdrive > 0) s.overdrive = Math.max(0, s.overdrive - step);
	const still = [];
	for (const sp of s.spawns) if (sp.at <= s.timeInWave) {
		const st = STAT[sp.kind];
		const e = {
			id: s.nextId++,
			kind: sp.kind,
			name: sp.name,
			hp: st.hp,
			maxHp: st.hp,
			pathT: 0,
			slow: 0,
			leak: st.leak,
			score: st.score
		};
		s.enemies.push(e);
		if (!s.seenNames.includes(sp.name)) {
			s.seenNames.push(sp.name);
			s.banner = sp.name;
		}
		if (sp.kind === "boss") s.bossShown = true;
	} else still.push(sp);
	s.spawns = still;
	if (s.novaFreeze > 0) s.novaFreeze = Math.max(0, s.novaFreeze - step);
	if (s.barricade > 0) s.barricade = Math.max(0, s.barricade - step);
	if (s.chain > 0) s.chain = Math.max(0, s.chain - step);
	if (s.sage > 0) s.sage = Math.max(0, s.sage - step);
	const frozen = s.novaFreeze > 0;
	const blocked = s.barricade > 0;
	for (const t of s.towers) {
		t.cooldown -= step;
		if (t.cooldown > 0) continue;
		if (s.jamPad === t.pad && s.timeInWave < s.jamUntil) continue;
		if ((s.offlineUntil[t.pad] ?? 0) > s.timeInWave) continue;
		const spec = towerSpec(t);
		const origin = PADS[t.pad] ?? PADS[0];
		let best = null;
		let bestT = -1;
		for (const e of s.enemies) {
			if (e.hp <= 0) continue;
			const p = pointOnPath(e.pathT);
			if (Math.hypot(p.x - origin.x, p.y - origin.y) <= spec.range && e.pathT > bestT) {
				best = e;
				bestT = e.pathT;
			}
		}
		if (!best) continue;
		const boosted = (s.boostUntil[t.pad] ?? 0) > s.timeInWave ? 3 : 1;
		const pulsed = s.pulse > 0 ? 1.5 : 1;
		const sage = s.sage > 0 ? 1.25 : 1;
		const base = s.dmgMult * boosted * pulsed * (s.overdrive > 0 ? 2 : 1) * sage;
		if (spec.splash > 0) {
			const center = pointOnPath(best.pathT);
			for (const e of s.enemies) {
				if (e.hp <= 0) continue;
				const p = pointOnPath(e.pathT);
				if (Math.hypot(p.x - center.x, p.y - center.y) <= spec.splash) hurt(s, e, Math.round(spec.dmg * base * counterMult(t.kind, e.kind, e.slow > 0)));
			}
		} else {
			const dmg = Math.round(spec.dmg * base * counterMult(t.kind, best.kind, best.slow > 0));
			hurt(s, best, dmg);
			if (spec.frost) best.slow = Math.max(best.slow, 1.4);
			if (s.chain > 0 && t.kind === "blaster") {
				const next = s.enemies.find((e) => e.hp > 0 && e.id !== best.id);
				if (next) hurt(s, next, Math.round(spec.dmg * base * counterMult(t.kind, next.kind, next.slow > 0)));
			}
		}
		t.cooldown = spec.interval;
	}
	const alive = [];
	for (const e of s.enemies) {
		if (e.hp <= 0) continue;
		const slow = frozen || blocked ? 0 : e.slow > 0 ? slowFactor() : 1;
		e.slow = Math.max(0, e.slow - step);
		if (blocked && e.hp > 0) hurt(s, e, 20 * step);
		e.pathT += STAT[e.kind].speed * slow * step;
		if (e.pathT >= 1) {
			let cost = e.leak;
			if (s.shield > 0 && cost > 0) {
				s.shield -= 1;
				cost = 0;
			}
			s.leaks += e.leak;
			s.lives -= cost;
			if (s.lives <= 0 && s.wind > 0) {
				s.lives += s.windLives;
				s.wind = 0;
			}
			if (s.lives <= 0) {
				s.lives = 0;
				s.phase = "lost";
				s.scorePerWave.push(s.score);
				return s;
			}
			continue;
		}
		alive.push(e);
	}
	s.enemies = alive;
	if (s.phase === "wave" && s.spawns.length === 0 && s.enemies.length === 0) {
		s.scorePerWave.push(s.score);
		s.scrap += 20 + 5 * s.wave;
		s.pulse = Math.max(0, s.pulse - .05);
		if (s.wave >= 8) s.phase = "won";
		else {
			s.phase = "build";
			s.questionsLeft = 3;
		}
	}
	if (s.pulse > 0) s.pulse = Math.max(0, s.pulse - step);
	return s;
}
function towerRange(kind, level) {
	return towerSpec({
		pad: 0,
		kind,
		level,
		cooldown: 0,
		spent: 0
	}).range;
}
function holdRewards(score, won) {
	const base = Math.max(0, Math.round(score / 20));
	return {
		xp: won ? Math.round(base * 1.25) : base,
		coins: Math.max(0, Math.round(score / 30))
	};
}
function incomingLine(wave) {
	return planSpawns(Math.min(8, Math.max(1, wave)), []).filter((g) => g.kind !== "boss").map((g) => `${g.count} ${g.kind}`).join(" · ");
}
/** Pixel box for a 3-bubble radial so the row stays inside the board. */
function clampRadial(boardW, boardH, padX, padY, spaceW = 360, spaceH = 480) {
	const bubble = 64;
	const row = 204;
	const margin = 4;
	const x = padX / spaceW * boardW;
	const y = padY / spaceH * boardH;
	let left = x - bubble / 2;
	if (left + row > boardW - margin) left = boardW - margin - row;
	if (left < margin) left = margin;
	let top = y - bubble / 2;
	if (top + bubble > boardH - margin) top = boardH - margin - bubble;
	if (top < margin) top = margin;
	return {
		left,
		top,
		right: left + row,
		bottom: top + bubble
	};
}
function affordableBuilds(scrap) {
	return [
		"blaster",
		"mortar",
		"frost"
	].map((kind) => {
		const cost = towerPrice(kind, 1);
		return {
			kind,
			cost,
			on: scrap >= cost
		};
	});
}
function spendPip(state, pad) {
	const s = clone(state);
	if (s.pips <= 0) return s;
	if (!s.towers.some((t) => t.pad === pad)) return s;
	s.pips -= 1;
	s.overdrives += 1;
	s.boostUntil = {
		...s.boostUntil,
		[pad]: s.timeInWave + 5
	};
	return s;
}
function armEmp(state) {
	const s = clone(state);
	s.empPads = s.towers.slice(0, 2).map((t) => t.pad);
	s.empUntil = s.timeInWave + 5;
	return s;
}
function resolveEmp(state, saved) {
	const s = clone(state);
	if (!saved) {
		const next = { ...s.offlineUntil };
		for (const pad of s.empPads) next[pad] = s.timeInWave + 4;
		s.offlineUntil = next;
	}
	s.empPads = [];
	return s;
}
function sendEarlyScrap(secondsLeft) {
	return Math.max(0, Math.floor(secondsLeft));
}
function applyHoldUlt(state, hero) {
	const s = clone(state);
	if (hero === "vex") {
		s.overdrive = Math.max(s.overdrive, 8);
		s.chain = 8;
	} else if (hero === "brick") s.barricade = 5;
	else if (hero === "nova") s.novaFreeze = 4;
	else s.sage = 6;
	return s;
}
function token(name) {
	if (typeof document === "undefined") return "transparent";
	return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "transparent";
}
function HoldLine({ plan, scope, hero, main, backup, server, onServer, quitSignal, haptics, reduce, onFinish, onShowCard, gear = null, player = "local" }) {
	const unit = scope.unitId ? findUnit(plan, scope.unitId) : scope.levelId ? findLevel(plan, scope.levelId)?.unit : plan.units[0];
	const sim = (0, import_react.useRef)(createHold(1, {
		hero,
		main,
		backup,
		names: plan.theme.enemy_names,
		bossName: unit?.boss.name ?? "Boss",
		bossLine: unit?.boss.intro_line ?? ""
	}));
	const plated = (0, import_react.useRef)(false);
	if (gear?.id === "plating" && !plated.current) {
		plated.current = true;
		const extra = gearPlates(gear.rarity);
		sim.current.lives += extra;
		sim.current.maxLives += extra;
	}
	const charm = gear?.id === "charm" ? gearCharmBonus(gear.rarity) : 0;
	const critChance = gear?.id === "booster" ? gearCritChance(gear.rarity) : 0;
	const feel = feelFlags(reduce);
	const rng = (0, import_react.useRef)(mulberry32((Date.now() ^ 20901) >>> 0));
	const finished = (0, import_react.useRef)(false);
	const canvasRef = (0, import_react.useRef)(null);
	const script = (0, import_react.useRef)(paceScript("hold_the_line"));
	const [hud, setHud] = (0, import_react.useState)(0);
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [version, setVersion] = (0, import_react.useState)(null);
	const [radial, setRadial] = (0, import_react.useState)(null);
	const pausedRef = (0, import_react.useRef)(false);
	const started = (0, import_react.useRef)(performance.now());
	const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|hold_the_line`;
	const medalBook = readMedals(player)[slot];
	const accent = accentOf(plan);
	const run = (0, import_react.useRef)({
		phase: "boot",
		bucket: "g",
		paceMark: performance.now(),
		pace: {
			qMs: 0,
			gameMs: 0,
			bursts: 0,
			beats: 0
		},
		step: 0,
		qLeftInBurst: 0,
		qLeft: 12,
		qBudget: 12,
		beatLeft: 4.5,
		buildLeft: 12,
		item: null,
		why: "",
		whyUntil: 0,
		cardId: "",
		levelId: "",
		hintUsed: false,
		assist: false,
		hidden: [],
		hints: hero === "sage" ? 1 : 0,
		fifty: fiftyUses(main, backup),
		fastest: 0,
		attempts: [],
		missed: [],
		charge: gear?.id === "battery" ? batteryStart(gear.rarity) * 100 : 0,
		ultLeft: 0,
		bossSeconds: 0,
		bossAt: 0,
		empArmed: false,
		scrapAt2: 0,
		sawWave2: false,
		timeline: [],
		elapsed: 0,
		shakeUntil: 0,
		hitUntil: 0,
		hudAt: 0,
		banner: "",
		bannerUntil: 0,
		prevPhase: "build",
		focus: -1
	});
	const api = (0, import_react.useRef)({ tick: (_dt, _now) => {} });
	function bump() {
		setHud((n) => n + 1);
	}
	function setBucket(next) {
		const r = run.current;
		const now = performance.now();
		const dt = Math.max(0, now - r.paceMark);
		r.paceMark = now;
		if (r.bucket === "q") r.pace.qMs += dt;
		else r.pace.gameMs += Math.min(1e4, dt);
		r.bucket = next;
	}
	function pullQ(calm) {
		const poolScope = unit ? {
			kind: "unit",
			unitId: unit.unit_id,
			levelId: ""
		} : scope;
		const [min, max] = waveBand(Math.max(1, sim.current.wave || 1));
		let pool = poolFor(plan, poolScope, "hold_the_line");
		if (!pool.length) pool = poolFor(plan, poolScope);
		const route = routeTypes([...new Set(pool.flatMap((item) => item.check.versions.map((v) => v.type)))], calm);
		const narrowed = pool.filter((item) => item.check.versions.some((v) => route.types.includes(v.type)));
		const item = pickFromPool(narrowed.length ? narrowed : pool, rng.current, min, max);
		let versionNow = serveCheck(item.check, server, rng.current, { includeExplain: false });
		onServer(server);
		if (!calm && (versionNow.type === "order" || versionNow.type === "match")) {
			const fast = item.check.versions.find((v) => v.type === "tf" || v.type === "mc" || v.type === "fill");
			if (fast) versionNow = fast;
		}
		const scale = versionNow.type === "order" || versionNow.type === "match" ? 1.6 : 1;
		const budget = (12 + 3 * perkPower("more_time", main, backup)) * scale;
		run.current.qBudget = budget;
		run.current.qLeft = budget;
		run.current.hintUsed = false;
		run.current.assist = false;
		run.current.hidden = [];
		run.current.item = {
			item,
			version: versionNow
		};
		setVersion(versionNow);
	}
	function launchWave() {
		if (sim.current.phase !== "build") return;
		sim.current = beginWave(sim.current);
		if (sim.current.wave === 2 && !run.current.sawWave2) {
			run.current.sawWave2 = true;
			run.current.scrapAt2 = sim.current.scrap;
		}
		run.current.buildLeft = 12;
	}
	function enterStep() {
		const r = run.current;
		if (sim.current.phase === "won" || sim.current.phase === "lost") {
			finish(sim.current.phase === "won" ? "win" : "loss");
			return;
		}
		if (r.step >= script.current.length) {
			setBucket("g");
			r.phase = "beat";
			r.beatLeft = 6;
			bump();
			return;
		}
		const step = script.current[r.step];
		if (step.kind === "burst") {
			if (!(r.pace.bursts === 0 && sim.current.wave === 0 && sim.current.phase === "build") && sim.current.phase === "build") launchWave();
			r.pace.bursts += 1;
			r.qLeftInBurst = Math.max(1, step.questions);
			setBucket("q");
			r.phase = "ask";
			pullQ(false);
			bump();
			return;
		}
		if (sim.current.phase === "build") launchWave();
		setBucket("g");
		r.phase = "beat";
		r.pace.beats += 1;
		r.beatLeft = Math.max(5, step.beatMs / 1e3);
		bump();
	}
	function afterHoldQuestion() {
		const r = run.current;
		r.qLeftInBurst = Math.max(0, r.qLeftInBurst - 1);
		if (r.qLeftInBurst > 0) {
			setBucket("q");
			r.phase = "ask";
			pullQ(false);
			bump();
			return;
		}
		r.step += 1;
		enterStep();
	}
	function finish(result) {
		if (finished.current) return;
		finished.current = true;
		setBucket(run.current.bucket);
		const s = sim.current;
		const r = run.current;
		const rewards = result === "quit" ? {
			xp: 0,
			coins: 0
		} : holdRewards(s.score, result === "win");
		onFinish({
			result,
			score: Math.round(s.score),
			accuracy: s.answered ? s.correct / s.answered : 0,
			best_combo: s.bestCombo,
			damage: Math.round(s.score),
			fastest_ms: r.fastest,
			duration_s: Math.round((performance.now() - started.current) / 1e3),
			waves: result === "win" ? 8 : Math.max(0, s.wave - (s.phase === "wave" ? 1 : 0)),
			timeline: r.timeline,
			missed: r.missed,
			lives: s.lives,
			towers: s.towers.length,
			overdrives: s.overdrives,
			leaks: s.leaks,
			score_per_wave: s.scorePerWave,
			answered: s.answered,
			correct: s.correct,
			waves_cleared: result === "win" ? 8 : Math.max(0, s.wave - 1),
			xp: rewards.xp,
			coins: rewards.coins,
			attempts: r.attempts,
			note: result === "win" ? "Line held" : result === "loss" ? "Line broken" : "Left early",
			pace: { ...r.pace },
			breakdown: `Waves ${s.wave} · Lives ${s.lives} · Leaks ${s.leaks} · Towers ${s.towers.length}`,
			bossSeconds: r.bossSeconds,
			maxLives: s.maxLives,
			zoneReached: s.wave
		});
	}
	function answer(response, timedOut) {
		const r = run.current;
		const cur = r.item;
		if (!cur || r.phase !== "ask") return;
		const correct = !timedOut && response ? grade(cur.version, response).correct : false;
		const ms = Math.round((r.qBudget - Math.max(0, r.qLeft)) * 1e3);
		if (correct && (r.fastest === 0 || ms < r.fastest)) r.fastest = ms;
		if (!correct) noteMiss(server, cur.item.check.check_id);
		onServer(server);
		r.attempts.push({
			unit_id: cur.item.unit.unit_id,
			level_id: cur.item.level?.level_id ?? "",
			check_id: cur.item.check.check_id,
			version_id: cur.version.version_id,
			qtype: cur.version.type,
			correct,
			ms,
			hint_used: r.hintUsed
		});
		if (!correct) r.missed.push({
			check_id: cur.item.check.check_id,
			version_id: cur.version.version_id,
			why: cur.version.why,
			card_id: cur.item.check.card_ids[0] ?? "",
			level_id: cur.item.level?.level_id ?? ""
		});
		const during = sim.current.phase === "wave";
		sim.current = answerHold(sim.current, correct, during);
		if (correct && rng.current() < critChance) {
			sim.current.score += 5;
			if (feel.hitStop) r.hitUntil = performance.now() + 60;
		}
		if (correct) r.charge = Math.min(100, r.charge + chargeDelta("correct") + (ms < r.qBudget * 400 ? chargeDelta("fast") : 0));
		if (correct && sim.current.empPads.length && sim.current.timeInWave <= sim.current.empUntil) sim.current = resolveEmp(sim.current, true);
		blip(correct ? "ok" : "bad");
		buzz(correct ? 12 : 20, haptics);
		if (!correct && feel.shake) r.shakeUntil = performance.now() + 150;
		r.why = cur.version.why;
		r.cardId = cur.item.check.card_ids[0] ?? "";
		r.levelId = cur.item.level?.level_id ?? "";
		if (!correct) {
			r.phase = "wrong";
			bump();
			return;
		}
		r.whyUntil = performance.now() + 1200;
		afterHoldQuestion();
	}
	function fireUlt() {
		const r = run.current;
		if (r.charge < 100) return;
		r.charge = 0;
		sim.current = applyHoldUlt(sim.current, hero);
		r.ultLeft = ultEffect(hero, "hold_the_line").seconds || 2;
		if (hero === "sage") {
			r.assist = true;
			r.hintUsed = true;
			const cur = r.item;
			if (cur) cur.version.type === "explain" || cur.version.type;
			if (cur?.version.type === "tf") r.qLeft += 3;
		}
		blip("go");
		bump();
	}
	function sendWave() {
		if (sim.current.phase !== "build") return;
		const bonus = sendEarlyScrap(run.current.buildLeft);
		sim.current.scrap += bonus;
		sim.current.score += bonus;
		launchWave();
		blip("go");
		bump();
	}
	api.current.tick = (dt, now) => {
		const r = run.current;
		if (finished.current) return;
		if (r.phase === "boot") {
			r.phase = "beat";
			enterStep();
		}
		if (pausedRef.current || now < r.hitUntil) {
			paint();
			return;
		}
		if (r.ultLeft > 0) r.ultLeft = Math.max(0, r.ultLeft - dt);
		const before = sim.current.phase;
		const beforeWave = sim.current.wave;
		if (r.phase !== "wrong" && sim.current.phase === "wave") sim.current = tick(sim.current, dt);
		if (before === "wave" && sim.current.phase === "build") {
			const clear = 20 + 5 * beforeWave;
			sim.current.scrap += Math.round(clear * charm);
			if (beforeWave >= 8 && r.bossSeconds === 0) r.bossSeconds = sim.current.timeInWave || r.bossAt;
		}
		if (sim.current.bossShown && r.bossAt === 0) r.bossAt = sim.current.timeInWave;
		if (r.bossAt > 0 && r.bossSeconds === 0 && sim.current.bossShown && !sim.current.enemies.some((e) => e.kind === "boss" && e.hp > 0)) r.bossSeconds = Math.max(1, sim.current.timeInWave - r.bossAt);
		if (sim.current.bossShown && !r.empArmed) {
			sim.current = armEmp(sim.current);
			r.empArmed = true;
		}
		if (r.empArmed && sim.current.empPads.length && sim.current.timeInWave > sim.current.empUntil) sim.current = resolveEmp(sim.current, false);
		if (sim.current.banner && sim.current.banner !== r.banner) {
			r.banner = sim.current.banner;
			r.bannerUntil = now + 1500;
		}
		r.elapsed += r.phase === "wrong" ? 0 : dt;
		const mark = Math.floor(r.elapsed / 5) * 5;
		if (!r.timeline.length || r.timeline[r.timeline.length - 1].t !== mark) r.timeline.push({
			t: mark,
			score: Math.round(sim.current.score)
		});
		if (sim.current.phase === "won") {
			if (r.bossSeconds === 0) r.bossSeconds = Math.max(1, sim.current.timeInWave);
			finish("win");
			return;
		}
		if (sim.current.phase === "lost") {
			finish("loss");
			return;
		}
		if (sim.current.phase === "build" && r.phase !== "wrong") {
			r.buildLeft -= dt;
			if (r.buildLeft <= 0) launchWave();
		}
		if (r.phase === "ask") {
			r.qLeft -= dt;
			if (r.qLeft <= 0) answer(null, true);
		} else if (r.phase === "beat") {
			r.beatLeft -= dt;
			if (r.beatLeft <= 0) {
				r.step += 1;
				enterStep();
			}
		}
		r.prevPhase = sim.current.phase;
		if (now - r.hudAt > 250) {
			r.hudAt = now;
			bump();
		}
		paint();
	};
	function paint() {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const box = canvas.parentElement?.getBoundingClientRect();
		const w = box?.width ?? 360;
		const h = box?.height ?? 280;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const shake = feel.shake && performance.now() < run.current.shakeUntil ? 4 : 0;
		ctx.clearRect(0, 0, w, h);
		ctx.save();
		ctx.translate(shake, 0);
		ctx.fillStyle = token("--sq-navy");
		ctx.fillRect(0, 0, w, h);
		const sx = w / 360;
		const sy = h / 480;
		ctx.strokeStyle = token("--sq-edge");
		ctx.lineWidth = 10;
		ctx.beginPath();
		PATH.forEach((p, i) => {
			const x = p.x * sx;
			const y = p.y * sy;
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		});
		ctx.stroke();
		const state = sim.current;
		if (state.barricade > 0) {
			ctx.fillStyle = token("--sq-yellow");
			ctx.fillRect(150 * sx, 220 * sy, 60 * sx, 10);
		}
		if (state.novaFreeze > 0) {
			ctx.fillStyle = "rgba(120,180,220,0.28)";
			ctx.fillRect(0, 0, w, h);
		}
		if (state.chain > 0) {
			ctx.strokeStyle = token("--sq-hot");
			ctx.globalAlpha = .7;
			ctx.strokeRect(8, 8, w - 16, h - 16);
			ctx.globalAlpha = 1;
		}
		PADS.forEach((pad, i) => {
			const tower = state.towers.find((t) => t.pad === i);
			ctx.beginPath();
			ctx.arc(pad.x * sx, pad.y * sy, 14, 0, Math.PI * 2);
			ctx.fillStyle = tower ? accent : token("--sq-edge");
			ctx.fill();
			ctx.lineWidth = (state.boostUntil[i] ?? 0) > state.timeInWave ? 4 : 2;
			ctx.strokeStyle = token("--sq-yellow");
			ctx.stroke();
			if (tower) {
				ctx.fillStyle = token("--sq-ink");
				for (let b = 0; b < tower.level; b++) ctx.fillRect(pad.x * sx - 6 + b * 5, pad.y * sy - 18, 3, 10);
			}
			if (state.jamPad === i && state.timeInWave < state.jamUntil) {
				ctx.fillStyle = "rgba(180,180,180,0.8)";
				ctx.beginPath();
				ctx.arc(pad.x * sx, pad.y * sy, 18, 0, Math.PI * 2);
				ctx.fill();
			}
			if ((state.offlineUntil[i] ?? 0) > state.timeInWave) {
				ctx.strokeStyle = token("--sq-hot");
				ctx.beginPath();
				ctx.moveTo(pad.x * sx - 8, pad.y * sy - 8);
				ctx.lineTo(pad.x * sx + 8, pad.y * sy + 8);
				ctx.stroke();
			}
			if (tower && radial?.pad === i) {
				ctx.beginPath();
				ctx.arc(pad.x * sx, pad.y * sy, towerRange(tower.kind, tower.level) * sx * .2, 0, Math.PI * 2);
				ctx.strokeStyle = token("--sq-yellow");
				ctx.stroke();
			}
		});
		for (const enemy of state.enemies) {
			const pt = pointOnPath(enemy.pathT);
			const x = pt.x * sx;
			const y = pt.y * sy;
			const frac = Math.max(0, enemy.hp / Math.max(1, enemy.maxHp));
			ctx.save();
			ctx.translate(x, y);
			const bar = (bx, by, bw) => {
				ctx.fillStyle = token("--sq-ink");
				ctx.fillRect(bx, by, bw, 3);
				ctx.fillStyle = token("--sq-green");
				ctx.fillRect(bx, by, bw * frac, 3);
			};
			if (enemy.kind === "fast") {
				ctx.fillStyle = token("--sq-cyan");
				ctx.beginPath();
				ctx.arc(0, -18, 5, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillRect(-4, -14, 8, 12);
				ctx.strokeStyle = token("--sq-white");
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(-2, -2);
				ctx.lineTo(-12, 16);
				ctx.moveTo(2, -2);
				ctx.lineTo(11, 8);
				ctx.moveTo(-6, -8);
				ctx.lineTo(-12, -2);
				ctx.moveTo(6, -8);
				ctx.lineTo(12, -14);
				ctx.stroke();
				bar(-10, -28, 20);
			} else if (enemy.kind === "tank") {
				ctx.fillStyle = token("--sq-cyan");
				ctx.beginPath();
				ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.strokeStyle = token("--sq-yellow");
				ctx.lineWidth = 3;
				const plates = frac > .66 ? 3 : frac > .33 ? 2 : frac > .08 ? 1 : 0;
				for (let p = 0; p < 3; p++) if (p < plates) ctx.strokeRect(-12 + p * 8, -8, 6, 12);
				else {
					ctx.save();
					ctx.translate(14 + p * 5, -16 - p * 4);
					ctx.rotate(.5 + p * .2);
					ctx.strokeRect(0, 0, 6, 4);
					ctx.restore();
				}
				bar(-14, -22, 28);
			} else if (enemy.kind === "swarm") {
				ctx.fillStyle = token("--sq-cyan");
				[
					[-12, 4],
					[0, -8],
					[12, 4]
				].forEach(([hx, hy], i) => {
					ctx.beginPath();
					ctx.ellipse(hx, hy, 5, 4, 0, 0, Math.PI * 2);
					ctx.fill();
					ctx.strokeStyle = token("--sq-white");
					ctx.lineWidth = 2;
					ctx.beginPath();
					ctx.moveTo(hx - 2, hy + 3);
					ctx.lineTo(hx - 5, hy + 9 + i % 2 * 2);
					ctx.moveTo(hx + 2, hy + 3);
					ctx.lineTo(hx + 5, hy + 8);
					ctx.stroke();
					ctx.fillStyle = token("--sq-ink");
					ctx.fillRect(hx - 5, hy - 10, 10, 2);
					ctx.fillStyle = token("--sq-green");
					ctx.fillRect(hx - 5, hy - 10, 10 * frac, 2);
					ctx.fillStyle = token("--sq-cyan");
				});
			} else {
				ctx.fillStyle = token("--sq-hot");
				ctx.beginPath();
				ctx.arc(0, 0, 16, 0, Math.PI * 2);
				ctx.fill();
				ctx.strokeStyle = token("--sq-yellow");
				ctx.lineWidth = 3;
				ctx.stroke();
				bar(-12, -24, 24);
			}
			ctx.restore();
		}
		if (state.lives < state.maxLives) {
			ctx.strokeStyle = token("--sq-hot");
			ctx.strokeRect(w * .4, h - 18, w * .2, 8);
		}
		ctx.restore();
	}
	(0, import_react.useEffect)(() => {
		pausedRef.current = paused;
	}, [paused]);
	(0, import_react.useEffect)(() => {
		const stop = startFrameLoop((dt, now) => api.current.tick(dt, now));
		const onKey = (e) => {
			if (e.key === "Escape") setRadial(null);
		};
		const onVis = () => {
			if (document.hidden) setPaused(true);
		};
		document.addEventListener("visibilitychange", onVis);
		window.addEventListener("keydown", onKey);
		return () => {
			stop();
			document.removeEventListener("visibilitychange", onVis);
			window.removeEventListener("keydown", onKey);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (quitSignal > 0) finish("quit");
	}, [quitSignal]);
	const s = sim.current;
	const r = run.current;
	const jammed = s.jamPad >= 0 && s.timeInWave < s.jamUntil;
	const boosted = Object.values(s.boostUntil).some((t) => t > s.timeInWave);
	const chip = pbChip(Math.round(s.score), r.elapsed, medalBook?.pbTimeline);
	const offers = affordableBuilds(s.scrap);
	const coach = !readCoach(player).overdrive && s.towers.length > 0;
	const beat = r.phase === "beat";
	function padPoint(i) {
		const pad = PADS[i] ?? PADS[0];
		const board = canvasRef.current?.parentElement?.getBoundingClientRect();
		const spot = clampRadial(board?.width || 360, board?.height || 280, pad.x, pad.y);
		return {
			left: `${spot.left}px`,
			top: `${spot.top}px`
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `sq-play sq-hold ${beat ? "is-beat" : ""}`,
		"data-qa": "hold-line",
		"data-scrap": s.scrap,
		"data-wave": s.wave,
		"data-bursts": r.pace.bursts,
		"data-beats": r.pace.beats,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-board-wrap sq-arena",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						className: "sq-board",
						onClick: () => setRadial(null)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-hud-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [
									"Wave ",
									Math.max(1, s.wave || 1),
									" / 8"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [s.lives, " lives"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [s.scrap, " scrap"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								"aria-label": "Overdrive pips",
								children: [s.pips, "/3"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-num",
								children: Math.round(s.score)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `sq-num sq-pb ${chip.tone}`,
								children: chip.text
							})
						]
					}),
					s.phase === "build" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-incoming",
						"data-qa": "incoming",
						children: incomingLine(Math.max(1, s.wave + 1))
					}) : null,
					r.banner && performance.now() < r.bannerUntil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-name-banner",
						children: r.banner
					}) : null,
					jammed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-jam",
						"data-qa": "jam",
						children: "JAM"
					}) : null,
					boosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-overdrive",
						"data-qa": "overdrive",
						children: "Overdrive"
					}) : null,
					s.empPads.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-incoming",
						"data-qa": "emp",
						children: "EMP warning"
					}) : null,
					PADS.map((pad, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-pad-on",
						style: {
							left: `${pad.x / 360 * 100}%`,
							top: `${pad.y / 480 * 100}%`
						},
						"aria-label": `Pad ${i + 1}`,
						onClick: (e) => {
							e.stopPropagation();
							if (sim.current.towers.find((t) => t.pad === i) && sim.current.pips > 0 && (run.current.phase === "beat" || sim.current.phase === "build")) sim.current = spendPip(sim.current, i);
							setRadial({ pad: i });
							bump();
						}
					}, `${pad.x}-${pad.y}`)),
					radial ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-radial",
						style: padPoint(radial.pad),
						"data-qa": "radial",
						onClick: (e) => e.stopPropagation(),
						children: sim.current.towers.some((t) => t.pad === radial.pad) ? (() => {
							const tower = sim.current.towers.find((t) => t.pad === radial.pad);
							const cost = towerPrice(tower.kind, tower.level + 1);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-bubble sq-press",
									disabled: sim.current.pips <= 0,
									onClick: () => {
										sim.current = spendPip(sim.current, radial.pad);
										bump();
									},
									children: "Overdrive"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "sq-bubble sq-press",
									disabled: tower.level >= 3 || sim.current.scrap < cost,
									onClick: () => {
										sim.current = upgradeTower(sim.current, radial.pad);
										setRadial(null);
										bump();
									},
									children: ["Upgrade ", cost]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-bubble sq-press",
									onClick: () => {
										sim.current = sellTower(sim.current, radial.pad);
										setRadial(null);
										bump();
									},
									children: "Sell 60%"
								})
							] });
						})() : offers.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "sq-bubble sq-press",
							disabled: !offer.on,
							onClick: () => {
								if (!offer.on) return;
								sim.current = placeTower(sim.current, radial.pad, offer.kind);
								setRadial(null);
								bump();
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-tower-label",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: offer.kind === "blaster" ? "Blaster" : offer.kind === "mortar" ? "Mortar" : "Frost" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: " · "
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sq-num",
										children: offer.cost
									})
								]
							})
						}, offer.kind))
					}) : null,
					coach ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-coach",
						onClick: () => {
							markCoach(player, "overdrive");
							bump();
						},
						children: "Tap a tower to Overdrive it"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UltButton, {
						hero,
						charge: r.charge,
						reduce,
						onFire: fireUlt
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-qwrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-qscroll",
					children: [
						r.phase === "ask" && version ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-qbar",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
									width: `${Math.max(0, r.qLeft / r.qBudget * 100)}%`,
									background: accent
								} }), gear?.id === "scope" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
									className: "sq-scope-tick",
									style: { left: "40%" }
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
								version,
								accent,
								hiddenChoices: r.hidden,
								assist: r.assist,
								onAnswer: (response) => answer(response, false)
							}),
							r.hintUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "sq-hint",
								children: version.hint
							}) : null
						] }) : null,
						r.phase === "wrong" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-why bad",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.why }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-mini sq-press",
									onClick: () => onShowCard(r.cardId, r.levelId),
									children: "Show card"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-gold sq-press",
									onClick: () => {
										afterHoldQuestion();
									},
									children: "Continue"
								})
							]
						}) : null,
						r.phase === "beat" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-command",
							"data-qa": "command",
							children: [
								performance.now() < r.whyUntil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "sq-why-strip",
									children: r.why
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "sq-kicker",
									children: s.phase === "build" ? `Build ${Math.max(0, Math.ceil(r.buildLeft))}s` : "Command window"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "sq-mini sq-press",
									"data-qa": "call-in",
									onClick: () => {
										run.current.step += 1;
										enterStep();
									},
									children: "Call in"
								})
							]
						}) : null
					]
				}), s.phase === "build" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press sq-send",
					"data-qa": "send-wave",
					onClick: sendWave,
					children: "Send Wave"
				}) : null]
			}),
			paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				onClick: () => setPaused(false),
				children: "Resume"
			}) : null
		]
	});
}
var TABS = [
	"hub",
	"map",
	"me"
];
function readKey(key) {
	try {
		return localStorage.getItem(key) || "";
	} catch {
		return "";
	}
}
function readList(key) {
	try {
		const parsed = JSON.parse(localStorage.getItem(key) || "[]");
		return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
	} catch {
		return [];
	}
}
function readLoadout() {
	try {
		const parsed = JSON.parse(localStorage.getItem("sq.v1.ui.loadout") || "null");
		if (parsed?.hero && parsed.main && parsed.backup) return parsed;
	} catch {}
	return null;
}
function GameApp() {
	const [booted, setBooted] = (0, import_react.useState)(false);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [profile, setProfile] = (0, import_react.useState)(() => loadProfile());
	const [records, setRecords] = (0, import_react.useState)([]);
	const [progress, setProgress] = (0, import_react.useState)([]);
	const [runs, setRuns] = (0, import_react.useState)([]);
	const [explains, setExplains] = (0, import_react.useState)([]);
	const [waiting, setWaiting] = (0, import_react.useState)(0);
	const [offline, setOffline] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("hub");
	const [coreClears, setCoreClears] = (0, import_react.useState)(() => readCoreClears());
	const [walkMul, setWalkMul] = (0, import_react.useState)(() => readWalkMul());
	const [screen, setScreen] = (0, import_react.useState)(() => {
		const saved = readBootPathRun();
		if (saved) return {
			name: "defend",
			mission: saved.mission,
			nonce: 1
		};
		return readCoreClears() === 0 ? {
			name: "defend",
			mission: 0,
			nonce: 1
		} : { name: "hub" };
	});
	const [stack, setStack] = (0, import_react.useState)([]);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [quitSignal, setQuitSignal] = (0, import_react.useState)(0);
	const [sheetQ, setSheetQ] = (0, import_react.useState)(emptyQueue());
	const [chest, setChest] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [bossBeat, setBossBeat] = (0, import_react.useState)(null);
	const [uiWorld, setUiWorld] = (0, import_react.useState)(() => readKey(UI_WORLD));
	const [briefed, setBriefed] = (0, import_react.useState)(() => readList(UI_BRIEFED));
	const [brief, setBrief] = (0, import_react.useState)(null);
	const [onLine, setOnLine] = (0, import_react.useState)(true);
	const scrollRef = (0, import_react.useRef)(null);
	const scrollMem = (0, import_react.useRef)([]);
	const prevScreen = (0, import_react.useRef)("hub");
	const [cloudOn, setCloudOn] = (0, import_react.useState)(false);
	const [lastSync, setLastSync] = (0, import_react.useState)("");
	const [syncMsg, setSyncMsg] = (0, import_react.useState)("");
	const [offlineDot, setOfflineDot] = (0, import_react.useState)(false);
	const [rejected, setRejected] = (0, import_react.useState)([]);
	const [planNotes, setPlanNotes] = (0, import_react.useState)([]);
	const serverRef = (0, import_react.useRef)(createServer());
	const syncing = (0, import_react.useRef)(false);
	const syncRef = (0, import_react.useRef)(() => {});
	const profileRef = (0, import_react.useRef)(profile);
	profileRef.current = profile;
	const runsRef = (0, import_react.useRef)(runs);
	runsRef.current = runs;
	const progressRef = (0, import_react.useRef)(progress);
	progressRef.current = progress;
	const screenRef = (0, import_react.useRef)(screen.name);
	screenRef.current = screen.name;
	const plans = (0, import_react.useMemo)(() => {
		const out = [];
		for (const record of records) {
			if (!record.valid) continue;
			const checked = validatePlan(record.plan);
			if (checked.ok && checked.plan) out.push(checked.plan);
		}
		return out;
	}, [records]);
	const defendPlans = (0, import_react.useMemo)(() => loadBundledPlans(plans), [plans]);
	const worldIds = plans.filter((p) => p.kind !== "review").map((p) => p.plan_id);
	const plan = plans.find((p) => p.plan_id === currentWorldId(uiWorld, profile.lastPlanId, worldIds)) ?? plans.find((p) => p.kind !== "review") ?? plans[0] ?? null;
	const sheet = sheetQ.current;
	(0, import_react.useEffect)(() => {
		let gone = false;
		const min = window.setTimeout(() => {
			if (!gone) setBooted(true);
		}, 900);
		(async () => {
			try {
				if (!localStorage.getItem("sq.v1.persisted")) {
					await navigator.storage?.persist?.();
					localStorage.setItem("sq.v1.persisted", "1");
				}
			} catch {}
			try {
				const json = await (await fetch("/plans/how-engines-work.v1.sq.json")).json();
				const checked = validatePlan(json);
				await putPlan({
					plan_id: json.plan_id || "invalid-plan",
					plan_version: json.plan_version || 0,
					plan: json,
					valid: checked.ok,
					errors: checked.errors
				});
			} catch {}
			try {
				const [nextPlans, nextRuns, nextExplains, count] = await Promise.all([
					listPlanRecords(),
					allRuns(),
					allExplains(),
					countOutbox()
				]);
				if (gone) return;
				setRecords(nextPlans);
				setRuns(nextRuns);
				setExplains(nextExplains);
				setWaiting(count);
				setRejected(await allRejected());
				setCloudOn(!!cloudSession());
				try {
					setPlanNotes(JSON.parse(localStorage.getItem("sq.v1.plannotes") || "[]"));
				} catch {
					setPlanNotes([]);
				}
				const rows = await everyProgress();
				setProgress(rows);
				const preferred = nextPlans.find((r) => r.valid && r.plan_id === loadProfile().lastPlanId) ?? nextPlans.find((r) => r.valid);
				if (preferred) serverRef.current = await loadServer(preferred.plan_id);
			} catch {}
			if (!gone) setLoaded(true);
			if ("serviceWorker" in navigator) {
				const warm = () => {
					if (!navigator.serviceWorker.controller) return;
					const urls = [...document.querySelectorAll("script[src], link[rel='stylesheet'], link[rel='modulepreload']")].map((el) => el instanceof HTMLScriptElement ? el.src : el instanceof HTMLLinkElement ? el.href : "").filter((url) => url.startsWith(location.origin));
					Promise.all(urls.map((url) => fetch(url).catch(() => void 0)));
				};
				navigator.serviceWorker.addEventListener("controllerchange", warm);
				navigator.serviceWorker.register("/sw.js").then((reg) => {
					if (reg.active) setOffline(true);
				}).catch(() => {});
				navigator.serviceWorker.ready.then((reg) => {
					if (reg.active) setOffline(true);
					warm();
				}).catch(() => {});
			}
		})();
		return () => {
			gone = true;
			window.clearTimeout(min);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		document.getElementById("sq-haptic")?.setAttribute("switch", "");
		const reduce = profile.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		document.body.dataset.reduce = reduce ? "1" : "0";
		setSoundEnabled(profile.sound);
	}, [profile.reduceMotion, profile.sound]);
	const openSheet = (0, import_react.useCallback)((item) => {
		setSheetQ((queue) => pushModal(queue, item));
	}, []);
	const shutSheet = (0, import_react.useCallback)(() => {
		setSheetQ((queue) => closeModal(queue));
	}, []);
	(0, import_react.useEffect)(() => {
		if (!sheet) return;
		const onKey = (event) => {
			if (event.key === "Escape") shutSheet();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [sheet, shutSheet]);
	(0, import_react.useEffect)(() => {
		if (!banner) return;
		const timer = window.setTimeout(() => setBanner(null), 6e3);
		return () => window.clearTimeout(timer);
	}, [banner]);
	const toastMsg = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast(null), 2200);
	}, []);
	const updateProfile = (0, import_react.useCallback)((next) => {
		setProfile(next);
		saveProfile(next);
	}, []);
	const tiers = (0, import_react.useMemo)(() => plan ? buildTiers(plan, progress, profile.bossesBeaten) : [], [
		plan,
		progress,
		profile.bossesBeaten
	]);
	const bossesNow = plan ? bossFlags(plan, profile.bossesBeaten) : [];
	const reviewRows = Object.entries(profile.reviews ?? {}).filter(([key]) => key.startsWith(`${plan?.plan_id}|`)).map(([key, slot]) => ({
		key,
		due: slot.due,
		levelId: key.split("|")[1] ?? "",
		title: key
	}));
	const upcoming = plan ? nextFromPlan(plan, tiers, bossesNow, reviewRows, todayISO()) : null;
	(0, import_react.useEffect)(() => {
		setOnLine(navigator.onLine);
		const up = () => setOnLine(true);
		const down = () => setOnLine(false);
		window.addEventListener("online", up);
		window.addEventListener("offline", down);
		return () => {
			window.removeEventListener("online", up);
			window.removeEventListener("offline", down);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const saved = readLoadout();
		if (!saved) return;
		setProfile((prev) => ({
			...prev,
			lastHero: saved.hero,
			lastMain: saved.main,
			lastBackup: saved.backup
		}));
	}, []);
	(0, import_react.useEffect)(() => {
		const prev = prevScreen.current;
		prevScreen.current = screen.name;
		if (prev !== "map" || screen.name === "map" || !plan) return;
		const unit = plan.units.find((item) => !profileRef.current.seenBeats[`${plan.plan_id}|${item.unit_id}`]);
		if (!unit) return;
		const key = `${plan.plan_id}|${unit.unit_id}`;
		updateProfile({
			...profileRef.current,
			seenBeats: {
				...profileRef.current.seenBeats,
				[key]: true
			}
		});
	}, [
		screen.name,
		plan,
		updateProfile
	]);
	(0, import_react.useEffect)(() => {
		if (screen.name !== "map" || !upcoming) return;
		const id = upcoming.kind === "boss" ? `sq-boss-${upcoming.unitId}` : `sq-node-${upcoming.levelId}`;
		const timer = window.setTimeout(() => {
			const el = document.getElementById(id);
			const chip = document.querySelector(".sq-map .sq-world-chip");
			if (!el || !chip) return;
			const rect = (el.querySelector(":scope > .sq-node") ?? el).getBoundingClientRect();
			const delta = mapScrollDelta(rect.top, rect.bottom, chip.getBoundingClientRect().top, window.innerHeight);
			if (delta) window.scrollBy(0, delta);
		}, 60);
		return () => window.clearTimeout(timer);
	}, [
		screen.name,
		upcoming?.kind,
		upcoming?.levelId,
		upcoming?.unitId
	]);
	const push = (next) => {
		scrollMem.current.push(window.scrollY);
		window.scrollTo(0, 0);
		setStack((s) => [...s, screen]);
		setScreen(next);
	};
	const back = () => {
		if (screen.name === "play" || screen.name === "quick") {
			openSheet({ type: "leave" });
			return;
		}
		const y = scrollMem.current.pop() ?? 0;
		setStack((s) => {
			const copy = s.slice();
			const prev = copy.pop();
			if (prev) setScreen(prev);
			else setScreen(tab === "map" ? { name: "map" } : tab === "me" ? { name: "profile" } : { name: "hub" });
			return copy;
		});
		window.requestAnimationFrame(() => window.scrollTo(0, y));
	};
	const goTab = (next) => {
		if (screen.name === "play" || screen.name === "quick") {
			openSheet({ type: "leave" });
			return;
		}
		scrollMem.current = [];
		window.scrollTo(0, 0);
		setTab(next);
		setStack([]);
		setSheetQ(emptyQueue());
		setBanner(null);
		setScreen(next === "map" ? { name: "map" } : next === "me" ? { name: "profile" } : { name: "hub" });
		blip("tap");
	};
	const touchServer = (0, import_react.useCallback)(() => {
		if (!plan) return;
		const copy = {
			history: serverRef.current.history.slice(),
			bags: { ...serverRef.current.bags },
			missLock: { ...serverRef.current.missLock },
			lastServed: { ...serverRef.current.lastServed },
			lastType: { ...serverRef.current.lastType }
		};
		saveServer(plan.plan_id, copy);
	}, [plan]);
	const finishRun = (0, import_react.useCallback)(async (draft, modeId, scope, reviewKeys) => {
		if (!plan) return;
		const runId = opId();
		const key = scopeKey(modeId, plan.plan_id, scope);
		const unit = scope.unitId ? findUnit(plan, scope.unitId) : scope.levelId ? findLevel(plan, scope.levelId)?.unit : void 0;
		const run = {
			run_id: runId,
			mode: modeId,
			plan_id: plan.plan_id,
			unit_id: unit?.unit_id ?? "",
			level_id: scope.levelId,
			scope_kind: scope.kind,
			scope_key: key,
			hero: profile.lastHero,
			main_perk: profile.lastMain,
			backup_perk: profile.lastBackup,
			result: draft.result,
			score: draft.score,
			accuracy: draft.accuracy,
			best_combo: draft.best_combo,
			damage: draft.damage,
			fastest_ms: draft.fastest_ms,
			duration_s: draft.duration_s,
			waves: draft.waves,
			xp: draft.result === "quit" ? 0 : Math.round(draft.xp * labMultiplier(profile.base?.lab ?? 0)),
			coins: draft.result === "quit" ? 0 : Math.round(draft.coins * (1 + (profile.gear?.id === "charm" ? gearStat("charm", profile.gear.rarity) : 0))),
			timeline: draft.timeline,
			missed: draft.missed,
			lives: draft.lives,
			towers: draft.towers,
			overdrives: draft.overdrives,
			leaks: draft.leaks,
			score_per_wave: draft.score_per_wave,
			answered: draft.answered,
			correct: draft.correct,
			waves_cleared: draft.waves_cleared,
			ts: (/* @__PURE__ */ new Date()).toISOString(),
			parries: draft.parries,
			hit_rate: draft.hit_rate,
			note: draft.note,
			picks: draft.picks,
			gear_id: profile.gear ? `${profile.gear.id}:${profile.gear.rarity}` : "",
			pace: draft.pace,
			breakdown: draft.breakdown,
			zoneReached: draft.zoneReached,
			hitsTaken: draft.hitsTaken,
			contractDone: draft.contractDone,
			fullClear: draft.fullClear,
			extracted: draft.extracted,
			bossSeconds: draft.bossSeconds,
			maxLives: draft.maxLives
		};
		if (draft.result !== "quit" && (modeId === "drop_zone" || modeId === "hold_the_line")) {
			const player = cloudUser() || "local";
			const slot = `${plan.plan_id}|${scope.levelId || scope.unitId || "world"}|${modeId}`;
			const rank = modeId === "drop_zone" ? dropMedal({
				result: draft.result,
				extracted: !!draft.extracted || !!draft.fullClear,
				fullClear: !!draft.fullClear,
				zone: draft.zoneReached ?? draft.waves,
				accuracy: draft.accuracy,
				hits: draft.hitsTaken ?? 0,
				contract: !!draft.contractDone
			}) : holdMedal({
				result: draft.result,
				lives: draft.lives,
				maxLives: draft.maxLives ?? draft.lives,
				accuracy: draft.accuracy,
				bossSeconds: draft.bossSeconds ?? 0
			});
			const prev = readMedals(player)[slot];
			run.medalRank = rank;
			run.pbNew = draft.score > (prev?.pb ?? 0);
			writeMedal(player, slot, {
				best: rank,
				pb: draft.score,
				pbTimeline: draft.timeline.map((row) => row.score)
			});
		}
		await saveRun(run);
		await pushOutbox(makeRun({
			run_id: runId,
			mode: modeId,
			plan_id: plan.plan_id,
			unit_id: run.unit_id,
			level_id: run.level_id,
			hero: run.hero,
			main_perk: run.main_perk,
			backup_perk: run.backup_perk,
			result: run.result,
			score: run.score,
			accuracy: run.accuracy,
			best_combo: run.best_combo,
			damage: run.damage,
			fastest_ms: run.fastest_ms,
			duration_s: run.duration_s,
			waves: run.waves,
			xp: run.xp,
			coins: run.coins
		}));
		let nextProgress = progress.slice();
		const touched = /* @__PURE__ */ new Set();
		for (const attempt of draft.attempts) {
			const keyP = `${attempt.level_id}|${attempt.check_id}`;
			let row = nextProgress.find((p) => p.level_id === attempt.level_id && p.check_id === attempt.check_id);
			if (!row) {
				row = {
					plan_id: plan.plan_id,
					unit_id: attempt.unit_id,
					level_id: attempt.level_id,
					check_id: attempt.check_id,
					attempts: []
				};
				nextProgress = [...nextProgress, row];
			}
			row.attempts = [...row.attempts, {
				correct: attempt.correct,
				ts: run.ts,
				version_id: attempt.version_id
			}];
			await saveProgress(row);
			await pushOutbox(makeAttempt({
				plan_id: plan.plan_id,
				plan_version: plan.plan_version,
				unit_id: attempt.unit_id,
				level_id: attempt.level_id,
				check_id: attempt.check_id,
				version_id: attempt.version_id,
				qtype: attempt.qtype,
				mode: modeId,
				correct: attempt.correct,
				ms: attempt.ms,
				confidence: attempt.confidence ?? 0,
				hint_used: attempt.hint_used,
				perk: profile.lastMain,
				run_id: runId
			}));
			touched.add(keyP);
		}
		let nextProfile = profile;
		if (draft.result === "win" && (modeId === "hold_the_line" || modeId === "boss_raid") && unit) {
			nextProfile = {
				...nextProfile,
				bossesBeaten: {
					...nextProfile.bossesBeaten,
					[`${plan.plan_id}|${unit.boss.boss_id}`]: true
				}
			};
			const unitIndex = plan.units.findIndex((u) => u.unit_id === unit.unit_id);
			const nextUnit = plan.units[unitIndex + 1];
			if (modeId === "boss_raid") setBossBeat({
				line: unit.boss.defeat_line,
				region: nextUnit ? nextUnit.region_name : ""
			});
			if (unitIndex === plan.units.length - 1 && !nextProfile.seenOutro[plan.plan_id]) nextProfile = {
				...nextProfile,
				seenOutro: {
					...nextProfile.seenOutro,
					[plan.plan_id]: true
				}
			};
		}
		if (draft.result !== "quit") {
			const granted = grantRewards(nextProfile, run.xp, run.coins, draft.result === "win", draft.answered, draft.correct, draft.result === "win" || draft.result === "done");
			nextProfile = granted.profile;
			if (granted.leveled) openSheet({
				type: "levelup",
				level: nextProfile.level,
				unlocks: granted.unlocks
			});
		}
		nextProfile = {
			...nextProfile,
			lastPlanId: plan.plan_id
		};
		setProgress(nextProgress);
		const oldTiers = buildTiers(plan, progress, profile.bossesBeaten);
		const newTiers = buildTiers(plan, nextProgress, nextProfile.bossesBeaten);
		for (let ui = 0; ui < plan.units.length; ui++) {
			const u = plan.units[ui];
			for (let li = 0; li < u.levels.length; li++) {
				const level = u.levels[li];
				if ((oldTiers[ui]?.[li] ?? 0) !== (newTiers[ui]?.[li] ?? 0)) {
					const attempts = level.checks.reduce((n, c) => n + (nextProgress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.length ?? 0), 0);
					const correct = level.checks.reduce((n, c) => n + (nextProgress.find((p) => p.level_id === level.level_id && p.check_id === c.check_id)?.attempts.filter((a) => a.correct).length ?? 0), 0);
					const tier = newTiers[ui][li];
					const today = todayISO();
					const reviewKey = `${plan.plan_id}|${level.level_id}`;
					if ((oldTiers[ui]?.[li] ?? 0) < 3 && tier >= 3 && !nextProfile.reviews?.[reviewKey]) nextProfile = {
						...nextProfile,
						reviews: {
							...nextProfile.reviews ?? {},
							[reviewKey]: scheduleSilver(today, intervalsOf(plan))
						}
					};
					const slot = nextProfile.reviews?.[reviewKey];
					await pushOutbox(makeMastery({
						plan_id: plan.plan_id,
						unit_id: u.unit_id,
						level_id: level.level_id,
						tier,
						stars: starsForTier(tier),
						accuracy: attempts ? correct / attempts : 0,
						attempts,
						last_played: today,
						next_review: slot?.due ?? addDays(today, intervalsOf(plan)[0] ?? 7)
					}));
				}
			}
		}
		if (reviewKeys?.length && draft.result !== "quit") {
			const today = todayISO();
			const reviews = { ...nextProfile.reviews ?? {} };
			for (const id of reviewKeys) {
				const slot = reviews[id];
				if (slot) reviews[id] = settleReview(slot, today, draft.accuracy);
			}
			const base = draft.accuracy >= .8 ? {
				...nextProfile.base,
				boostUntil: Date.now() + 36e5
			} : nextProfile.base;
			nextProfile = {
				...nextProfile,
				reviews,
				base
			};
		}
		if (draft.result !== "quit") {
			const prior = runs.filter((r) => r.scope_key === key && r.result !== "quit");
			const best = prior.reduce((m, r) => Math.max(m, r.score), -1);
			const newPb = prior.length > 0 && draft.score > best;
			const bossKey = unit ? `${plan.plan_id}|${unit.boss.boss_id}` : "";
			const rarity = chestForWin(modeId, draft.result, draft.accuracy, {
				newPb,
				bossFirstKill: modeId === "boss_raid" && draft.result === "win" && !profile.bossesBeaten[bossKey]
			});
			if (rarity) {
				const piece = rollGear(rarity, Math.floor(Math.random() * 5));
				if (!nextProfile.gear) {
					nextProfile = {
						...nextProfile,
						gear: piece
					};
					setChest({
						label: gearName(piece),
						duplicate: false,
						coins: 0,
						piece,
						held: false
					});
				} else {
					const taken = takeGear(nextProfile.gear, piece);
					if (taken.duplicate) {
						nextProfile = {
							...nextProfile,
							coins: nextProfile.coins + taken.coins
						};
						setChest({
							label: gearName(piece),
							duplicate: true,
							coins: taken.coins,
							piece,
							held: false
						});
					} else setChest({
						label: gearName(piece),
						duplicate: false,
						coins: 0,
						piece,
						held: true
					});
				}
			}
		}
		updateProfile(nextProfile);
		const freshRuns = [run, ...runs];
		setRuns(freshRuns);
		setWaiting(await countOutbox());
		setSheetQ(emptyQueue());
		setStack([]);
		setScreen({
			name: "results",
			run,
			review: !!reviewKeys?.length
		});
		window.setTimeout(() => syncRef.current(), 30);
	}, [
		plan,
		profile,
		progress,
		runs,
		updateProfile
	]);
	(0, import_react.useEffect)(() => {
		if (!loaded) return;
		let stop = false;
		const runSync = async () => {
			if (stop || syncing.current || screenRef.current === "play" || screenRef.current === "defend") return;
			if (!cloudSession()) return;
			syncing.current = true;
			try {
				const snap = profileRef.current;
				const result = await syncPhone(snap, runsRef.current.map((r) => ({
					mode: r.mode,
					score: r.score,
					result: r.result,
					ts: r.ts,
					plan_id: r.plan_id
				})), progressRef.current.map((row) => ({
					plan_id: row.plan_id,
					level_id: row.level_id,
					check_id: row.check_id,
					attempts: row.attempts
				})), {});
				if (stop || !result) return;
				setOfflineDot(result.offline);
				if (result.sessionCleared) {
					setCloudOn(false);
					setSyncMsg("Sign in again");
				} else setCloudOn(true);
				if (result.message) setSyncMsg(result.message);
				if (result.save === "conflict" && result.conflict) openSheet({
					type: "conflict",
					date: result.conflict.updatedAt,
					data: result.conflict.data
				});
				const xp = result.grades.reduce((n, g) => n + g.xp, 0);
				if (xp > 0) {
					const gained = addXp(profileRef.current, xp);
					updateProfile(gained.profile);
					if (gained.leveled) openSheet({
						type: "levelup",
						level: gained.profile.level,
						unlocks: gained.unlocks
					});
				}
				if (result.grades.length) setExplains(await allExplains());
				setRecords(await listPlanRecords());
				const notice = result.notices?.find((row) => row.kind === "new") ?? result.notices?.[0];
				if (notice) setBanner(notice);
				setWaiting(await countOutbox());
				setRejected(await allRejected());
				try {
					setPlanNotes(JSON.parse(localStorage.getItem("sq.v1.plannotes") || "[]"));
				} catch {
					setPlanNotes([]);
				}
				setLastSync((/* @__PURE__ */ new Date()).toLocaleTimeString());
			} catch {
				setOfflineDot(true);
			} finally {
				syncing.current = false;
			}
		};
		syncRef.current = () => void runSync();
		runSync();
		if (profileRef.current.totals.runs === 0 && profileRef.current.xp === 0 && profileRef.current.coins === 0 && cloudSession()) peekCloudSave().then((save) => {
			if (save.exists) openSheet({
				type: "restore",
				date: save.updatedAt,
				data: save.data
			});
		});
		const onOnline = () => void runSync();
		window.addEventListener("online", onOnline);
		const timer = window.setInterval(() => void runSync(), 6e5);
		return () => {
			stop = true;
			window.removeEventListener("online", onOnline);
			window.clearInterval(timer);
		};
	}, [loaded, updateProfile]);
	function saveLoadout(hero, main, backup) {
		localStorage.setItem(UI_LOADOUT, JSON.stringify({
			hero,
			main,
			backup
		}));
		updateProfile({
			...profileRef.current,
			lastHero: hero,
			lastMain: main,
			lastBackup: backup
		});
	}
	function chooseWorld(id) {
		const next = applyWorldTap({
			currentWorld: uiWorld || profileRef.current.lastPlanId,
			pendingIntro: "stale"
		}, id);
		setUiWorld(next.currentWorld);
		localStorage.setItem(UI_WORLD, next.currentWorld);
		updateProfile({
			...profileRef.current,
			lastPlanId: next.currentWorld
		});
		setSheetQ(emptyQueue());
	}
	function beginRun(modeId, scope, reviewKeys) {
		setQuitSignal(0);
		setBrief(null);
		setSheetQ(emptyQueue());
		scrollMem.current.push(window.scrollY);
		window.scrollTo(0, 0);
		setStack((s) => [...s, { name: "hub" }]);
		setScreen({
			name: "play",
			modeId,
			scope,
			reviewKeys
		});
	}
	function armBrief(levelId, entry, start) {
		if (!levelId || !shouldBrief(levelId, briefed, entry)) {
			start();
			return;
		}
		setBrief({
			levelId,
			index: 0,
			start
		});
	}
	function closeBrief(kind) {
		if (!brief) return;
		const next = markBriefed(brief.levelId, briefed);
		setBriefed(next);
		localStorage.setItem(UI_BRIEFED, JSON.stringify(next));
		const start = brief.start;
		setBrief(null);
		if (kind === "skip" || kind === "play") start();
	}
	function launch(target, modeId, entry) {
		if (!plan) return;
		if (modeId === "idle_base") {
			push({ name: "base" });
			return;
		}
		if (modeId === "boss_raid") {
			if (!bossAllowed(entry === "tile" ? "arcade" : entry === "next" ? "next" : "card", target.unitIndex, tiers, bossesNow)) {
				const block = blockingLevel(target.unitIndex, "boss", tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
				openSheet({
					type: "gate",
					unitIndex: block.unitIndex,
					levelIndex: block.levelIndex,
					title: block.title
				});
				return;
			}
			beginRun("boss_raid", {
				kind: "boss",
				unitId: target.unitId,
				levelId: ""
			});
			return;
		}
		if (modeId === "quick_check") {
			armBrief(target.levelId, entry, () => push({
				name: "quick",
				levelId: target.levelId
			}));
			return;
		}
		if (entry === "next" && target.kind === "review") {
			beginRun("drop_zone", {
				kind: "world",
				unitId: "",
				levelId: ""
			}, reviewRows.filter((row) => row.due <= todayISO()).map((row) => row.key));
			return;
		}
		if (entry === "next" && target.kind === "lap") {
			beginRun("drop_zone", {
				kind: "world",
				unitId: "",
				levelId: ""
			});
			return;
		}
		const scope = {
			kind: "level",
			unitId: target.unitId,
			levelId: target.levelId
		};
		armBrief(target.levelId, entry, () => beginRun(modeId, scope));
	}
	function openMore(id) {
		if (!readTaught().includes(id)) {
			setScreen({
				name: "teach",
				gameId: id
			});
			return;
		}
		if (upcoming) launch(upcoming, id, "tile");
	}
	function quitDefend() {
		clearPathRun();
		forgetBootPathRun();
		if (readCoreClears() >= 1) setScreen({ name: "hub" });
		else setScreen({
			name: "defend",
			mission: 0,
			nonce: Date.now()
		});
	}
	function nextDefend(summary) {
		if (summary.mission <= 0 || summary.result === "done") {
			setScreen({
				name: "defend",
				mission: 1,
				nonce: Date.now()
			});
			return;
		}
		if (summary.result === "loss") {
			setScreen({
				name: "defend",
				mission: summary.mission,
				nonce: Date.now()
			});
			return;
		}
		setScreen({
			name: "defend",
			mission: summary.mission + 1,
			nonce: Date.now()
		});
	}
	function settleDefend(summary) {
		clearPathRun();
		forgetBootPathRun();
		writeBestScore(summary.score);
		if (summary.mission > 0 && summary.result === "win") {
			const next = readCoreClears() + 1;
			writeCoreClears(next);
			setCoreClears(next);
		}
		const first = summary.attempts[0]?.card;
		const planId = first?.packId || plan?.plan_id || "how-engines-work";
		const unitId = first?.unitId || plan?.units[0]?.unit_id || "u1";
		const levelId = first?.levelId || plan?.units[0]?.levels[0]?.level_id || "u1-l1";
		const xp = summary.result === "win" ? 12 : 4;
		const coins = summary.result === "win" ? 8 : 2;
		const runId = opId();
		const result = summary.result === "done" ? "done" : summary.result;
		(async () => {
			for (const attempt of summary.attempts) {
				await pushOutbox(makeAttempt({
					plan_id: attempt.card.packId,
					plan_version: plan?.plan_version || 1,
					unit_id: attempt.card.unitId,
					level_id: attempt.card.levelId,
					check_id: attempt.card.checkId,
					version_id: attempt.card.id,
					qtype: attempt.card.version.type,
					mode: "path_defend",
					correct: attempt.correct,
					ms: Math.round(attempt.ms),
					confidence: 0,
					hint_used: false,
					perk: profileRef.current.lastMain,
					run_id: runId
				}));
				const attempts = [...(await getProgress(attempt.card.packId, attempt.card.levelId, attempt.card.checkId))?.attempts ?? [], {
					correct: attempt.correct,
					ts: (/* @__PURE__ */ new Date()).toISOString(),
					version_id: attempt.card.id
				}];
				await saveProgress({
					plan_id: attempt.card.packId,
					unit_id: attempt.card.unitId,
					level_id: attempt.card.levelId,
					check_id: attempt.card.checkId,
					attempts
				});
			}
			await pushOutbox(makeRun({
				run_id: runId,
				mode: "path_defend",
				plan_id: planId,
				unit_id: unitId,
				level_id: levelId,
				hero: profileRef.current.lastHero,
				main_perk: profileRef.current.lastMain,
				backup_perk: profileRef.current.lastBackup,
				result,
				score: summary.score,
				accuracy: summary.accuracy,
				best_combo: summary.correct,
				damage: summary.score,
				fastest_ms: Math.round(summary.attempts.reduce((best, item) => item.correct ? Math.min(best, item.ms) : best, 99999)),
				duration_s: Math.round((summary.pace.qMs + summary.pace.gameMs) / 1e3),
				waves: summary.waves,
				xp,
				coins
			}));
			await saveRun({
				run_id: runId,
				mode: "path_defend",
				plan_id: planId,
				unit_id: unitId,
				level_id: levelId,
				scope_kind: "level",
				scope_key: `${planId}|path|${summary.mission}`,
				hero: profileRef.current.lastHero,
				main_perk: profileRef.current.lastMain,
				backup_perk: profileRef.current.lastBackup,
				result,
				score: summary.score,
				accuracy: summary.accuracy,
				best_combo: summary.correct,
				damage: summary.score,
				fastest_ms: Math.round(summary.attempts[0]?.ms ?? 0),
				duration_s: Math.round((summary.pace.qMs + summary.pace.gameMs) / 1e3),
				waves: summary.waves,
				xp,
				coins,
				timeline: [{
					t: 0,
					score: summary.score
				}],
				missed: [],
				lives: summary.hearts,
				towers: 1,
				overdrives: 0,
				leaks: summary.leaks,
				score_per_wave: [],
				answered: summary.asked,
				correct: summary.correct,
				waves_cleared: summary.waves,
				ts: (/* @__PURE__ */ new Date()).toISOString(),
				pace: summary.pace,
				medalRank: summary.medal
			});
			const gained = grantRewards(profileRef.current, xp, coins, summary.result === "win", summary.asked, summary.correct, summary.result === "win");
			updateProfile(gained.profile);
		})();
	}
	if (!booted) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sq-splash",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: "/icon-512.png",
			alt: "",
			width: 168,
			height: 168
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "sq-wordmark",
			children: "Side Quest"
		})]
	});
	const listing = arcadeListing(coreClears);
	const immersive = screen.name === "play" || screen.name === "quick" || screen.name === "defend";
	const showTabs = coreClears >= 1 && !immersive;
	const inMatch = screen.name === "play" || screen.name === "quick";
	const accent = plan ? accentOf(plan) : accentHex("ember");
	const picker = worldPicker(plans.map((world) => ({
		plan: world,
		stars: tierGrid(world, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(world, profile.bossesBeaten)).flat().reduce((n, t) => n + starsForTier(t), 0),
		lastPlayed: runs.find((r) => r.plan_id === world.plan_id)?.ts ?? world.created_at
	})));
	const rootTab = screen.name === "hub" || screen.name === "map" || screen.name === "profile";
	const showBack = !immersive && !rootTab;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sq-app ${inMatch ? "in-match" : ""} ${screen.name === "defend" ? "is-defend" : ""} ${showTabs ? "has-tabs" : ""} ${showBack ? "pushed" : ""}`,
		onPointerDown: () => unlockSound(),
		style: { ["--accent"]: accent },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				id: "sq-haptic-label",
				htmlFor: "sq-haptic",
				className: "sq-haptic-label",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "sq-haptic",
				type: "checkbox",
				"aria-hidden": "true",
				tabIndex: -1
			}),
			showBack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-back sq-press",
				onClick: back,
				children: "Back"
			}) : null,
			inMatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-back sq-press sq-back-match",
				onClick: () => openSheet({ type: "leave" }),
				children: "Quit"
			}) : null,
			banner && screen.name !== "play" && screen.name !== "defend" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-banner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: banner.kind === "updated" ? `Updated to v${banner.version}` : `New world unlocked: ${banner.title}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press",
					onClick: () => {
						const id = banner.planId;
						setBanner(null);
						chooseWorld(id);
						setTab("hub");
						setScreen({ name: "hub" });
					},
					children: "Play"
				})]
			}) : null,
			screen.name === "hub" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "sq-screen sq-scroll sq-hub",
				ref: scrollRef,
				"data-qa": "arcade",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Arcade" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "sq-gold sq-press sq-arcade-next",
						"data-qa": "play-next",
						onClick: () => setScreen({
							name: "defend",
							mission: coreClears + 1,
							nonce: Date.now()
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Play Next" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: listing.play.title }),
							coreClears >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								"data-qa": "mission-ready",
								children: [
									"Mission ",
									coreClears + 1,
									" ready"
								]
							}) : null,
							readBestScore() > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								"data-qa": "best-score",
								children: ["Best ", readBestScore()]
							}) : null,
							coreClears >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "sq-arcade-still",
								viewBox: "0 0 64 80",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M40 4c3 10-2 14 2 24s-2 16 2 26-2 14 2 22",
										fill: "none",
										stroke: "var(--sq-ink)",
										strokeWidth: "8",
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M40 4c3 10-2 14 2 24s-2 16 2 26-2 14 2 22",
										fill: "none",
										stroke: "var(--sq-sand)",
										strokeWidth: "4",
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "8",
										y: "28",
										width: "16",
										height: "20",
										rx: "3",
										fill: "var(--sq-teal)",
										stroke: "var(--sq-ink)",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "36",
										y: "58",
										width: "6",
										height: "16",
										rx: "2",
										fill: "var(--sq-sand)",
										stroke: "var(--sq-ink)",
										strokeWidth: "2"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M42 60h14l-6 8H42z",
										fill: "var(--sq-yellow)",
										stroke: "var(--sq-ink)",
										strokeWidth: "2"
									})
								]
							}) : null
						]
					}),
					listing.more.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-more-games",
						"data-qa": "more-games",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "More games" }), listing.more.map((game) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-mini sq-press",
							onClick: () => openMore(game.id),
							children: game.title
						}, game.id))]
					}) : null
				]
			}) : null,
			plan && screen.name === "map" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
				plan,
				tiers,
				bosses: profile.bossesBeaten,
				onLevel: (id) => openSheet({
					type: "level",
					levelId: id,
					modeId: findLevel(plan, id)?.level.mode_hints?.[0] || "drop_zone"
				}),
				onBoss: (unitId) => {
					const unitIndex = plan.units.findIndex((unit) => unit.unit_id === unitId);
					if (bossAllowed("map", unitIndex, tiers, bossesNow)) {
						const target = upcoming ? {
							...upcoming,
							unitId,
							unitIndex,
							kind: "boss",
							modeId: "boss_raid",
							levelId: plan.units[unitIndex]?.levels[0]?.level_id ?? ""
						} : null;
						if (target) launch(target, "boss_raid", "tile");
						return;
					}
					const block = blockingLevel(unitIndex, "boss", tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
					openSheet({
						type: "gate",
						unitIndex: block.unitIndex,
						levelIndex: block.levelIndex,
						title: block.title
					});
				},
				onLocked: (unitIndex, levelIndex) => {
					const block = blockingLevel(unitIndex, levelIndex, tiers, plan.units.map((unit) => unit.levels.map((level) => level.title)));
					openSheet({
						type: "gate",
						unitIndex: block.unitIndex,
						levelIndex: block.levelIndex,
						title: block.title
					});
				},
				due: new Set(Object.entries(profile.reviews ?? {}).filter(([key, slot]) => key.startsWith(`${plan.plan_id}|`) && slot.due <= todayISO()).map(([key]) => key.split("|")[1] ?? "")),
				intro: (() => {
					const unit = plan.units.find((item) => !profile.seenBeats[`${plan.plan_id}|${item.unit_id}`]);
					return unit ? {
						unitId: unit.unit_id,
						text: unit.story_beat
					} : null;
				})(),
				onOpenWorlds: () => openSheet({ type: "world" }),
				pulseId: upcoming?.kind === "boss" ? `boss:${upcoming.unitId}` : upcoming?.levelId ?? ""
			}) : null,
			plan && screen.name === "level" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelSheet, {
				plan,
				levelId: screen.levelId,
				tiers,
				bosses: profile.bossesBeaten,
				progress,
				onLearn: () => push({
					name: "learn",
					levelId: screen.levelId,
					index: 0
				}),
				onQuick: () => push({
					name: "quick",
					levelId: screen.levelId
				}),
				onMode: (modeId) => {
					const found = findLevel(plan, screen.levelId);
					if (!found) return;
					const mode = modeById(modeId);
					const scope = modeId === "hold_the_line" ? {
						kind: "unit",
						unitId: found.unit.unit_id,
						levelId: ""
					} : {
						kind: "level",
						unitId: found.unit.unit_id,
						levelId: found.level.level_id
					};
					if (mode && !mode.scopes.includes(scope.kind) && !mode.scopes.includes("level")) return;
					push({
						name: "loadout",
						modeId,
						scope
					});
				}
			}) : null,
			plan && screen.name === "learn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Learn, {
				plan,
				levelId: screen.levelId,
				index: screen.index,
				onIndex: (index) => setScreen({
					name: "learn",
					levelId: screen.levelId,
					index
				})
			}) : null,
			plan && screen.name === "scope" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopePick, {
				plan,
				modeId: screen.modeId,
				tiers,
				bosses: profile.bossesBeaten,
				onPick: (scope) => push({
					name: "loadout",
					modeId: screen.modeId,
					scope
				})
			}) : null,
			plan && screen.name === "boss" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossSheet, {
				plan,
				unitId: screen.unitId,
				open: isBossOpen(plan.units.findIndex((u) => u.unit_id === screen.unitId), tiers, bossFlags(plan, profile.bossesBeaten)),
				onLine: () => {
					const unit = findUnit(plan, screen.unitId);
					if (!unit) return;
					push({
						name: "loadout",
						modeId: "hold_the_line",
						scope: {
							kind: "unit",
							unitId: unit.unit_id,
							levelId: ""
						}
					});
				},
				onRaid: () => {
					const unit = findUnit(plan, screen.unitId);
					if (!unit) return;
					push({
						name: "loadout",
						modeId: "boss_raid",
						scope: {
							kind: "boss",
							unitId: unit.unit_id,
							levelId: ""
						}
					});
				}
			}) : null,
			plan && screen.name === "loadout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Loadout, {
				profile,
				modeId: screen.modeId,
				onChange: (hero, main, backup) => updateProfile({
					...profile,
					lastHero: hero,
					lastMain: main,
					lastBackup: backup
				}),
				onDrop: () => {
					if (profile.lastMain === profile.lastBackup) {
						toastMsg("Pick two different perks.");
						return;
					}
					push({
						name: "play",
						modeId: screen.modeId,
						scope: screen.scope
					});
				}
			}) : null,
			plan && screen.name === "play" && screen.modeId === "drop_zone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropZone, {
				plan,
				scope: screen.scope,
				hero: profile.lastHero,
				main: profile.lastMain,
				backup: profile.lastBackup,
				server: serverRef.current,
				onServer: touchServer,
				ghost: ghostLine(runs, scopeKey("drop_zone", plan.plan_id, screen.scope)),
				quitSignal,
				haptics: profile.haptics,
				reduce: profile.reduceMotion,
				onShowCard: (cardId, levelId) => {
					const card = findCard(plan, cardId);
					if (card) openSheet({
						type: "card",
						card,
						levelId
					});
				},
				onFinish: (draft) => void finishRun(draft, "drop_zone", screen.scope, screen.reviewKeys),
				bonusHealth: combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).health,
				bonusSeconds: combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).seconds,
				bonusFifty: combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).fifty,
				forge: Math.min(5, profile.base?.forge ?? 0),
				booster: combatMods(profile.gear, 0, 0).booster,
				clockSeconds: screen.reviewKeys?.length ? 120 : 180,
				levelFilter: screen.reviewKeys?.filter((key) => key.startsWith(`${plan.plan_id}|`)).map((key) => key.split("|")[1] ?? "").filter(Boolean),
				gear: profile.gear,
				player: cloudUser() || "local"
			}) : null,
			plan && screen.name === "play" && screen.modeId === "hold_the_line" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HoldLine, {
				plan,
				scope: screen.scope,
				hero: profile.lastHero,
				main: profile.lastMain,
				backup: profile.lastBackup,
				server: serverRef.current,
				onServer: touchServer,
				quitSignal,
				haptics: profile.haptics,
				reduce: profile.reduceMotion,
				onShowCard: (cardId) => {
					const card = findCard(plan, cardId);
					if (card) openSheet({
						type: "card",
						card,
						levelId: ""
					});
				},
				onFinish: (draft) => void finishRun(draft, "hold_the_line", screen.scope),
				gear: profile.gear,
				player: cloudUser() || "local"
			}) : null,
			plan && screen.name === "play" && screen.modeId === "boss_raid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossRaid, {
				plan,
				scope: screen.scope,
				hero: profile.lastHero,
				main: profile.lastMain,
				backup: profile.lastBackup,
				server: serverRef.current,
				onServer: touchServer,
				quitSignal,
				haptics: profile.haptics,
				reduce: profile.reduceMotion,
				bonusHealth: combatMods(profile.gear, profile.base?.forge ?? 0, profile.base?.arena ?? 0).health,
				bonusSeconds: combatMods(profile.gear, 0, 0).seconds,
				forge: Math.min(5, profile.base?.forge ?? 0),
				booster: combatMods(profile.gear, 0, 0).booster,
				onShowCard: (cardId, levelId) => {
					const card = findCard(plan, cardId);
					if (card) openSheet({
						type: "card",
						card,
						levelId
					});
				},
				onFinish: (draft) => void finishRun(draft, "boss_raid", screen.scope)
			}) : null,
			plan && screen.name === "play" && screen.modeId === "pickem" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pickem, {
				plan,
				scope: screen.scope,
				coins: profile.coins,
				quitSignal,
				server: serverRef.current,
				onServer: touchServer,
				onFinish: (draft) => void finishRun(draft, "pickem", screen.scope)
			}) : null,
			screen.name === "base" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdleBase, {
				plans: plans.filter((p) => p.kind !== "review"),
				tierSum: plans.filter((p) => p.kind !== "review").reduce((n, world) => n + tierSum([tierGrid(world, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(world, profile.bossesBeaten))]), 0),
				base: profile.base,
				coins: profile.coins,
				boosted: profile.base.boostUntil > Date.now(),
				reduce: profile.reduceMotion,
				server: serverRef.current,
				onServer: touchServer,
				onChange: (next, delta) => {
					const coins = Math.max(0, profile.coins + delta);
					if (delta < 0 && profile.coins + delta < 0) return;
					updateProfile({
						...profile,
						base: next,
						coins
					});
				}
			}) : null,
			plan && screen.name === "results" && upcoming ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {
				plan,
				run: screen.run,
				runs,
				action: resultsAction(upcoming, screen.review === true),
				chest,
				beat: bossBeat,
				reduce: profile.reduceMotion,
				onNext: () => {
					setBossBeat(null);
					setChest(null);
					launch(upcoming, upcoming.kind === "boss" ? "boss_raid" : upcoming.modeId, "next");
				},
				onAgain: () => {
					setChest(null);
					beginRun(screen.run.mode, scopeFromRun(screen.run), screen.review ? reviewRows.filter((row) => row.due <= todayISO()).map((row) => row.key) : void 0);
				},
				onMap: () => goTab("map"),
				onEquip: () => {
					if (chest?.piece) {
						updateProfile({
							...profile,
							gear: chest.piece
						});
						setChest({
							...chest,
							held: false
						});
					}
				}
			}) : null,
			plan && screen.name === "quick" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickCheck, {
				plan,
				levelId: screen.levelId,
				server: serverRef.current,
				onServer: touchServer,
				haptics: profile.haptics,
				perk: profile.lastMain,
				onDone: (correct, total) => {
					const found = findLevel(plan, screen.levelId);
					finishRun({
						result: "done",
						score: correct,
						accuracy: total ? correct / total : 0,
						best_combo: 0,
						damage: 0,
						fastest_ms: 0,
						duration_s: 0,
						waves: 0,
						timeline: [],
						missed: [],
						lives: 0,
						towers: 0,
						overdrives: 0,
						leaks: 0,
						score_per_wave: [],
						answered: total,
						correct,
						waves_cleared: 0,
						xp: correct * 10,
						coins: 0,
						attempts: []
					}, "quick_check", {
						kind: "level",
						unitId: found?.unit.unit_id ?? "",
						levelId: screen.levelId
					});
				},
				onProgress: async (row, tierChanged) => {
					await saveProgress(row);
					setProgress((list) => {
						return [...list.filter((p) => !(p.level_id === row.level_id && p.check_id === row.check_id)), row];
					});
					if (tierChanged) setWaiting(await countOutbox());
				},
				onExplain: async (event) => {
					await saveExplain(event);
					await pushOutbox(event);
					setExplains((list) => [event, ...list]);
					setWaiting(await countOutbox());
				},
				bosses: profile.bossesBeaten,
				progress
			}) : null,
			screen.name === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileScreen, {
				plan,
				profile,
				runs,
				explains,
				waiting,
				tiers,
				onGear: () => openSheet({ type: "loadout" }),
				onBase: () => push({ name: "base" }),
				onTools: () => push({ name: "settings" }),
				onCloud: () => push({ name: "cloud" })
			}) : null,
			screen.name === "cloud" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudPanel, {
				lastSync,
				syncMsg,
				onSync: () => syncRef.current(),
				onRefresh: async () => {
					setProfile(loadProfile());
					setRuns(await allRuns());
					setProgress(await everyProgress());
					setExplains(await allExplains());
					setWaiting(await countOutbox());
					setCloudOn(!!cloudSession());
				}
			}) : null,
			screen.name === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
				profile,
				records,
				offline,
				cloudOn,
				lastSync,
				syncMsg,
				offlineDot,
				rejected,
				notes: planNotes,
				walkMul,
				onWalk: (mul) => setWalkMul(writeWalkMul(mul)),
				onChange: updateProfile,
				onReset: async () => {
					await clearGameData();
					clearLocalKeys();
					window.location.reload();
				},
				onConnect: async (url, pin) => {
					const res = await connectCloud(url, pin);
					setCloudOn(res.ok);
					setSyncMsg(res.ok ? "" : res.message);
					if (res.ok) syncRef.current();
					return res;
				},
				onSignOut: async () => {
					await signOutCloud();
					setCloudOn(false);
					setSyncMsg("");
				},
				onSync: () => syncRef.current(),
				onCloud: () => push({ name: "cloud" }),
				onRefresh: async () => {
					setProfile(loadProfile());
					setRuns(await allRuns());
					setProgress(await everyProgress());
					setExplains(await allExplains());
					setWaiting(await countOutbox());
					setCloudOn(!!cloudSession());
				},
				onImport: async (file) => {
					const name = file.name;
					if (file.size > 409600) {
						toastMsg("That file is over 400 KB.");
						return;
					}
					let parsed;
					try {
						parsed = JSON.parse(await file.text());
					} catch {
						toastMsg("This plan cannot be played.");
						return;
					}
					const id = parsed && typeof parsed === "object" && "plan_id" in parsed ? String(parsed.plan_id) : "";
					const existing = records.find((r) => r.plan_id === id);
					const decision = decidePlanUpdate(name, file.size, parsed, existing ? {
						plan_version: existing.plan_version,
						plan: existing.plan
					} : null);
					if (!decision.ok) {
						toastMsg(decision.errors.length ? `${decision.message} ${decision.errors.slice(0, 3).join(" ")}` : decision.message);
						return;
					}
					if (decision.action === "noop") {
						toastMsg(decision.message);
						return;
					}
					await putPlan({
						plan_id: decision.plan.plan_id,
						plan_version: decision.plan.plan_version,
						plan: decision.plan,
						valid: true,
						errors: []
					});
					setRecords(await listPlanRecords());
					setBanner({
						kind: !!existing ? "updated" : "new",
						title: decision.plan.title,
						version: decision.plan.plan_version,
						planId: decision.plan.plan_id
					});
				}
			}) : null,
			screen.name === "defend" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PathDefend, {
				mission: screen.mission,
				plans: defendPlans,
				haptics: profile.haptics,
				reduce: profile.reduceMotion,
				walkMul,
				onWalk: (mul) => setWalkMul(writeWalkMul(mul)),
				onSettled: settleDefend,
				onNext: nextDefend,
				onAgain: () => {
					if (screen.name === "defend") setScreen({
						name: "defend",
						mission: Math.max(1, screen.mission),
						nonce: Date.now()
					});
				},
				onQuit: () => openSheet({ type: "leave" }),
				paused: sheet?.type === "leave",
				onMap: () => {
					if (readCoreClears() < 1) return;
					setTab("map");
					setScreen({ name: "map" });
				}
			}, screen.nonce) : null,
			screen.name === "teach" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "sq-screen",
				"data-qa": "teach",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: gameById(screen.gameId)?.title ?? "Game" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: gameById(screen.gameId)?.teach }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-gold sq-press",
						onClick: () => {
							markTaught(screen.name === "teach" ? screen.gameId : "");
							const id = screen.name === "teach" ? screen.gameId : "";
							if (upcoming && id) launch(upcoming, id, "tile");
						},
						children: "Play"
					})
				]
			}) : null,
			showTabs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "sq-tabs",
				children: TABS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: tab === id ? "on" : "",
					onClick: () => goTab(id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						name: id === "hub" ? "compass" : id === "map" ? "map" : "crown",
						size: 22
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: id === "hub" ? "Arcade" : id === "map" ? "Map" : "Me" })]
				}, id))
			}) : null,
			toast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-toast",
				children: toast
			}) : null,
			sheet && openCount(sheetQ) === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHost, { sheet }) : null,
			brief && plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BriefingOverlay, {
				plan,
				level: findLevel(plan, brief.levelId)?.level ?? plan.units[0].levels[0],
				index: brief.index,
				onIndex: (index) => setBrief({
					...brief,
					index
				}),
				onSkip: () => closeBrief("skip"),
				onPlay: () => closeBrief("play")
			}) : null
		]
	});
	function SheetHost({ sheet: item }) {
		if (!plan) return null;
		if (item.type === "world") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "sq-sheet sq-sheet-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-x sq-press",
						"aria-label": "Close",
						onClick: shutSheet,
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Worlds" }),
					picker.filter((world) => plans.find((p) => p.plan_id === world.plan_id)?.kind !== "review").map((world) => {
						const full = plans.find((p) => p.plan_id === world.plan_id);
						const grid = full ? tierGrid(full, progress.filter((row) => row.plan_id === world.plan_id), bossFlags(full, profile.bossesBeaten)) : [];
						const cleared = grid.flat().filter((tier) => tier >= 2).length;
						const total = grid.flat().length;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "sq-world sq-press",
							onClick: () => chooseWorld(world.plan_id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								name: world.emblem,
								size: 42
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-plate",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: world.title }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: world.tagline }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sq-num",
										children: [
											cleared,
											" / ",
											total,
											" cleared"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarsRow, { stars: Math.min(3, world.stars) }),
									full ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: full.story.intro }) : null,
									world.reviews.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: review.title }, review.plan_id))
								]
							})]
						}, world.plan_id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: shutSheet,
						children: "Close"
					})
				]
			})
		});
		if (item.type === "level") {
			const found = findLevel(plan, item.levelId);
			if (!found) return null;
			const ui = plan.units.findIndex((unit) => unit.unit_id === found.unit.unit_id);
			const li = found.unit.levels.findIndex((level) => level.level_id === item.levelId);
			const target = {
				...upcoming,
				kind: "level",
				unitId: found.unit.unit_id,
				unitIndex: ui,
				levelId: item.levelId,
				levelIndex: li,
				title: found.level.title,
				modeId: item.modeId,
				modeLabel: modeById(item.modeId)?.name ?? "Drop Zone"
			};
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				onClick: (e) => {
					if (e.target === e.currentTarget) shutSheet();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelCard, {
					level: found.level,
					stars: starsForTier(tiers[ui]?.[li] ?? 0),
					strengths: found.level.checks.map((check) => ({
						concept: check.concept,
						strength: checkStrength(progress.find((row) => row.level_id === item.levelId && row.check_id === check.check_id)?.attempts ?? [])
					})),
					modeId: item.modeId,
					modes: MODES$1.filter((mode) => mode.status === "ready" && mode.scopes.includes("level") && mode.id !== "boss_raid").map((mode) => ({
						id: mode.id,
						name: mode.name
					})),
					onMode: (id) => setSheetQ({
						current: {
							...item,
							modeId: id
						},
						rest: sheetQ.rest
					}),
					onPlay: () => {
						shutSheet();
						launch(target, item.modeId === "boss_raid" ? "boss_raid" : item.modeId, "card");
					},
					onBrief: () => {
						shutSheet();
						const scope = {
							kind: "level",
							unitId: found.unit.unit_id,
							levelId: item.levelId
						};
						const modeId = item.modeId === "boss_raid" || item.modeId === "idle_base" ? "drop_zone" : item.modeId;
						setBrief({
							levelId: item.levelId,
							index: 0,
							start: () => beginRun(modeId, scope)
						});
					},
					onGear: () => setSheetQ({
						current: { type: "loadout" },
						rest: sheetQ.rest
					}),
					gear: profile.gear ? gearName(profile.gear) : "Gear",
					onClose: shutSheet
				})
			});
		}
		if (item.type === "gate") {
			const unit = plan.units[item.unitIndex];
			const level = unit?.levels[item.levelIndex];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-modal",
				onClick: (e) => {
					if (e.target === e.currentTarget) shutSheet();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossGate, {
					title: item.title,
					onClose: shutSheet,
					onPlay: () => {
						shutSheet();
						if (!level || !unit) return;
						launch({
							kind: "level",
							planId: plan.plan_id,
							unitId: unit.unit_id,
							unitIndex: item.unitIndex,
							levelId: level.level_id,
							levelIndex: item.levelIndex,
							title: level.title,
							modeId: level.mode_hints?.[0] || "drop_zone",
							modeLabel: "Drop Zone",
							progressText: "",
							progress: 0,
							stars: 0,
							due: false,
							bossName: unit.boss.name,
							regionName: unit.region_name
						}, level.mode_hints?.[0] || "drop_zone", "card");
					}
				})
			});
		}
		if (item.type === "loadout") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadoutSheet, {
				hero: profile.lastHero,
				main: profile.lastMain,
				backup: profile.lastBackup,
				level: profile.level,
				gear: profile.gear,
				onChange: saveLoadout,
				onClose: shutSheet
			})
		});
		if (item.type === "leave") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card sq-sheet-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-x sq-press",
						"aria-label": "Close",
						onClick: shutSheet,
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Leave this run?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Answered checks stay. This run gives no rewards." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: shutSheet,
						children: "Stay"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: () => {
							shutSheet();
							if (screen.name === "defend") {
								quitDefend();
								return;
							}
							if (screen.name === "quick" && plan) {
								const found = findLevel(plan, screen.levelId);
								finishRun({
									result: "quit",
									score: 0,
									accuracy: 0,
									best_combo: 0,
									damage: 0,
									fastest_ms: 0,
									duration_s: 0,
									waves: 0,
									timeline: [],
									missed: [],
									lives: 0,
									towers: 0,
									overdrives: 0,
									leaks: 0,
									score_per_wave: [],
									answered: 0,
									correct: 0,
									waves_cleared: 0,
									xp: 0,
									coins: 0,
									attempts: []
								}, "quick_check", {
									kind: "level",
									unitId: found?.unit.unit_id ?? "",
									levelId: screen.levelId
								});
								return;
							}
							setQuitSignal((n) => n + 1);
						},
						children: "Leave"
					})
				]
			})
		});
		if (item.type === "conflict") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card sq-sheet-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-x sq-press",
						"aria-label": "Close",
						onClick: shutSheet,
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
						"Another device saved progress on ",
						item.date ? new Date(item.date).toLocaleString() : "another day",
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: () => {
							forcePhoneSave(profile, runs.map((r) => ({
								mode: r.mode,
								score: r.score,
								result: r.result,
								ts: r.ts,
								plan_id: r.plan_id
							})), progress.map((row) => ({
								plan_id: row.plan_id,
								level_id: row.level_id,
								check_id: row.check_id,
								attempts: row.attempts
							})), {}).then(() => shutSheet());
						},
						children: "Keep this phone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: () => {
							applyCloudCopy(item.data).then((ok) => {
								if (ok) window.location.reload();
							});
						},
						children: "Use cloud copy"
					})
				]
			})
		});
		if (item.type === "restore") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card sq-sheet-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-x sq-press",
						"aria-label": "Close",
						onClick: shutSheet,
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Restore" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"A cloud save from ",
						item.date ? new Date(item.date).toLocaleString() : "another device",
						" is waiting."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: () => {
							applyCloudCopy(item.data).then((ok) => {
								if (ok) window.location.reload();
							});
						},
						children: "Restore"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: shutSheet,
						children: "Start fresh"
					})
				]
			})
		});
		if (item.type === "levelup") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			onClick: (e) => {
				if (e.target === e.currentTarget) shutSheet();
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card sq-sheet-fit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-x sq-press",
						"aria-label": "Close",
						onClick: shutSheet,
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: ["Level ", item.level] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.unlocks.length ? `Unlocked ${item.unlocks.join(", ")}` : "The trail gets steeper." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: shutSheet,
						children: "Nice"
					})
				]
			})
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sq-modal",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: item.card.title }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardVisual, {
						visual: item.card.visual,
						accent: "var(--sq-cyan)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.card.body }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-gold sq-press",
						onClick: shutSheet,
						children: "Close"
					})
				]
			})
		});
	}
}
function MapScreen({ plan, tiers, bosses, due, intro, onLevel, onBoss, onLocked, onOpenWorlds, pulseId }) {
	const flags = bossFlags(plan, bosses);
	const accent = accentOf(plan);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen sq-map",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-biome",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Biome, {
					name: plan.theme.biome,
					accent
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorldChip, {
				title: plan.title,
				emblem: plan.theme.emblem,
				onOpen: onOpenWorlds
			}) }),
			plan.units.map((unit, ui) => {
				const open = isUnitOpen(ui, flags);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: open ? "sq-region" : "sq-region locked",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: unit.region_name }),
						intro?.unitId === unit.unit_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-banner",
							children: intro.text
						}) : open ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-plate",
							children: "Locked until the previous boss falls."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-trail",
							children: [unit.levels.map((level, li) => {
								const levelOpen = isLevelOpen(ui, li, tiers, flags);
								const tier = tiers[ui]?.[li] ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `sq-node-wrap ${li % 2 ? "right" : "left"}`,
									id: `sq-node-${level.level_id}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: `sq-node ${due.has(level.level_id) ? "sq-due" : ""} ${pulseId === level.level_id ? "sq-pulse" : ""}`,
										onClick: () => levelOpen ? onLevel(level.level_id) : onLocked(ui, li),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sq-node-disc",
											style: { background: levelOpen ? accent : "var(--sq-muted)" },
											children: li + 1
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sq-plate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: level.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { tier })]
									})]
								}, level.level_id);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								id: `sq-boss-${unit.unit_id}`,
								className: `sq-boss-node ${pulseId === `boss:${unit.unit_id}` ? "sq-pulse" : ""}`,
								onClick: () => onBoss(unit.unit_id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sq-boss-face",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name: "crown" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "sq-plate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: unit.boss.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: unit.boss.title })]
									}),
									bosses[`${plan.plan_id}|${unit.boss.boss_id}`] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { tier: 5 }) : null
								]
							})]
						})
					]
				}, unit.unit_id);
			})
		]
	});
}
function LevelSheet({ plan, levelId, tiers, bosses, progress, onLearn, onQuick, onMode }) {
	const found = findLevel(plan, levelId);
	if (!found) return null;
	const ui = plan.units.findIndex((u) => u.unit_id === found.unit.unit_id);
	const li = found.unit.levels.findIndex((l) => l.level_id === levelId);
	const tier = tiers[ui]?.[li] ?? 0;
	const modes = MODES$1.filter((m) => m.status === "ready" && m.scopes.includes("level"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-kicker",
				children: found.unit.region_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: found.level.title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: found.level.objective }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-tier",
				children: [
					TIER_NAME[tier],
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { tier })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "sq-checks",
				children: found.level.checks.map((check) => {
					const strength = checkStrength(progress.find((p) => p.level_id === levelId && p.check_id === check.check_id)?.attempts ?? []);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: check.concept }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "sq-num",
						children: [strength, "/3"]
					})] }, check.check_id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				onClick: onLearn,
				children: "Learn"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: onQuick,
				children: "Quick Check"
			}),
			modes.map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "sq-mode sq-press sq-wide",
				onClick: () => onMode(mode.id),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						name: mode.emblem,
						size: 28
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: mode.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mode.tagline })
				]
			}, mode.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sq-sr",
				children: bosses[plan.plan_id] ? "" : ""
			})
		]
	});
}
function Learn({ plan, levelId, index, onIndex }) {
	const found = findLevel(plan, levelId);
	const [openSource, setOpenSource] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)(false);
	if (!found) return null;
	const cards = found.level.cards;
	const card = cards[Math.min(index, cards.length - 1)];
	const source = plan.sources.find((s) => s.source_id === card.source_ids[0]);
	const start = (0, import_react.useRef)(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen sq-learn",
		onPointerDown: (e) => {
			start.current = e.clientX;
		},
		onPointerUp: (e) => {
			const dx = e.clientX - start.current;
			if (dx < -40 && index < cards.length - 1) onIndex(index + 1);
			if (dx > 40 && index > 0) onIndex(index - 1);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-kicker",
				children: [
					"Card ",
					index + 1,
					" / ",
					cards.length
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: card.title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardVisual, {
				visual: card.visual,
				accent: accentOf(plan)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: card.body }),
			source ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "sq-source sq-press",
				onClick: () => setOpenSource((v) => !v),
				children: [
					source.publisher,
					" · ",
					source.title
				]
			}) : null,
			openSource && source ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-url",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: source.url }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press",
					onClick: () => {
						navigator.clipboard?.writeText(source.url).then(() => setCopied(true), () => setCopied(false));
					},
					children: copied ? "Copied" : "Copy"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-qtools",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press",
					disabled: index === 0,
					onClick: () => onIndex(index - 1),
					children: "Prev"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-mini sq-press",
					disabled: index >= cards.length - 1,
					onClick: () => onIndex(index + 1),
					children: "Next"
				})]
			})
		]
	});
}
function ScopePick({ plan, modeId, tiers, bosses, onPick }) {
	const mode = modeById(modeId);
	const flags = bossFlags(plan, bosses);
	if (!mode) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: mode.name }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: mode.tagline }),
			mode.scopes.includes("world") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				onClick: () => onPick({
					kind: "world",
					unitId: "",
					levelId: ""
				}),
				children: "Whole world"
			}) : null,
			plan.units.map((unit, ui) => isUnitOpen(ui, flags) && mode.scopes.includes("unit") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: () => onPick({
					kind: "unit",
					unitId: unit.unit_id,
					levelId: ""
				}),
				children: unit.region_name
			}, unit.unit_id) : null),
			mode.scopes.includes("boss") ? plan.units.map((unit, ui) => isBossOpen(ui, tiers, flags) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: () => onPick({
					kind: "boss",
					unitId: unit.unit_id,
					levelId: ""
				}),
				children: unit.boss.name
			}, unit.boss.boss_id) : null) : null,
			mode.scopes.includes("level") ? plan.units.flatMap((unit, ui) => unit.levels.map((level, li) => isLevelOpen(ui, li, tiers, flags) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: () => onPick({
					kind: "level",
					unitId: unit.unit_id,
					levelId: level.level_id
				}),
				children: level.title
			}, level.level_id) : null)) : null
		]
	});
}
function BossSheet({ plan, unitId, open, onLine, onRaid }) {
	const unit = findUnit(plan, unitId);
	if (!unit) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-boss-face big",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Glyph, { name: "crown" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: unit.boss.name }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: unit.boss.title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: open ? unit.boss.intro_line : "The boss is still locked." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				disabled: !open,
				onClick: onLine,
				children: "Hold the Line"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				disabled: !open,
				onClick: onRaid,
				children: "Boss Raid"
			})
		]
	});
}
function Loadout({ profile, modeId, onChange, onDrop }) {
	const mode = modeById(modeId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: mode?.name ?? "Loadout" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-hero-row",
				children: HEROES.map((hero) => {
					const unlocked = heroUnlocked(hero.id, profile.level);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: `sq-hero-pick sq-press ${profile.lastHero === hero.id ? "is-picked" : ""}`,
						disabled: !unlocked,
						onClick: () => onChange(hero.id, profile.lastMain, profile.lastBackup),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: profile.reduceMotion ? "sq-hero" : "sq-hero sq-bob",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroArt, { id: hero.id })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "sq-hero-name",
								children: hero.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-hero-ult",
								children: ultName(hero.id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-hero-blurb",
								children: unlocked ? hero.blurb : `Locked until level ${hero.unlockLevel}`
							})
						]
					}, hero.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Main" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-perk-grid",
				children: PERKS.map((perk) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-mini sq-press ${profile.lastMain === perk.id ? "is-picked" : ""}`,
					onClick: () => onChange(profile.lastHero, perk.id, profile.lastBackup === perk.id ? profile.lastMain : profile.lastBackup),
					children: perk.name
				}, perk.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Backup" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-perk-grid",
				children: PERKS.map((perk) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `sq-mini sq-press ${profile.lastBackup === perk.id ? "is-picked" : ""}`,
					disabled: perk.id === profile.lastMain,
					onClick: () => onChange(profile.lastHero, profile.lastMain, perk.id),
					children: perk.name
				}, perk.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-kicker",
				children: "Backup works at half strength."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Gear" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: profile.gear ? gearName(profile.gear) : "Empty slot" }), profile.gear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: gearEffectLine(profile.gear) }) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-wide",
				onClick: onDrop,
				children: "Drop in"
			})
		]
	});
}
function Results({ plan, run, action, chest, beat, reduce, onNext, onAgain, onMap, onEquip }) {
	const [showBeat, setShowBeat] = (0, import_react.useState)(!!beat?.line);
	(0, import_react.useEffect)(() => {
		if (!beat?.line) return;
		const timer = window.setTimeout(() => setShowBeat(false), reduce ? 200 : 1500);
		return () => window.clearTimeout(timer);
	}, [beat, reduce]);
	const banner = run.result === "win" ? "Clear" : run.result === "loss" ? "Down" : run.result === "quit" ? "Left early" : "Done";
	const focus = run.mode === "drop_zone" || run.mode === "hold_the_line";
	if (showBeat && beat?.line) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `sq-screen sq-beat ${reduce ? "still" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "sq-plate",
			children: beat.line
		}), beat.region ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "sq-display",
			children: ["REGION UNLOCKED: ", beat.region]
		}) : null]
	});
	if (focus) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen sq-results",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-results-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsExtra, {
					run,
					reduce
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-results-more",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `sq-banner ${run.result}`,
						children: banner
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-statgrid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-plate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Score" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sq-num",
									children: run.score
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-plate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accuracy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sq-num",
									children: [Math.round(run.accuracy * 100), "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-plate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "XP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sq-num",
									children: run.xp
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sq-plate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Coins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sq-num",
									children: run.coins
								})]
							})
						]
					}),
					chest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: `sq-card sq-chest ${reduce ? "" : "sq-shake"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: chest.duplicate ? "Duplicate" : "Chest" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: chest.label }),
							chest.duplicate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "sq-num",
								children: [
									"+",
									chest.coins,
									" coins"
								]
							}) : chest.held ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "sq-mini sq-press",
								onClick: onEquip,
								children: "Equip"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Equipped" })
						]
					}) : null,
					run.missed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "sq-miss",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Missed" }), run.missed.map((miss, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: miss.why }, `${miss.version_id}-${i}`))]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sq-next",
						children: action.preview
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: onMap,
						children: "Map"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sq-sr",
						children: plan.title
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-results-dock",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-gold sq-press sq-dock",
					"data-qa": "results-next",
					onClick: onNext,
					children: action.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "sq-replay sq-press",
					"data-qa": "results-replay",
					onClick: onAgain,
					children: replayLabel(run.medalRank ?? 0)
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `sq-banner ${run.result}`,
				children: run.mode === "boss_raid" && run.result === "win" ? "Boss down" : banner
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-statgrid",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-plate",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Score" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-num",
							children: run.score
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-plate",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accuracy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sq-num",
							children: [Math.round(run.accuracy * 100), "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-plate",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "XP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-num",
							children: run.xp
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-plate",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Coins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sq-num",
							children: run.coins
						})]
					})
				]
			}),
			chest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: `sq-card sq-chest ${reduce ? "" : "sq-shake"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: chest.duplicate ? "Duplicate" : "Chest" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: chest.label }),
					chest.duplicate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "sq-num",
						children: [
							"+",
							chest.coins,
							" coins"
						]
					}) : chest.held ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "sq-mini sq-press",
						onClick: onEquip,
						children: "Equip"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Equipped" })
				]
			}) : null,
			run.missed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "sq-miss",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Missed" }), run.missed.map((miss, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: miss.why }, `${miss.version_id}-${i}`))]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsExtra, {
				run,
				reduce
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-dock",
				onClick: onNext,
				children: action.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-next",
				children: action.preview
			}),
			run.mode === "drop_zone" || run.mode === "hold_the_line" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-replay sq-press",
				onClick: onAgain,
				children: replayLabel(run.medalRank ?? 0)
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press",
				onClick: onAgain,
				children: "Replay"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press",
				onClick: onMap,
				children: "Map"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sq-sr",
				children: plan.title
			})
		]
	});
}
function QuickCheck({ plan, levelId, server, onServer, haptics, perk, progress, bosses, onDone, onProgress, onExplain }) {
	const found = findLevel(plan, levelId);
	const queue = (0, import_react.useMemo)(() => {
		const located = findLevel(plan, levelId);
		if (!located) return [];
		const list = [];
		for (const check of located.level.checks) {
			list.push({
				checkId: check.check_id,
				explain: false
			});
			if (check.versions.some((v) => v.type === "explain")) list.push({
				checkId: check.check_id,
				explain: true
			});
		}
		return list;
	}, [plan, levelId]);
	const [step, setStep] = (0, import_react.useState)(0);
	const [why, setWhy] = (0, import_react.useState)(null);
	const [ok, setOk] = (0, import_react.useState)(false);
	const [waitingNote, setWaitingNote] = (0, import_react.useState)(false);
	const [correctN, setCorrectN] = (0, import_react.useState)(0);
	const [asked, setAsked] = (0, import_react.useState)(0);
	const [served, setServed] = (0, import_react.useState)(null);
	const rng = (0, import_react.useRef)(mulberry32(99));
	(0, import_react.useEffect)(() => {
		const located = findLevel(plan, levelId);
		if (!located) return;
		const itemNow = queue[step];
		const checkNow = itemNow ? located.level.checks.find((c) => c.check_id === itemNow.checkId) : void 0;
		if (!itemNow || !checkNow) {
			setServed(null);
			return;
		}
		if (itemNow.explain) setServed(checkNow.versions.find((v) => v.type === "explain") ?? null);
		else {
			setServed(serveCheck(checkNow, server, rng.current, { includeExplain: false }));
			onServer();
		}
	}, [
		step,
		plan,
		levelId,
		queue,
		server,
		onServer
	]);
	if (!found) return null;
	const item = queue[step];
	const gradedTotal = queue.filter((row) => !row.explain).length;
	const gradedPos = Math.min(gradedTotal, queue.slice(0, step).filter((row) => !row.explain).length + (item && !item.explain ? 1 : 0));
	const advance = () => {
		if (step + 1 >= queue.length) onDone(correctN, gradedTotal);
		else setStep((n) => n + 1);
	};
	const check = item ? found.level.checks.find((c) => c.check_id === item.checkId) : void 0;
	const version = served;
	const submit = async (response) => {
		if (!check || !version || !item) return;
		if (version.type === "explain" && response.type === "explain") {
			await onExplain(makeExplain({
				plan_id: plan.plan_id,
				unit_id: found.unit.unit_id,
				level_id: levelId,
				check_id: check.check_id,
				version_id: version.version_id,
				answer_text: response.text
			}));
			setWaitingNote(true);
			return;
		}
		const result = grade(version, response);
		if (!result.correct) noteMiss(server, check.check_id);
		onServer();
		const prev = progress.find((p) => p.level_id === levelId && p.check_id === check.check_id);
		const row = {
			plan_id: plan.plan_id,
			unit_id: found.unit.unit_id,
			level_id: levelId,
			check_id: check.check_id,
			attempts: [...prev?.attempts ?? [], {
				correct: result.correct,
				ts: (/* @__PURE__ */ new Date()).toISOString(),
				version_id: version.version_id
			}]
		};
		const before = levelTierFor(plan, found.unit, found.level, progress, bosses);
		const merged = progress.filter((p) => !(p.level_id === levelId && p.check_id === check.check_id)).concat(row);
		const after = levelTierFor(plan, found.unit, found.level, merged, bosses);
		if (before !== after) {
			const attempts = found.level.checks.reduce((n, c) => n + (merged.find((p) => p.check_id === c.check_id && p.level_id === levelId)?.attempts.length ?? 0), 0);
			const correct = found.level.checks.reduce((n, c) => n + (merged.find((p) => p.check_id === c.check_id && p.level_id === levelId)?.attempts.filter((a) => a.correct).length ?? 0), 0);
			const today = todayISO();
			await pushOutbox(makeMastery({
				plan_id: plan.plan_id,
				unit_id: found.unit.unit_id,
				level_id: levelId,
				tier: after,
				stars: starsForTier(after),
				accuracy: attempts ? correct / attempts : 0,
				attempts,
				last_played: today,
				next_review: addDays(today, plan.review?.intervals_days?.[0] ?? 7)
			}));
		}
		await pushOutbox(makeAttempt({
			plan_id: plan.plan_id,
			plan_version: plan.plan_version,
			unit_id: found.unit.unit_id,
			level_id: levelId,
			check_id: check.check_id,
			version_id: version.version_id,
			qtype: version.type,
			mode: "quick_check",
			correct: result.correct,
			ms: 0,
			confidence: 0,
			hint_used: false,
			perk,
			run_id: "quick"
		}));
		await onProgress(row, before !== after);
		setOk(result.correct);
		setWhy(version.why);
		setAsked((n) => n + 1);
		if (result.correct) setCorrectN((n) => n + 1);
		blip(result.correct ? "ok" : "bad");
		buzz(result.correct ? 10 : 18, haptics);
	};
	if (!item) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-kicker",
			children: [
				"Quick check ",
				gradedPos,
				" / ",
				gradedTotal
			]
		}), waitingNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-why",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Waiting for Gandalf" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				onClick: () => {
					setWaitingNote(false);
					advance();
				},
				children: "Next"
			})]
		}) : why ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `sq-why ${ok ? "ok" : "bad"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press",
				onClick: () => {
					setWhy(null);
					advance();
				},
				children: "Next"
			})]
		}) : version ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
			version,
			accent: accentOf(plan),
			onAnswer: (r) => void submit(r)
		}) : null]
	});
}
function ProfileScreen({ plan, profile, runs, explains, waiting, tiers, onGear, onBase, onTools, onCloud }) {
	const need = xpToNext(profile.level);
	const days = streakLine(dayStreak(runs.map((run) => run.ts), todayISO()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: profile.callsign }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-strip",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroArt, { id: profile.lastHero }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sq-strip-copy",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: ["Level ", profile.level]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sq-num",
								children: [
									profile.xp,
									"/",
									need,
									" xp"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sq-num",
								children: coinLine(profile.coins)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: days }),
							profile.gear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: gearName(profile.gear) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Empty slot" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-chip sq-press",
						onClick: onCloud,
						children: "Cloud"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: onTools,
				children: "Settings and tools"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-gold sq-press sq-dock",
				onClick: onGear,
				children: "Gear up"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Stats" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-num",
				children: ["Runs ", profile.totals.runs]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-num",
				children: ["Wins ", profile.totals.wins]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-num",
				children: [
					"Answers ",
					profile.totals.correct,
					"/",
					profile.totals.answered
				]
			}),
			plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: plan.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-xp",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${tiers.flat().reduce((n, t) => n + t, 0) / Math.max(1, tiers.flat().length * 5) * 100}%` } })
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Recent runs" }),
			runs.slice(0, 8).map((run) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-statline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: modeById(run.mode)?.name ?? (run.mode === "quick_check" ? "Quick Check" : run.mode) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sq-num",
					children: [
						run.result,
						" ",
						run.score
					]
				})]
			}, run.run_id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Explain answers" }),
			explains.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "None yet." }) : null,
			explains.slice(0, 6).map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-miss",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sq-kicker",
						children: ex.grade === "got_it" ? "Got it" : ex.grade === "partly" ? "Partly" : ex.grade === "not_yet" ? "Not yet" : "Waiting for Gandalf"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: ex.answer_text }),
					ex.feedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: ex.feedback }) : null
				]
			}, ex.ts + ex.check_id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sq-num",
				children: [waiting, " events waiting to sync"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press sq-wide",
				onClick: onBase,
				children: "Idle Base"
			})
		]
	});
}
function Settings({ profile, records, offline, rejected, notes, walkMul, onWalk, onChange, onReset, onImport, onCloud }) {
	const [resetText, setResetText] = (0, import_react.useState)("");
	const fileRef = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "sq-screen sq-settings",
		"data-qa": "settings",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sq-display",
				children: "Settings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Play" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
				label: "Sound",
				on: profile.sound,
				reduce: profile.reduceMotion,
				onChange: (sound) => onChange({
					...profile,
					sound
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
				label: "Haptics",
				on: profile.haptics,
				reduce: profile.reduceMotion,
				onChange: (haptics) => onChange({
					...profile,
					haptics
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
				label: "Reduce motion",
				on: profile.reduceMotion,
				reduce: profile.reduceMotion,
				onChange: (reduceMotion) => onChange({
					...profile,
					reduceMotion
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Walk speed" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-speed-picks",
				children: [
					1,
					1.5,
					2.3
				].map((mul) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `sq-mini sq-press ${walkMul === mul ? "on" : ""}`,
					onClick: () => onWalk(mul),
					children: speedLabel(mul)
				}, mul))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "sq-field",
				children: ["Callsign", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					maxLength: 16,
					value: profile.callsign,
					onChange: (e) => onChange({
						...profile,
						callsign: e.target.value.slice(0, 16)
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Worlds" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-gold sq-press sq-wide",
				onClick: () => fileRef.current?.click(),
				children: "Import plan file"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				className: "sq-sr",
				type: "file",
				accept: ".json,application/json",
				onChange: (e) => {
					const file = e.target.files?.[0];
					e.target.value = "";
					if (file) onImport(file);
				}
			}),
			records.map((rec) => {
				const title = isPlanLike(rec.plan) ? rec.plan.title : rec.plan_id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "sq-miss",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-num",
							children: ["v", rec.plan_version]
						}),
						rec.valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Playable" }) : rec.errors.slice(0, 3).map((err) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: err }, err))
					]
				}, rec.plan_id);
			}),
			notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-miss",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: note.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: note.reason })]
			}, `${note.name}-${note.reason}`)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "sq-mini sq-press sq-wide",
				onClick: onCloud,
				children: "Cloud"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Sync log" }),
			rejected.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No rejected events." }) : null,
			rejected.slice(0, 8).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "sq-miss",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: row.kind }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: row.error })]
			}, row.op_id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Danger zone" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: resetText,
				onChange: (e) => setResetText(e.target.value),
				placeholder: "Type RESET"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "sq-mini sq-press",
				disabled: resetText !== "RESET",
				onClick: onReset,
				children: "Reset"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "About" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "sq-num",
				children: BUILD_ID
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-chip",
				children: offline ? "Ready offline" : "Offline cache warming"
			})
		]
	});
}
function Stars({ tier }) {
	const stars = starsForTier(tier);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sq-stars",
		children: [[
			0,
			1,
			2
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < stars ? "on" : "" }, i)), tier >= 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			name: "crown",
			size: 16
		}) : null]
	});
}
function Biome({ name, accent }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "sq-biome-svg",
		viewBox: "0 0 360 220",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "360",
				height: "220",
				fill: name === "ocean" ? "var(--sq-muted)" : "var(--sq-muted)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "280",
				cy: "40",
				r: "24",
				fill: "var(--sq-muted)"
			}),
			name === "forge" || name === "volcano" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M0 160l60-50 40 30 70-70 50 40 140-40v90H0z",
				fill: accent
			}) : null,
			name === "forest" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 180l30-70 30 70zm80 0l40-90 40 90zm140 0l30-60 30 60z",
				fill: "var(--sq-muted)"
			}) : null,
			name === "ocean" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M0 150c40 20 60-10 100 0s60 20 100 0 70 10 160-10v80H0z",
				fill: "var(--sq-muted)"
			}) : null,
			name === "desert" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M0 170c40-30 80-30 120 0s80 20 120-10 80-10 120 10v50H0z",
				fill: "var(--sq-muted)"
			}) : null,
			name === "tundra" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M0 150h360v70H0z",
				fill: "var(--sq-muted)"
			}) : null,
			name === "city" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 180V90h30v90zm50 0V60h40v120zm60 0V110h26v70zm50 0V70h36v110z",
				fill: accent
			}) : null,
			name === "space" || name === "sky" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "50",
				r: "3",
				fill: "var(--sq-muted)"
			}) : null,
			name === "ruins" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M40 180V80h20v100h30V110h16v70h40V70h20v110z",
				fill: "var(--sq-muted)"
			}) : null,
			name === "lab" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "40",
				y: "90",
				width: "80",
				height: "80",
				fill: "var(--sq-muted)"
			}) : null,
			name === "stadium" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "180",
				cy: "170",
				rx: "120",
				ry: "30",
				fill: accent
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M0 190h360",
				stroke: "var(--sq-muted)",
				strokeWidth: "8"
			})
		]
	});
}
function buildTiers(plan, progress, bosses) {
	return plan.units.map((unit) => unit.levels.map((level) => levelTierFor(plan, unit, level, progress, bosses)));
}
function levelTierFor(plan, unit, level, progress, bosses) {
	return levelTier(level.checks.map((check) => checkStrength(progress.find((p) => p.level_id === level.level_id && p.check_id === check.check_id)?.attempts ?? [])), level.checks.reduce((n, check) => n + (progress.find((p) => p.level_id === level.level_id && p.check_id === check.check_id)?.attempts.length ?? 0), 0), !!bosses[`${plan.plan_id}|${unit.boss.boss_id}`]);
}
function bossFlags(plan, bosses) {
	return plan.units.map((unit) => !!bosses[`${plan.plan_id}|${unit.boss.boss_id}`]);
}
function scopeKey(mode, planId, scope) {
	return [
		mode,
		planId,
		scope.kind,
		scope.unitId,
		scope.levelId
	].join("|");
}
function scopeFromRun(run) {
	return {
		kind: run.scope_kind,
		unitId: run.unit_id,
		levelId: run.level_id
	};
}
function ghostLine(runs, key) {
	return runs.filter((r) => r.scope_key === key && r.result !== "quit").sort((a, b) => b.score - a.score)[0]?.timeline ?? [];
}
function findCard(plan, cardId) {
	for (const unit of plan.units) for (const level of unit.levels) for (const card of level.cards) if (card.card_id === cardId) return card;
	return null;
}
function isPlanLike(value) {
	return typeof value === "object" && value !== null && "title" in value;
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameApp, {});
}
//#endregion
export { Home as component };
