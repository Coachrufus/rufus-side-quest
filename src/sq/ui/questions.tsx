import { useEffect, useMemo, useRef, useState } from "react";
import type { Version } from "../plan/types.ts";
import type { Response } from "../engine/grade.ts";
import { shuffle, mulberry32 } from "../engine/serve.ts";

export function QuestionPanel({
  version,
  accent,
  disabled,
  hiddenChoices,
  assist,
  onAnswer,
}: {
  version: Version;
  accent: string;
  disabled?: boolean;
  hiddenChoices?: number[];
  assist?: boolean;
  onAnswer: (response: Response) => void;
}) {
  if (version.type === "mc") return <Mc version={version} accent={accent} disabled={disabled} hidden={hiddenChoices ?? []} assist={assist} onAnswer={onAnswer} />;
  if (version.type === "tf") return <Tf version={version} accent={accent} disabled={disabled} assist={assist} onAnswer={onAnswer} />;
  if (version.type === "order") return <Order version={version} accent={accent} disabled={disabled} assist={assist} onAnswer={onAnswer} />;
  if (version.type === "match") return <Match version={version} accent={accent} disabled={disabled} assist={assist} onAnswer={onAnswer} />;
  if (version.type === "fill") return <Fill version={version} accent={accent} disabled={disabled} assist={assist} onAnswer={onAnswer} />;
  return <Explain version={version} disabled={disabled} onAnswer={onAnswer} />;
}

