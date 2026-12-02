import type { Plan, Level } from "../plan/types.ts";
import type { NextPlay } from "../../flow/next.ts";
import { briefingLabel } from "../../flow/next.ts";
import { Icon, HeroArt } from "./icons.tsx";
import { CardVisual } from "./visuals.tsx";
import type { HeroId, PerkId } from "../game/perks.ts";
import { HEROES, PERKS, heroUnlocked } from "../game/perks.ts";
import type { GearPiece } from "../game/loot.ts";
import { gearName } from "../game/loot.ts";
import { gearEffectLine, ultName } from "../../game/hero/ults.ts";

export function Wordmark() {
  return (
    <svg className="sq-logo" viewBox="0 0 340 78" role="img" aria-label="Side Quest">
      <g transform="skewX(-10)">
        <text x="18" y="58" className="sq-logo-shadow">
          SIDE QUEST
        </text>
        <text x="10" y="52" className="sq-logo-text">
          SIDE QUEST
        </text>
      </g>
    </svg>
  );
}

export function SpeedLines() {
  return (
    <svg className="sq-speed" viewBox="0 0 80 48" aria-hidden="true">
      <path d="M4 8 H70" />
      <path d="M18 24 H78" />
      <path d="M8 40 H52" />
    </svg>
  );
}

export function ModeArt({ id }: { id: string }) {
  return (
    <svg className="sq-art" viewBox="0 0 160 120" aria-hidden="true">
      <rect width="160" height="120" fill="var(--sq-edge)" />
      <path d="M0 96 L40 70 L70 88 L110 48 L160 78 L160 120 L0 120 Z" fill="var(--sq-navy)" />
      {id === "drop_zone" ? <polygon points="80,18 96,58 70,58" fill="var(--sq-yellow)" /> : null}
      {id === "hold_the_line" ? <rect x="68" y="28" width="24" height="48" fill="var(--sq-cyan)" /> : null}
      {id === "boss_raid" ? <polygon points="80,16 98,70 62,70" fill="var(--sq-hot)" /> : null}
      {id === "pickem" ? <circle cx="80" cy="48" r="22" fill="var(--sq-green)" /> : null}
      {id === "quick_check" ? <rect x="58" y="28" width="44" height="36" fill="var(--sq-yellow)" /> : null}
      {id === "idle_base" ? <rect x="48" y="40" width="64" height="36" fill="var(--sq-cyan)" /> : null}
      {id === "card_battle" || id === "escape_room" || id === "block_blast" ? <rect x="56" y="34" width="48" height="32" fill="var(--sq-muted)" /> : null}
    </svg>
  );
}

export function StarsRow({ stars }: { stars: number }) {
  return (
    <span className="sq-stars" aria-label={`${stars} stars`}>
      {[0, 1, 2].map((i) => (
        <i key={i} className={i < stars ? "on" : ""} />
      ))}
    </span>
  );
}

