import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Trophy } from "lucide-react";
import clsx from "clsx";
import { characters, type Character } from "../../data/characters";
import { Portrait } from "../../features/characters/Portrait";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const pool = characters.filter((c) => c.image);
const levels = [
  { pairs: 6, name: "Genin", cols: "grid-cols-4" },
  { pairs: 8, name: "Chūnin", cols: "grid-cols-4" },
  { pairs: 10, name: "Jōnin", cols: "grid-cols-4 sm:grid-cols-5" },
] as const;

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const ease = [0.2, 0.7, 0.2, 1] as const;

export function Match() {
  useTitle("Memory Match");
  const [pairs, setPairs] = useState<number | null>(null);
  return pairs ? <Board pairs={pairs} onExit={() => setPairs(null)} /> : <Pick onPick={setPairs} />;
}

function Pick({ onPick }: { onPick: (p: number) => void }) {
  return (
    <GameShell eyebrow="Memory" title="Memory Match" intro="Flip two cards at a time. Match every pair of portraits using as few moves as you can. Pick a rank to begin.">
      <ul className="grid gap-3 md:grid-cols-3">
        {levels.map((l, i) => (
          <PickCard key={l.pairs} index={i} onPick={() => onPick(l.pairs)} />
        ))}
      </ul>
    </GameShell>
  );
}

function PickCard({ index, onPick }: { index: number; onPick: () => void }) {
  const l = levels[index];
  const { best } = useBest(`match-${l.pairs}`);
  return (
    <motion.li initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.1, duration: 0.6, ease }}>
      <button type="button" onClick={onPick} className="sweep group flex w-full flex-col items-start gap-10 border border-line p-6 text-left [--sweep-bg:var(--color-leaf)] hover:text-ink">
        <span className="font-brush text-7xl leading-none opacity-40">{l.pairs}</span>
        <span>
          <span className="block font-display text-4xl font-bold uppercase">{l.name}</span>
          <span className="label mt-1 block text-[0.65rem] opacity-70">
            {l.pairs} pairs · {l.pairs * 2} cards
          </span>
          {best > 0 && (
            <span className="label mt-3 flex items-center gap-2 text-[0.65rem]">
              <Trophy className="size-3.5" /> Best {best}
            </span>
          )}
        </span>
      </button>
    </motion.li>
  );
}

type Card = { id: string; character: Character };

function Board({ pairs, onExit }: { pairs: number; onExit: () => void }) {
  const level = levels.find((l) => l.pairs === pairs)!;
  const { best, submit } = useBest(`match-${pairs}`);
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<null | { score: number; fresh: boolean }>(null);
  const locked = useRef(false);

  const deal = useCallback(() => {
    const chosen = shuffle(pool).slice(0, pairs);
    setCards(shuffle(chosen.flatMap((c) => [{ id: `${c.slug}-a`, character: c }, { id: `${c.slug}-b`, character: c }])));
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setDone(null);
    locked.current = false;
  }, [pairs]);

  useEffect(deal, [deal]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const flip = (i: number) => {
    if (locked.current || open.includes(i) || matched.has(cards[i].character.slug)) return;
    setRunning(true);
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;

    setMoves((m) => m + 1);
    locked.current = true;
    const [a, b] = next.map((n) => cards[n]);
    if (a.character.slug === b.character.slug) {
      setTimeout(() => {
        const m = new Set(matched).add(a.character.slug);
        setMatched(m);
        setOpen([]);
        locked.current = false;
        if (m.size === pairs) {
          setRunning(false);
          const score = Math.round((1000 * pairs) / (moves + 1));
          setDone({ score, fresh: submit(score) });
        }
      }, 450);
    } else {
      setTimeout(() => {
        setOpen([]);
        locked.current = false;
      }, 950);
    }
  };

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <GameShell eyebrow={level.name} title="Memory Match" best={best}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-8">
          <Stat label="Moves" value={moves} />
          <Stat label="Time" value={time} />
          <Stat label="Pairs" value={`${matched.size}/${pairs}`} />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={deal} className="label sweep inline-flex h-10 items-center gap-2 border border-line px-4 text-[0.7rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
            <RotateCcw className="size-3.5" /> New deal
          </button>
          <button type="button" onClick={onExit} className="label inline-flex h-10 items-center border border-line px-4 text-[0.7rem] text-paper-2 transition-colors hover:border-paper/40 hover:text-paper">
            Change rank
          </button>
        </div>
      </div>

      <div className={clsx("relative mx-auto grid max-w-4xl gap-2 md:gap-3", level.cols)} style={{ perspective: 1200 }}>
        {cards.map((c, i) => {
          const up = open.includes(i) || matched.has(c.character.slug);
          const ok = matched.has(c.character.slug);
          return (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => flip(i)}
              aria-label={up ? c.character.name : "Face-down card"}
              className="relative aspect-3/4 [transform-style:preserve-3d]"
              animate={{ rotateY: up ? 180 : 0 }}
              transition={{ duration: 0.5, ease }}
              whileHover={up ? undefined : { y: -4 }}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <span className="absolute inset-0 grid place-items-center overflow-hidden border border-line bg-ink-2 [backface-visibility:hidden]">
                <span className="halftone absolute inset-0 text-paper/8" />
                <span className="relative font-kanji text-5xl text-leaf/70 md:text-6xl">忍</span>
              </span>
              <span className={clsx("absolute inset-0 overflow-hidden border-2 [backface-visibility:hidden] [transform:rotateY(180deg)]", ok ? "border-leaf" : "border-paper/50")}>
                <Portrait character={c.character} className={ok ? "" : ""} />
                <span className="label absolute inset-x-0 bottom-0 truncate bg-ink px-2 py-1 text-center text-[0.55rem] text-paper md:text-[0.65rem]">{c.character.name}</span>
              </span>
            </motion.button>
          );
        })}

        <AnimatePresence>
          {done && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 grid place-items-center bg-ink/85 p-6 text-center backdrop-blur-[2px]">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                <p className="label text-[0.7rem] text-mute">Cleared in</p>
                <p className="font-display text-8xl font-bold leading-none tabular-nums text-paper">
                  {moves} <span className="text-3xl text-mute">moves</span>
                </p>
                <p className="mt-2 font-brush text-4xl text-leaf md:text-5xl">{moves === pairs ? "Perfect memory" : moves <= pairs * 1.6 ? "Sharp eyes" : "Got there"}</p>
                <p className="label mt-3 text-[0.7rem] text-paper-2">
                  {time} · score {done.score}
                </p>
                {done.fresh && <p className="label mt-2 text-[0.75rem] text-leaf">New personal best</p>}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={deal} className="label sweep inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
                    <RotateCcw className="size-4" /> Deal again
                  </button>
                  <button type="button" onClick={onExit} className="label inline-flex h-12 items-center border border-line px-5 text-[0.75rem] text-paper-2 hover:border-paper/40 hover:text-paper">
                    Change rank
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameShell>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="label text-[0.6rem] text-mute">{label}</p>
      <p className="font-display text-4xl font-bold leading-none tabular-nums text-paper">{value}</p>
    </div>
  );
}
