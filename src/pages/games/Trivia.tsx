import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, RotateCcw, X } from "lucide-react";
import clsx from "clsx";
import { Portrait } from "../../features/characters/Portrait";
import { GameShell } from "../../features/games/GameShell";
import { buildQuestions, type TriviaQuestion } from "../../features/games/triviaData";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const ROUND = 10;
const SECONDS = 15;
const ease = [0.2, 0.7, 0.2, 1] as const;

type Answer = { q: TriviaQuestion; chosen: string | null; points: number };

export function Trivia() {
  useTitle("Shinobi Trivia");
  const { best, submit } = useBest("trivia");
  const [questions, setQuestions] = useState(() => buildQuestions(ROUND));
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [chosen, setChosen] = useState<string | null | undefined>(undefined); // undefined = still open
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [fresh, setFresh] = useState(false);
  const [finished, setFinished] = useState(false);
  const lockedIndex = useRef(-1);
  const advanced = useRef(-1); // one Enter press must not advance twice (button click plus key listener)

  const q = questions[index];
  const open = chosen === undefined;
  const score = answers.reduce((s, a) => s + a.points, 0);

  const answer = (pick: string | null) => {
    if (lockedIndex.current === index) return;
    lockedIndex.current = index;
    const points = pick === q.answer ? 10 + Math.round((left / SECONDS) * 5) : 0;
    setChosen(pick);
    setAnswers((a) => [...a, { q, chosen: pick, points }]);
  };

  const next = () => {
    if (advanced.current === index) return;
    advanced.current = index;
    if (index + 1 >= questions.length) {
      setFresh(submit(score));
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setChosen(undefined);
    setLeft(SECONDS);
  };

  const restart = () => {
    setQuestions(buildQuestions(ROUND));
    setIndex(0);
    setLeft(SECONDS);
    setChosen(undefined);
    setAnswers([]);
    setFinished(false);
    setFresh(false);
    lockedIndex.current = -1;
    advanced.current = -1;
  };

  // Countdown for the open question.
  useEffect(() => {
    if (!open || finished) return;
    const t = setInterval(() => setLeft((l) => Math.max(l - 0.1, 0)), 100);
    return () => clearInterval(t);
  }, [open, finished, index]);

  useEffect(() => {
    if (open && left <= 0 && !finished) answer(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (open && n >= 1 && n <= 4) answer(q.options[n - 1]);
      if (!open && e.key === "Enter") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, finished, index, q, left]);

  if (finished) return <Finish answers={answers} score={score} best={best} fresh={fresh} onRestart={restart} />;

  return (
    <GameShell eyebrow="Trivia" title="Shinobi Trivia" intro="Ten questions built from the archive. Answer faster for a few bonus points." best={best}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center gap-4">
          <span className="label text-[0.7rem] tabular-nums text-paper-2">
            {index + 1} / {ROUND}
          </span>
          <div className="relative h-1.5 flex-1 overflow-hidden bg-line">
            <div className={clsx("absolute inset-y-0 left-0 transition-[width] duration-100 ease-linear", left < 5 ? "bg-blood" : "bg-leaf")} style={{ width: `${(left / SECONDS) * 100}%` }} />
          </div>
          <span className="font-display text-3xl font-bold leading-none tabular-nums text-paper">{score}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35, ease }}>
            <div className={clsx("grid gap-6", q.character && "sm:grid-cols-[9rem_1fr] sm:items-center")}>
              {q.character && (
                <div className="panel-cut mx-auto aspect-3/4 w-36 overflow-hidden bg-ink-2 sm:mx-0 sm:w-full">
                  <Portrait character={q.character} eager />
                </div>
              )}
              <h2 className="font-display text-[clamp(1.8rem,4.2vw,3.2rem)] font-bold uppercase leading-[1.05] text-paper">{q.prompt}</h2>
            </div>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {q.options.map((o, i) => {
                const isAnswer = !open && o === q.answer;
                const wrong = !open && o === chosen && o !== q.answer;
                return (
                  <li key={o}>
                    <button
                      type="button"
                      disabled={!open}
                      onClick={() => answer(o)}
                      className={clsx(
                        "group flex min-h-20 w-full items-center gap-4 border p-4 text-left transition-colors disabled:cursor-default",
                        isAnswer ? "border-leaf bg-leaf text-ink" : wrong ? "border-blood bg-blood text-paper" : open ? "border-line hover:border-leaf hover:bg-ink-2" : "border-line opacity-50",
                      )}
                    >
                      <span className={clsx("font-display text-3xl font-bold leading-none", isAnswer ? "text-ink" : wrong ? "text-paper" : "text-leaf")}>{i + 1}</span>
                      <span className="flex-1 text-lg leading-snug">{o}</span>
                      {isAnswer && <Check className="size-5" />}
                      {wrong && <X className="size-5" />}
                    </button>
                  </li>
                );
              })}
            </ul>

            {!open && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-wrap items-center justify-between gap-4 border-l-2 border-paper/30 pl-4">
                <p className="max-w-md text-paper-2">{chosen === null ? "Out of time. " : ""}{q.note}</p>
                <button type="button" onClick={next} autoFocus className="label sweep inline-flex h-12 items-center bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
                  {index + 1 >= ROUND ? "See results" : "Next question"}
                </button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </GameShell>
  );
}

function Finish({ answers, score, best, fresh, onRestart }: { answers: Answer[]; score: number; best: number; fresh: boolean; onRestart: () => void }) {
  const [copied, setCopied] = useState(false);
  const correct = answers.filter((a) => a.points > 0).length;
  const missed = useMemo(() => answers.filter((a) => a.points === 0), [answers]);
  const title = correct >= 9 ? "Walking archive" : correct >= 7 ? "Jōnin scholar" : correct >= 5 ? "Chūnin" : correct >= 3 ? "Genin" : "Back to the Academy";

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`I got ${correct}/${ROUND} on Shinobi Trivia (${score} pts). ${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <GameShell eyebrow="Final tally" title="Shinobi Trivia" best={best}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="font-display text-[10rem] font-bold leading-none tabular-nums text-paper md:text-[13rem]">
            {correct}
            <span className="text-5xl text-mute md:text-7xl">/{ROUND}</span>
          </p>
          <p className="mt-2 font-brush text-5xl text-leaf md:text-6xl">{title}</p>
          <p className="label mt-3 text-[0.75rem] text-paper-2">{score} points {fresh && <span className="ml-3 text-leaf">New personal best</span>}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" onClick={onRestart} className="label sweep inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
              <RotateCcw className="size-4" /> Play again
            </button>
            <button type="button" onClick={share} className="label sweep inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copied" : "Share score"}
            </button>
          </div>
        </div>

        <div>
          <h3 className="label mb-4 border-b border-line pb-3 text-paper">{missed.length ? "What you missed" : "Flawless"}</h3>
          {missed.length === 0 && <p className="text-lg text-paper-2">Not a single miss. Try again for a different set of questions.</p>}
          <ul className="space-y-3">
            {missed.map((a, i) => (
              <motion.li key={a.q.prompt} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease }} className="border border-line bg-ink-2 p-4">
                <p className="font-display text-xl font-semibold uppercase leading-snug text-paper">{a.q.prompt}</p>
                <p className="mt-2 text-sm text-paper-2">
                  <span className="text-leaf">{a.q.answer}</span>
                  {a.chosen && <span className="text-mute"> · you said {a.chosen}</span>}
                  {!a.chosen && <span className="text-mute"> · time ran out</span>}
                </p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </GameShell>
  );
}
