import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import clsx from "clsx";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const seals = [
  ["子", "Rat"], ["丑", "Ox"], ["寅", "Tiger"], ["卯", "Hare"],
  ["辰", "Dragon"], ["巳", "Snake"], ["午", "Horse"], ["未", "Ram"],
  ["申", "Monkey"], ["酉", "Bird"], ["戌", "Dog"], ["亥", "Boar"],
] as const;

// Q W E R / A S D F / Z X C V, laid out like the tiles.
const keys = "qwerasdfzxcv".split("");

const jutsu = ["Transformation", "Clone", "Substitution", "Body Flicker", "Fireball", "Water Dragon", "Chidori", "Rasengan", "Summoning", "Shadow Clone", "Amaterasu", "Edo Tensei"];

type Phase = "idle" | "show" | "input" | "pause" | "over";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const START = 3;

export function Seals() {
  useTitle("Hand Seal Memory");
  const { best, submit } = useBest("seals");
  const [phase, setPhase] = useState<Phase>("idle");
  const [seq, setSeq] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [sound, setSound] = useState(true);
  const [fresh, setFresh] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  const round = Math.max(seq.length - START + 1, 0);
  const cleared = Math.max(round - 1, 0);

  const tone = useCallback(
    (i: number, ms = 220, type: OscillatorType = "triangle") => {
      if (!sound) return;
      try {
        const ctx = (audio.current ??= new AudioContext());
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = 196 * 2 ** (i / 12);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + ms / 1000 + 0.05);
      } catch {
        /* audio is optional */
      }
    },
    [sound],
  );

  const start = () => {
    setSeq(Array.from({ length: START }, () => Math.floor(Math.random() * 12)));
    setFresh(false);
    setStep(0);
    setPhase("show");
  };

  // Play the sequence back.
  useEffect(() => {
    if (phase !== "show") return;
    let cancelled = false;
    (async () => {
      await sleep(700);
      const hold = Math.max(240, 560 - round * 22);
      for (const i of seq) {
        if (cancelled) return;
        setLit(i);
        tone(i, hold);
        await sleep(hold);
        setLit(null);
        await sleep(160);
      }
      if (!cancelled) {
        setStep(0);
        setPhase("input");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, seq]);

  const press = useCallback(
    async (i: number) => {
      if (phase !== "input") return;
      if (seq[step] === i) {
        setLit(i);
        tone(i, 180);
        setTimeout(() => setLit(null), 180);
        if (step + 1 === seq.length) {
          setPhase("pause");
          await sleep(900);
          setSeq((s) => [...s, Math.floor(Math.random() * 12)]);
          setPhase("show");
        } else setStep(step + 1);
      } else {
        setWrong(i);
        tone(0, 500, "sawtooth");
        setFresh(submit(round - 1));
        setPhase("over");
        setTimeout(() => setWrong(null), 700);
      }
    },
    [phase, seq, step, tone, submit, round],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const i = keys.indexOf(e.key.toLowerCase());
      if (i >= 0) press(i);
      if ((e.key === "Enter" || e.key === " ") && (phase === "idle" || phase === "over")) {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, phase]);

  const status =
    phase === "idle" ? "Ready when you are" : phase === "show" ? "Watch closely" : phase === "input" ? "Your turn" : phase === "pause" ? "Seal complete" : "The jutsu fizzled";

  return (
    <GameShell eyebrow="Memory" title="Hand Seal Memory" intro="Each round shows a longer chain of seals. Repeat them exactly. Click the tiles, or use Q W E R, A S D F and Z X C V." best={best}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="label text-[0.65rem] text-mute">Round</p>
          <p className="font-display text-8xl font-bold leading-none tabular-nums text-paper md:text-[9rem]">{phase === "idle" ? "–" : phase === "over" ? cleared : round}</p>
          <AnimatePresence mode="wait">
            <motion.div key={phase + round} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-6">
              <p className={clsx("label text-[0.75rem]", phase === "over" ? "text-blood" : "text-leaf")}>{status}</p>
              {phase !== "idle" && phase !== "over" && <p className="mt-2 font-brush text-4xl text-paper">{jutsu[Math.min(Math.max(round - 1, 0), jutsu.length - 1)]} Jutsu</p>}
              {phase === "over" && (
                <p className="mt-2 font-brush text-4xl text-paper">
                  {cleared > 0 ? `${cleared} ${cleared === 1 ? "round" : "rounds"} cleared` : "Not a single round"}
                  {fresh && <span className="mt-1 block text-2xl text-leaf">New personal best</span>}
                </p>
              )}
              {phase === "input" && (
                <div className="mt-5 flex gap-1.5" aria-label={`${step} of ${seq.length} seals`}>
                  {seq.map((_, i) => (
                    <span key={i} className={clsx("h-1.5 flex-1 transition-colors", i < step ? "bg-leaf" : "bg-line")} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex flex-wrap gap-3">
            {(phase === "idle" || phase === "over") && (
              <button type="button" onClick={start} className="label sweep inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
                {phase === "over" && <RotateCcw className="size-4" />}
                {phase === "over" ? "Try again" : "Start"}
              </button>
            )}
            <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={sound ? "Mute sounds" : "Unmute sounds"} className="grid size-12 place-items-center border border-line text-paper-2 transition-colors hover:border-paper/40 hover:text-paper">
              {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            </button>
          </div>
        </aside>

        <div className="grid grid-cols-4 gap-2 md:gap-3" role="group" aria-label="Hand seals">
          {seals.map(([kanji, name], i) => {
            const on = lit === i;
            const bad = wrong === i;
            return (
              <motion.button
                key={name}
                type="button"
                onClick={() => press(i)}
                disabled={phase !== "input"}
                aria-label={name}
                className={clsx(
                  "group relative aspect-[5/4] overflow-hidden border transition-colors duration-100 disabled:cursor-default",
                  on ? "border-leaf bg-leaf text-ink" : bad ? "border-blood bg-blood text-paper" : "border-line bg-ink-2 text-paper hover:border-paper/40",
                  phase === "input" && !on && !bad && "hover:bg-ink-3",
                )}
                animate={bad ? { x: [0, -8, 8, -6, 6, 0] } : { scale: on ? 1.05 : 1 }}
                transition={{ duration: bad ? 0.4 : 0.12 }}
                whileTap={phase === "input" ? { scale: 0.94 } : undefined}
              >
                <span className="absolute left-2 top-1.5 font-display text-xs font-semibold uppercase tracking-widest opacity-50 md:left-3 md:top-2">{keys[i]}</span>
                <span className="grid size-full place-items-center font-kanji text-5xl leading-none md:text-7xl">{kanji}</span>
                <span className="label absolute inset-x-0 bottom-1.5 text-center text-[0.55rem] opacity-60 md:bottom-2.5 md:text-[0.65rem]">{name}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