function Mc({
  version,
  accent,
  disabled,
  hidden,
  assist,
  onAnswer,
}: {
  version: Version;
  accent: string;
  disabled?: boolean;
  hidden: number[];
  assist?: boolean;
  onAnswer: (r: Response) => void;
}) {
  const tiles = useMemo(() => {
    const rng = mulberry32(hash(version.version_id));
    const all = (version.choices ?? []).map((text, index) => ({ text, index }));
    const extra = assist ? all.map((t) => t.index).filter((i) => i !== version.answer).slice(0, 2) : [];
    const gone = new Set([...hidden, ...extra]);
    return shuffle(all, rng).filter((t) => !gone.has(t.index));
  }, [version, hidden, assist]);
  const stacked = (version.choices ?? []).some((choice) => choice.length > 22);
  return (
    <div className="sq-q">
      <p className="sq-prompt">{version.prompt}</p>
      <div className={stacked ? "sq-mc is-stacked" : "sq-mc"}>
        {tiles.map((t) => (
          <button key={t.index} className="sq-tile sq-press" style={{ borderColor: accent }} disabled={disabled} onClick={() => onAnswer({ type: "mc", index: t.index })}>
            {t.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Tf({ version, accent, disabled, assist, onAnswer }: { version: Version; accent: string; disabled?: boolean; assist?: boolean; onAnswer: (r: Response) => void }) {
  const [dx, setDx] = useState(0);
  const start = useRef({ x: 0, t: 0, dragging: false });
  const send = (value: boolean) => {
    if (disabled) return;
    onAnswer({ type: "tf", value });
  };
  return (
    <div className="sq-q">
      <p className="sq-kicker">Swipe right for true, left for false</p>
      <div
        className="sq-tf-card"
        style={{ transform: `translateX(${dx}px) rotate(${dx / 12}deg)`, borderColor: dx > 24 ? "var(--sq-green)" : dx < -24 ? "var(--sq-hot)" : accent }}
        onPointerDown={(e) => {
          if (disabled) return;
          start.current = { x: e.clientX, t: performance.now(), dragging: true };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!start.current.dragging) return;
          setDx(e.clientX - start.current.x);
        }}
        onPointerUp={(e) => {
          if (!start.current.dragging) return;
          const moved = e.clientX - start.current.x;
          const dt = Math.max(1, performance.now() - start.current.t);
          const flick = Math.abs(moved) / dt > 0.55 && Math.abs(moved) > 36;
          start.current.dragging = false;
          if (moved > 80 || (flick && moved > 0)) send(true);
          else if (moved < -80 || (flick && moved < 0)) send(false);
          setDx(0);
        }}
        onPointerCancel={() => {
          start.current.dragging = false;
          setDx(0);
        }}
      >
        {version.statement}
      </div>
      {assist ? <p className="sq-hint">{version.hint}</p> : null}
      <div className="sq-tf-actions">
        <button className="sq-tile sq-press sq-false" disabled={disabled} onClick={() => send(false)}>
          False
        </button>
        <button className="sq-tile sq-press sq-true" disabled={disabled} onClick={() => send(true)}>
          True
        </button>
      </div>
    </div>
  );
}

function Order({ version, accent, disabled, assist, onAnswer }: { version: Version; accent: string; disabled?: boolean; assist?: boolean; onAnswer: (r: Response) => void }) {
  const items = useMemo(() => {
    const base = [...(version.items_in_order ?? [])];
    if (assist) {
      const head = base.slice(0, 2);
      const rest = shuffle(base.slice(2), mulberry32(hash(version.version_id) + 3));
      return [...head, ...rest];
    }
    return shuffle(base, mulberry32(hash(version.version_id) + 3));
  }, [version, assist]);
  const locked = assist ? Math.min(2, items.length) : 0;
  const [rows, setRows] = useState(items);
  const [picked, setPicked] = useState<number | null>(null);
  const drag = useRef<{ index: number; y: number; moved: boolean } | null>(null);
  useEffect(() => setRows(items), [items]);
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= rows.length || from < locked || to < locked) return;
    const next = rows.slice();
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row!);
    setRows(next);
  };
  return (
    <div className="sq-q">
      <p className="sq-prompt">{version.prompt}</p>
      <div className="sq-order">
        {rows.map((row, index) => (
          <button
            key={row}
            className={`sq-tile sq-order-row ${picked === index ? "is-picked" : ""}`}
            style={{ borderColor: accent }}
            disabled={disabled}
            onPointerDown={(e) => {
              drag.current = { index, y: e.clientY, moved: false };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const delta = e.clientY - d.y;
              if (Math.abs(delta) > 28) {
                const dir = delta > 0 ? 1 : -1;
                move(d.index, d.index + dir);
                drag.current = { index: d.index + dir, y: e.clientY, moved: true };
              }
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              if (!d || d.moved) return;
              if (index < locked) return;
              if (picked === null) setPicked(index);
              else if (picked === index) setPicked(null);
              else {
                const next = rows.slice();
                const a = next[picked]!;
                next[picked] = next[index]!;
                next[index] = a;
                setRows(next);
                setPicked(null);
              }
            }}
          >
            <span className="sq-num">{index + 1}</span>
            {row}
          </button>
        ))}
      </div>
      <button className="sq-gold sq-press" disabled={disabled} onClick={() => onAnswer({ type: "order", order: rows })}>
        Lock in
      </button>
    </div>
  );
}

function Match({ version, accent, disabled, assist, onAnswer }: { version: Version; accent: string; disabled?: boolean; assist?: boolean; onAnswer: (r: Response) => void }) {
  const pairs = version.pairs ?? [];
  const rights = useMemo(() => shuffle(pairs.map((p) => p.right), mulberry32(hash(version.version_id) + 9)), [version]);
  const [leftSel, setLeftSel] = useState<string | null>(null);
  const [linked, setLinked] = useState<{ left: string; right: string }[]>([]);
  const sent = useRef(false);
  useEffect(() => {
    sent.current = false;
    const seed = assist && pairs[0] ? [{ left: pairs[0].left, right: pairs[0].right }] : [];
    setLinked(seed);
    setLeftSel(null);
  }, [version.version_id, assist]);
  useEffect(() => {
    if (!sent.current && linked.length === pairs.length && pairs.length > 0) {
      sent.current = true;
      onAnswer({ type: "match", pairs: linked });
    }
  }, [linked, pairs.length, onAnswer]);
  const undo = (left: string) => setLinked((list) => list.filter((p) => p.left !== left));
  return (
    <div className="sq-q">
      <p className="sq-prompt">{version.prompt}</p>
      <div className="sq-match">
        <div>
          {pairs.map((p) => {
            const hit = linked.find((l) => l.left === p.left);
            return (
              <button
                key={p.left}
                className={`sq-tile sq-match-chip ${leftSel === p.left ? "is-picked" : ""}`}
                style={{ borderColor: accent }}
                disabled={disabled}
                onClick={() => {
                  if (hit) undo(p.left);
                  else setLeftSel(p.left);
                }}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div>
          {rights.map((right) => {
            const hit = linked.find((l) => l.right === right);
            return (
              <button
                key={right}
                className="sq-tile sq-match-chip"
                disabled={disabled || !!hit}
                onClick={() => {
                  if (!leftSel) return;
                  setLinked((list) => [...list.filter((p) => p.left !== leftSel && p.right !== right), { left: leftSel, right }]);
                  setLeftSel(null);
                }}
              >
                {hit ? `${hit.left} with ${right}` : right}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Fill({ version, accent, disabled, assist, onAnswer }: { version: Version; accent: string; disabled?: boolean; assist?: boolean; onAnswer: (r: Response) => void }) {
  const bank = useMemo(() => {
    const all = shuffle([...(version.bank ?? [])], mulberry32(hash(version.version_id) + 11));
    if (!assist) return all;
    const answer = typeof version.answer === "string" ? version.answer : version.accept?.[0] ?? "";
    const wrong = all.filter((tile) => tile !== answer);
    const drop = new Set(wrong.slice(0, Math.ceil(wrong.length / 2)));
    return all.filter((tile) => !drop.has(tile));
  }, [version, assist]);
  const [choice, setChoice] = useState<string | null>(null);
  const prompt = version.prompt ?? "";
  const [before, after] = prompt.split("___");
  return (
    <div className="sq-q">
      <p className="sq-prompt">
        {before}
        <span className="sq-blank">{choice ?? " "}</span>
        {after}
      </p>
      <div className="sq-bank">
        {bank.map((tile) => (
          <button key={tile} className={`sq-tile sq-press ${choice === tile ? "is-picked" : ""}`} style={{ borderColor: accent }} disabled={disabled} onClick={() => setChoice(tile)}>
            {tile}
          </button>
        ))}
      </div>
      <button className="sq-gold sq-press" disabled={disabled || !choice} onClick={() => choice && onAnswer({ type: "fill", text: choice })}>
        Lock in
      </button>
    </div>
  );
}

function Explain({ version, disabled, onAnswer }: { version: Version; disabled?: boolean; onAnswer: (r: Response) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="sq-q">
      <p className="sq-prompt">{version.prompt}</p>
      <textarea className="sq-area" maxLength={1200} value={text} disabled={disabled} onChange={(e) => setText(e.target.value)} placeholder="Say it in your own words" />
      <button className="sq-gold sq-press" disabled={disabled || text.trim().length === 0} onClick={() => onAnswer({ type: "explain", text: text.slice(0, 1200) })}>
        Save
      </button>
    </div>
  );
}

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}