export function PlayerStrip({
  callsign,
  level,
  xp,
  need,
  coins,
  days,
  dayLabel,
  coinLabel,
  hero,
  offline,
}: {
  callsign: string;
  level: number;
  xp: number;
  need: number;
  coins: number;
  days: number;
  dayLabel: string;
  coinLabel: string;
  hero: HeroId;
  offline: boolean;
}) {
  return (
    <header className="sq-strip">
      <HeroArt id={hero} />
      <div className="sq-strip-copy">
        <strong>{callsign}</strong>
        <span className="sq-num">Lv {level}</span>
        <span className="sq-xp" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (xp / Math.max(1, need)) * 100)}%` }} />
        </span>
      </div>
      <div className="sq-strip-side">
        <span className="sq-num">{coinLabel}</span>
        <span>{dayLabel}</span>
        {offline ? <span className="sq-chip">Offline</span> : null}
      </div>
    </header>
  );
}

export function PlayNextTile({ play, onPlay }: { play: NextPlay; onPlay: () => void }) {
  return (
    <button className="sq-hero-tile sq-press" onClick={onPlay}>
      <ModeArt id={play.kind === "review" ? "quick_check" : play.modeId} />
      <span className="sq-plate">
        {play.due ? <em className="sq-ribbon">Due</em> : null}
        <span className="sq-kicker">{play.due ? "REVIEW" : "PLAY NEXT"}</span>
        <strong>{play.title}</strong>
        <span>
          {play.modeLabel}
          <span className="sq-dotsep"> · </span>
          {play.progressText}
        </span>
        <span className="sq-xp">
          <span style={{ width: `${Math.round(play.progress * 100)}%` }} />
        </span>
        <StarsRow stars={play.stars} />
      </span>
    </button>
  );
}

export function WorldChip({ title, emblem, onOpen }: { title: string; emblem: string; onOpen: () => void }) {
  return (
    <button className="sq-world-chip sq-press" onClick={onOpen}>
      <Icon name={emblem} size={28} />
      <span>{title}</span>
    </button>
  );
}

export function LevelCard({
  level,
  stars,
  strengths,
  modeId,
  modes,
  onMode,
  onPlay,
  onBrief,
  onGear,
  onClose,
  gear,
}: {
  level: Level;
  stars: number;
  strengths: { concept: string; strength: number }[];
  modeId: string;
  modes: { id: string; name: string }[];
  onMode: (id: string) => void;
  onPlay: () => void;
  onBrief: () => void;
  onGear: () => void;
  onClose: () => void;
  gear: string;
}) {
  return (
    <section className="sq-sheet sq-sheet-fit sq-sheet-card">
      <button type="button" className="sq-x sq-press" aria-label="Close" onClick={onClose}>X</button>
      <h2>{level.title}</h2>
      <p>{level.objective}</p>
      <StarsRow stars={stars} />
      <ul className="sq-checks">
        {strengths.map((row) => (
          <li key={row.concept}>
            <span>{row.concept}</span>
            <span className="sq-num">{row.strength}/3</span>
          </li>
        ))}
      </ul>
      <div className="sq-chips">
        {modes.map((mode) => (
          <button key={mode.id} className={`sq-mini sq-press ${mode.id === modeId ? "is-picked" : ""}`} onClick={() => onMode(mode.id)}>
            {mode.name}
          </button>
        ))}
        <button className="sq-mini sq-press" onClick={onBrief}>
          Briefing
        </button>
        <button className="sq-mini sq-press" onClick={onGear}>
          {gear}
        </button>
      </div>
      <button className="sq-gold sq-press sq-dock" onClick={onPlay}>
        Play
      </button>
    </section>
  );
}

export function BossGate({ title, onPlay, onClose }: { title: string; onPlay: () => void; onClose: () => void }) {
  return (
    <section className="sq-sheet sq-sheet-fit">
      <button type="button" className="sq-x sq-press" aria-label="Close" onClick={onClose}>X</button>
      <div className="sq-boss-face big">
        <Icon name="crown" size={42} />
      </div>
      <h2>Boss gate</h2>
      <p>Clear {title} first</p>
      <button className="sq-gold sq-press" onClick={onPlay}>
        Play
      </button>
    </section>
  );
}

export function BriefingOverlay({
  plan,
  level,
  index,
  onIndex,
  onSkip,
  onPlay,
}: {
  plan: Plan;
  level: Level;
  index: number;
  onIndex: (index: number) => void;
  onSkip: () => void;
  onPlay: () => void;
}) {
  const card = level.cards[Math.min(index, Math.max(0, level.cards.length - 1))];
  const last = index >= level.cards.length - 1;
  const label = briefingLabel(index, Math.max(1, level.cards.length));
  if (!card) return null;
  return (
    <div className="sq-modal sq-brief">
      <div className="sq-brief-bar">
        <span className="sq-kicker">Briefing</span>
        <button className="sq-mini sq-press" onClick={onSkip}>
          Skip
        </button>
      </div>
      <article className="sq-card">
        <h2>{card.title}</h2>
        <CardVisual visual={card.visual} accent="var(--sq-cyan)" />
        <p>{card.body}</p>
      </article>
      <button
        className="sq-gold sq-press sq-dock"
        onClick={() => {
          if (last) onPlay();
          else onIndex(index + 1);
        }}
      >
        {label}
      </button>
    </div>
  );
}

export function LoadoutSheet({
  hero,
  main,
  backup,
  level,
  gear,
  onChange,
  onClose,
}: {
  hero: HeroId;
  main: PerkId;
  backup: PerkId;
  level: number;
  gear: GearPiece | null;
  onChange: (hero: HeroId, main: PerkId, backup: PerkId) => void;
  onClose: () => void;
}) {
  return (
    <section className="sq-sheet">
      <h2>Gear up</h2>
      <div className="sq-hero-row">
        {HEROES.map((item) => (
          <button key={item.id} className={`sq-mini sq-press ${hero === item.id ? "is-picked" : ""}`} disabled={!heroUnlocked(item.id, level)} onClick={() => onChange(item.id, main, backup)}>
            <HeroArt id={item.id} />
            <span className="sq-hero-name">{item.name}</span>
            <span className="sq-hero-ult">{ultName(item.id)}</span>
            <span className="sq-hero-blurb">{heroUnlocked(item.id, level) ? item.blurb : `Locked until level ${item.unlockLevel}`}</span>
          </button>
        ))}
      </div>
      <p className="sq-kicker">Main</p>
      <div className="sq-chips">
        {PERKS.map((perk) => (
          <button key={perk.id} className={`sq-mini sq-press ${main === perk.id ? "is-picked" : ""}`} onClick={() => onChange(hero, perk.id, backup === perk.id ? main : backup)}>
            {perk.name}
          </button>
        ))}
      </div>
      <p className="sq-kicker">Backup</p>
      <div className="sq-chips">
        {PERKS.map((perk) => (
          <button key={`b-${perk.id}`} className={`sq-mini sq-press ${backup === perk.id ? "is-picked" : ""}`} onClick={() => onChange(hero, main === perk.id ? backup : main, perk.id)}>
            {perk.name}
          </button>
        ))}
      </div>
      <p>
        <span>Gear</span>
        <span className="sq-dotsep"> · </span>
        <span>{gear ? gearName(gear) : "Empty slot"}</span>
      </p>
      {gear ? <p>{gearEffectLine(gear)}</p> : null}
      <button className="sq-gold sq-press sq-dock" onClick={onClose}>
        Done
      </button>
    </section>
  );
}

export function Toggle({
  label,
  on,
  reduce,
  onChange,
}: {
  label: string;
  on: boolean;
  reduce?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="sq-toggle">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={on} className={`sq-switch ${reduce ? "still" : ""}`} onClick={() => onChange(!on)}>
        <i className="sq-knob" />
      </button>
    </label>
  );
}
