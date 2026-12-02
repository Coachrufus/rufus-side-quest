import { useEffect, useRef, useState } from "react";
import type { Plan } from "../plan/types.ts";
import { accentOf } from "../plan/types.ts";
import { mulberry32, serveCheck, type ServerState } from "../engine/serve.ts";
import { grade, type Response } from "../engine/grade.ts";
import { poolFor } from "../engine/pools.ts";
import { BUILDINGS, accrue, incomePerHour, tryUpgrade, upgradeCost, vaultCapHours, type BaseState, type BuildingId } from "../modes/idle.ts";
import { QuestionPanel } from "./questions.tsx";
import { Glyph } from "./icons.tsx";

export function IdleBase({
  plans,
  tierSum,
  base,
  coins,
  boosted,
  reduce,
  server,
  onServer,
  onChange,
}: {
  plans: Plan[];
  tierSum: number;
  base: BaseState;
  coins: number;
  boosted: boolean;
  reduce: boolean;
  server: ServerState;
  onServer: (s: ServerState) => void;
  onChange: (next: BaseState, coinsDelta: number) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [hidden, setHidden] = useState(false);
  const [challenge, setChallenge] = useState<{ id: BuildingId; step: number; hits: number; versionId: string } | null>(null);
  const rng = useRef(mulberry32((Date.now() ^ 0xabc) >>> 0));
  const current = useRef<ReturnType<typeof pull> | null>(null);
  const perHour = incomePerHour(tierSum, base.library, boosted);
  const purse = accrue({ now, lastCollect: base.lastCollect || now, perHour, capHours: vaultCapHours(base.vault) });
  const accent = plans[0] ? accentOf(plans[0]) : "var(--sq-yellow)";

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(tick);
    };
  }, []);

  function pull() {
    const pools = plans.flatMap((plan) => poolFor(plan, { kind: "world", unitId: "", levelId: "" }));
    if (!pools.length) return null;
    const item = pools[Math.floor(rng.current() * pools.length)]!;
    const version = serveCheck(item.check, server, rng.current, { includeExplain: false });
    onServer(server);
    return { version };
  }

  function collect() {
    const fresh = accrue({ now: Date.now(), lastCollect: base.lastCollect || Date.now(), perHour, capHours: vaultCapHours(base.vault) });
    onChange({ ...base, lastCollect: fresh.rewound ? fresh.baseline : Date.now() }, fresh.coins);
  }

  function startUpgrade(id: BuildingId) {
    if (coins < upgradeCost(base[id])) return;
    current.current = pull();
    setChallenge({ id, step: 0, hits: 0, versionId: current.current?.version.version_id ?? "" });
  }

  function answer(response: Response) {
    if (!challenge || !current.current) return;
    const correct = grade(current.current.version, response).correct;
    const hits = challenge.hits + (correct ? 1 : 0);
    const step = challenge.step + 1;
    if (step >= 3) {
      const passed = hits >= 2;
      const level = base[challenge.id];
      const result = tryUpgrade(coins, level, passed);
      if (result.spent) onChange({ ...base, [challenge.id]: result.level }, result.coins - coins);
      setChallenge(null);
      return;
    }
    current.current = pull();
    setChallenge({ ...challenge, step, hits, versionId: current.current?.version.version_id ?? "" });
  }

  return (
    <section className="sq-screen">
      <h1>Command Post</h1>
      {boosted ? <div className="sq-chip on">2x income for the next review hour</div> : null}
      <div className={`sq-base ${reduce || hidden ? "still" : ""}`}>
        {BUILDINGS.map((b) => (
          <div key={b.id} className={`sq-bldg lv-${Math.min(3, base[b.id])}`}>
            <Glyph name={b.id === "library" ? "book" : b.id === "forge" ? "flame" : b.id === "lab" ? "flask" : b.id === "vault" ? "coin" : "shield"} />
            <strong>{b.name}</strong>
            <span className="sq-num">Lv {base[b.id]}</span>
            <i className="sq-worker" />
            <i className="sq-worker late" />
          </div>
        ))}
      </div>
      <p className="sq-num">{Math.floor(perHour)} coins / hour · {purse.coins} ready</p>
      <button className="sq-gold sq-press sq-wide" disabled={purse.coins <= 0} onClick={collect}>
        Collect
      </button>
      {BUILDINGS.map((b) => (
        <button key={b.id} className="sq-upgrade sq-press" onClick={() => startUpgrade(b.id)}>
          <strong>{b.name}</strong>
          <span>Lv {base[b.id]}</span>
          <span>{b.blurb}</span>
          <span>{upgradeCost(base[b.id])} coins</span>
        </button>
      ))}
      {challenge && current.current ? (
        <div className="sq-sheet">
          <article className="sq-card">
            <h2>Upgrade challenge {challenge.step + 1} / 3</h2>
            <p>Get 2 of 3. A miss leaves your coins where they are.</p>
            <QuestionPanel version={current.current.version} accent={accent} onAnswer={answer} />
          </article>
        </div>
      ) : null}
    </section>
  );
}
