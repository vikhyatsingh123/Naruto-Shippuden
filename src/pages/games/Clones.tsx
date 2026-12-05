import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import clsx from "clsx";
import { characters, type Character } from "../../data/characters";
import { Portrait } from "../../features/characters/Portrait";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const pool = characters.filter((c) => c.image);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const countFor = (round: number) => Math.min(3 + Math.floor(round / 2), 6);

type Phase = "idle" | "show" | "hide" | "shuffle" | "pick" | "win" | "lose";

export function Clones() {
  useTitle("Shadow Clone Shuffle");
  const { best, submit } = useBest("clones");
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>("idle");
  const [character, setCharacter] = useState<Character>(() => pool[0]);
  const [real, setReal] = useState(0);
  const [slots, setSlots] = useState<number[]>([0, 1, 2]); // slots[cardId] = position
  const [duration, setDuration] = useState(400);
  const [fresh, setFresh] = useState(false);
  const run = useRef(0);

  const n = countFor(round);

  const play = useCallback(
    async (r: number) => {
      const token = ++run.current;
      const alive = () => run.current === token;
      const count = countFor(r);
      const who = pool[Math.floor(Math.random() * pool.length)];
      setCharacter(who);
      setReal(Math.floor(Math.random() * count));
      setSlots(Array.from({ length: count }, (_, i) => i));
      setRound(r);
      setPhase("show");
      await sleep(1500);
      if (!alive()) return;
      setPhase("hide");
      await sleep(700);
      if (!alive()) return;
      setPhase("shuffle");
      const swaps = 5 + r * 2;
      const ms = Math.max(170, 450 - r * 40);
      setDuration(ms);
      let cur = Array.from({ length: count }, (_, i) => i);
      for (let s = 0; s < swaps; s++) {
        const a = Math.floor(Math.random() * count);
        let b = Math.floor(Math.random() * count);
        while (b === a) b = Math.floor(Math.random() * count);
        cur = [...cur];
        [cur[a], cur[b]] = [cur[b], cur[a]];
        setSlots(cur);
        await sleep(ms + 60);
        if (!alive()) return;
      }
      setPhase("pick");
    },
    [],
  );

  useEffect(() => () => void run.current++, []);

  const choose = async (id: number) => {
    if (phase !== "pick") return;
    if (id === real) {
      setPhase("win");
      await sleep(1200);
      play(round + 1);
    } else {
      setFresh(submit(round - 1));
      setPhase("lose");
    }
  };

  const start = () => {
    setFresh(false);
    play(1);
  };

  const faceUp = phase === "show" || phase === "win" || phase === "lose";
  const gap = 12;

  return (
    <GameShell eyebrow="Focus" title="Shadow Clone Shuffle" intro="One clone is the real one, marked while the cards are face up. Watch it through every swap, then pick it. Each round adds a clone and speeds things up." best={best}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="label text-[0.65rem] text-mute">Round</p>
          <p className="font-display text-6xl font-bold leading-none tabular-nums text-paper">{phase === "idle" ? "–" : round}</p>
        </div>
        <p className="label max-w-xs text-right text-[0.75rem] text-leaf">
          {phase === "idle" && "Ready when you are"}
          {phase === "show" && "Remember the real one"}
          {phase === "hide" && "Here they go…"}
          {phase === "shuffle" && "Keep your eyes on it"}
          {phase === "pick" && "Which one is real?"}
          {phase === "win" && "Sharp eyes"}
          {phase === "lose" && <span className="text-blood">That was a clone</span>}
        </p>
      </div>

      <div className="relative border border-line bg-ink-2 p-4 md:p-8">
        <div className="relative mx-auto w-full" style={{ aspectRatio: `${n * 3} / 4.4`, maxWidth: `${n * 200}px` }}>
          {slots.map((slot, id) => {
            const isReal = id === real;
            return (
              <div key={id} className="absolute top-0 h-full" style={{ width: `calc(${100 / n}% - ${gap}px)`, left: `calc(${(slot * 100) / n}% + ${gap / 2}px)`, transition: `left ${duration}ms cubic-bezier(0.45, 0, 0.2, 1)` }}>
                <motion.button
                  type="button"
                  disabled={phase !== "pick"}
                  onClick={() => choose(id)}
                  aria-label={phase === "pick" ? `Clone ${slot + 1}` : undefined}
                  className="relative block size-full [transform-style:preserve-3d] disabled:cursor-default"
                  style={{ perspective: 800 }}
                  animate={{ rotateY: faceUp ? 0 : 180, scale: phase === "shuffle" ? 0.94 : 1 }}
                  transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
                  whileHover={phase === "pick" ? { y: -6 } : undefined}
                >
                  <span className={clsx("absolute inset-0 overflow-hidden border-2 [backface-visibility:hidden]", faceUp && isReal && phase !== "win" ? "border-leaf" : phase === "win" && isReal ? "border-leaf" : phase === "lose" && isReal ? "border-leaf" : "border-line")}>
                    <Portrait character={character} eager />
                    {faceUp && isReal && (
                      <span className="label absolute inset-x-0 top-0 bg-leaf py-1 text-center text-[0.65rem] text-ink">Real</span>
                    )}
                    {(phase === "win" || phase === "lose") && !isReal && <span className="absolute inset-0 grid place-items-center bg-ink/60 font-kanji text-6xl text-paper/60">影</span>}
                  </span>
                  <span className="absolute inset-0 grid place-items-center overflow-hidden border border-line bg-ink [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span className="halftone absolute inset-0 text-paper/8" />
                    <span className="relative font-kanji text-5xl text-leaf/70 md:text-7xl">忍</span>
                  </span>
                </motion.button>
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {(phase === "idle" || phase === "lose") && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 grid place-items-center bg-ink/85 p-6 text-center backdrop-blur-[2px]">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                {phase === "lose" ? (
                  <>
                    <p className="label text-[0.7rem] text-mute">Rounds cleared</p>
                    <p className="font-display text-8xl font-bold leading-none tabular-nums text-paper md:text-9xl">{round - 1}</p>
                    <p className="mt-2 font-brush text-4xl text-leaf md:text-5xl">{round - 1 >= 8 ? "Sharingan eyes" : round - 1 >= 5 ? "Sharp eyes" : round - 1 >= 2 ? "Not bad" : "Fooled right away"}</p>
                    {fresh && <p className="label mt-3 text-[0.75rem] text-paper">New personal best</p>}
                  </>
                ) : (
                  <>
                    <p className="font-brush text-5xl text-paper md:text-6xl">Which one is real?</p>
                    <p className="mx-auto mt-3 max-w-sm text-paper-2">The real clone is marked with a tag. Then everything flips and the swapping starts.</p>
                  </>
                )}
                <button type="button" onClick={start} autoFocus className="label sweep mt-8 inline-flex h-12 items-center gap-2 bg-leaf px-7 text-[0.75rem] text-ink hover:text-paper">
                  {phase === "lose" && <RotateCcw className="size-4" />}
                  {phase === "lose" ? "Try again" : "Start"}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameShell>
  );
}
