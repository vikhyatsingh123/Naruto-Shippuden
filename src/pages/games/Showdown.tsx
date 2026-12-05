import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { characters, type Character } from "../../data/characters";
import { profileOf } from "../../data/groups";
import { Portrait } from "../../features/characters/Portrait";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const EXCLUDE = new Set(["ichiraku-ramen", "akatsuki", "sand-siblings"]);
const totalOf = (c: Character) => (profileOf(c).stats ?? []).reduce((s, v) => s + v, 0);
const pool = characters.filter((c) => c.image && !EXCLUDE.has(c.slug) && totalOf(c) >= 8);

const ease = [0.2, 0.7, 0.2, 1] as const;

function shuffled() {
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Phase = "guess" | "reveal" | "over";

export function Showdown() {
  useTitle("Power Showdown");
  const { best, submit } = useBest("showdown");
  const deck = useRef<Character[]>([]);
  const draw = useCallback((avoid?: string) => {
    if (deck.current.length < 2) deck.current = shuffled();
    let c = deck.current.pop()!;
    if (c.slug === avoid) c = deck.current.pop() ?? c;
    return c;
  }, []);

  const [champ, setChamp] = useState(() => draw());
  const [chall, setChall] = useState(() => draw(champ.slug));
  const [phase, setPhase] = useState<Phase>("guess");
  const [streak, setStreak] = useState(0);
  const [right, setRight] = useState<boolean | null>(null);
  const [fresh, setFresh] = useState(false);

  const guess = useCallback(
    (higher: boolean) => {
      if (phase !== "guess") return;
      const a = totalOf(champ);
      const b = totalOf(chall);
      const correct = higher ? b >= a : b <= a;
      setRight(correct);
      setPhase("reveal");
      setTimeout(() => {
        if (correct) {
          setStreak((s) => s + 1);
          setChamp(chall);
          setChall(draw(chall.slug));
          setRight(null);
          setPhase("guess");
        } else {
          setFresh(submit(streak));
          setPhase("over");
        }
      }, 1500);
    },
    [phase, champ, chall, draw, streak, submit],
  );

  const restart = () => {
    deck.current = shuffled();
    const c = draw();
    setChamp(c);
    setChall(draw(c.slug));
    setStreak(0);
    setRight(null);
    setFresh(false);
    setPhase("guess");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key.toLowerCase() === "h") guess(true);
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "l") guess(false);
      if (e.key === "Enter" && phase === "over") restart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guess, phase]);

  const revealed = phase !== "guess";

  return (
    <GameShell eyebrow="Higher or lower" title="Power Showdown" intro="Every file has a total power rating. Does the challenger rate higher or lower than the champion? A tie counts as a win." best={best}>
      <div className="mx-auto grid max-w-4xl items-start gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-0">
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <Fighter key={champ.slug} character={champ} total={totalOf(champ)} revealed label="Champion" tone="leaf" />
          </AnimatePresence>
        </div>

        <div className="relative z-10 grid place-items-center py-2 md:px-8 md:pt-16">
          <span className="font-brush text-6xl leading-none text-paper md:text-7xl">VS</span>
          <p className="label mt-4 text-[0.65rem] text-mute">Streak</p>
          <p className="font-display text-7xl font-bold leading-none tabular-nums text-paper md:text-8xl">{streak}</p>
        </div>

        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <Fighter key={chall.slug} character={chall} total={totalOf(chall)} revealed={revealed} label="Challenger" tone={phase === "reveal" ? (right ? "good" : "bad") : "blood"} />
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === "over" ? (
          <motion.div key="over" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-10 text-center">
            <p className="font-brush text-5xl text-paper md:text-6xl">{streak > 0 ? `${streak} in a row` : "Wrong on the first call"}</p>
            {fresh && <p className="label mt-2 text-[0.75rem] text-leaf">New personal best</p>}
            <button type="button" onClick={restart} className="label sweep mt-6 inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
              <RotateCcw className="size-4" /> Play again
            </button>
          </motion.div>
        ) : (
          <motion.div key="buttons" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto mt-10 grid max-w-xl grid-cols-2 gap-3">
            <button type="button" disabled={phase !== "guess"} onClick={() => guess(true)} className="label sweep group flex h-16 items-center justify-center gap-3 border border-line text-[0.8rem] text-paper [--sweep-bg:var(--color-leaf)] hover:text-ink disabled:opacity-40">
              <ArrowUp className="size-5" /> Higher
            </button>
            <button type="button" disabled={phase !== "guess"} onClick={() => guess(false)} className="label sweep group flex h-16 items-center justify-center gap-3 border border-line text-[0.8rem] text-paper [--sweep-bg:var(--color-leaf)] hover:text-ink disabled:opacity-40">
              <ArrowDown className="size-5" /> Lower
            </button>
            <p className="label col-span-2 hidden text-center text-[0.6rem] text-mute md:block">Tip: press ↑ or ↓</p>
          </motion.div>
        )}
      </AnimatePresence>
    </GameShell>
  );
}

function Fighter({ character, total, revealed, label, tone }: { character: Character; total: number; revealed: boolean; label: string; tone: "leaf" | "blood" | "good" | "bad" }) {
  const num = useRef<HTMLSpanElement>(null);
  const info = profileOf(character);
  const border = { leaf: "var(--color-leaf)", blood: "#4f8fd6", good: "#5aa469", bad: "var(--color-blood)" }[tone];

  useEffect(() => {
    if (!revealed || !num.current) return;
    const el = num.current;
    const c = animate(0, total, { duration: 1, ease, onUpdate: (v) => (el.textContent = v.toFixed(1)) });
    return () => c.stop();
  }, [revealed, total]);

  return (
    <motion.div className="min-w-0" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.35, ease }}>
      <div className="panel-cut relative aspect-4/3 overflow-hidden bg-ink-2">
        <Portrait character={character} eager />
        <div className="halftone pointer-events-none absolute inset-0 text-ink/15" />
        <span className="label absolute left-3 top-3 bg-ink px-2 py-1 text-[0.6rem] text-paper-2">{label}</span>
      </div>
      <div className="border-t-2 bg-ink p-4" style={{ borderColor: border }}>
        <p className="truncate font-display text-3xl font-bold uppercase leading-tight text-paper">{character.name}</p>
        <p className="label truncate text-[0.6rem] text-mute">{info.title ?? (character.side === "hero" ? "Hero" : "Villain")}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className={clsx("font-display text-6xl font-bold leading-none tabular-nums", revealed ? "text-paper" : "text-paper/25")}>
            {revealed ? <span ref={num}>0.0</span> : "?"}
          </span>
          <span className="label text-[0.6rem] text-mute">total / 40</span>
        </div>
      </div>
    </motion.div>
  );
}
