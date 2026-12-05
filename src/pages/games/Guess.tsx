import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, RotateCcw, X } from "lucide-react";
import clsx from "clsx";
import { characters, type Character } from "../../data/characters";
import { profileOf } from "../../data/groups";
import { GameShell } from "../../features/games/GameShell";
import { Portrait } from "../../features/characters/Portrait";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const ROUNDS = 8;
const HINTS = 5;
const EXCLUDE = new Set(["akatsuki", "sand-siblings", "ichiraku-ramen", "the-demon-brothers", "gold-and-silver-brothers", "sakon-and-ukon", "asura-path-of-pain"]);
const pool = characters.filter((c) => c.image && c.bio.join("").length > 60 && !EXCLUDE.has(c.slug));

const ease = [0.2, 0.7, 0.2, 1] as const;
const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function draw(): Character[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, ROUNDS);
}

function redact(text: string, name: string) {
  const parts = [name, ...name.split(/\s+/).filter((p) => p.length > 2)];
  const variants = [...new Set(parts.flatMap((p) => [p, p.normalize("NFKD").replace(/[̀-ͯ]/g, "")]))].sort((a, b) => b.length - a.length);
  return text.replace(new RegExp(variants.map(escape).join("|"), "gi"), "▮▮▮▮");
}

function hintsFor(c: Character): { label: string; text: string }[] {
  const p = profileOf(c);
  const sentences = c.bio.join(" ").match(/[^.!?]+[.!?]+/g) ?? [c.bio.join(" ")];
  let line = "";
  for (const s of sentences) {
    if ((line + s).length > 280) break;
    line += s;
    if (line.length > 120) break;
  }
  return [
    { label: "Their side", text: c.side === "hero" ? "Hero" : "Villain" },
    { label: "Who they are", text: [p.title, p.village].filter(Boolean).join(" · ") || "Nobody wrote a title for this one" },
    { label: "Known for", text: p.abilities?.slice(0, 3).join(", ") ?? "Nothing on file" },
    { label: "From the files", text: redact(line.trim() || c.bio[0], c.name) },
  ];
}

type Result = { character: Character; points: number };

export function Guess() {
  useTitle("Who's that shinobi?");
  const { best, submit } = useBest("guess");
  const [round, setRound] = useState<Character[]>(() => draw());
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(1);
  const [wrongs, setWrongs] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<null | { correct: boolean; points: number }>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [shake, setShake] = useState(0);
  const advanced = useRef(-1);
  const settled = useRef(-1); // the round already scored, so a double click cannot score it twice

  const current = round[index];
  const hints = useMemo(() => (current ? hintsFor(current) : []), [current]);
  const score = results.reduce((s, r) => s + r.points, 0);

  const finishRound = (correct: boolean, points: number) => {
    if (settled.current === index) return;
    settled.current = index;
    setVerdict({ correct, points });
    setResults((r) => [...r, { character: current, points }]);
  };

  const guess = (c: Character) => {
    if (verdict || settled.current === index) return;
    if (c.slug === current.slug) return finishRound(true, HINTS + 1 - shown);
    setWrongs((w) => (w.includes(c.name) ? w : [...w, c.name]));
    setShake((n) => n + 1);
    if (shown >= HINTS) finishRound(false, 0);
    else setShown((n) => n + 1);
  };

  const another = () => {
    if (verdict || settled.current === index) return;
    if (shown >= HINTS) finishRound(false, 0);
    else setShown((n) => n + 1);
  };

  const next = () => {
    if (advanced.current === index) return;
    advanced.current = index;
    if (index + 1 >= ROUNDS) {
      setFresh(submit(score));
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setShown(1);
    setWrongs([]);
    setVerdict(null);
  };

  const restart = () => {
    setRound(draw());
    setIndex(0);
    setShown(1);
    setWrongs([]);
    setVerdict(null);
    setResults([]);
    setFinished(false);
    settled.current = -1;
    advanced.current = -1;
  };

  useEffect(() => {
    if (!verdict || finished) return;
    const onKey = (e: KeyboardEvent) => e.key === "Enter" && next();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdict, finished, index, score]);

  if (finished) return <Finish results={results} score={score} best={best} fresh={fresh} onRestart={restart} />;

  const filter = verdict ? "none" : shown >= HINTS ? "blur(14px) saturate(0.7)" : "brightness(0)";

  return (
    <GameShell eyebrow="Trivia" title="Who's That Shinobi?" intro="Start with a silhouette. Every hint you ask for, or wrong guess you make, costs a point." best={best}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:self-start">
          <div className="panel-cut relative aspect-3/4 overflow-hidden bg-paper-2">
            <motion.div key={current.slug} className="size-full" initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 0.8, ease }} style={{ filter, transition: "filter 0.8s ease" }}>
              <Portrait character={current} eager />
            </motion.div>
            {!verdict && (
              <span aria-hidden className="absolute inset-0 grid place-items-center font-brush text-9xl text-ink/25">
                ?
              </span>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="label text-[0.7rem] text-paper-2">
              Round {index + 1} / {ROUNDS}
            </span>
            <span className="label text-[0.7rem] text-leaf">{score} pts</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {Array.from({ length: ROUNDS }, (_, i) => (
              <span key={i} className={clsx("h-1 flex-1", i < results.length ? (results[i].points > 0 ? "bg-leaf" : "bg-blood") : i === index ? "bg-paper/50" : "bg-line")} />
            ))}
          </div>
        </div>

        <div>
          <ol className="space-y-3">
            <AnimatePresence initial={false}>
              {hints.slice(0, Math.min(shown, 4)).map((h, i) => (
                <motion.li key={h.label} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease }} className="grid grid-cols-[2.5rem_1fr] gap-4 border border-line bg-ink-2 p-4 md:p-5">
                  <span className="font-brush text-4xl leading-none text-leaf">{i + 1}</span>
                  <div>
                    <p className="label text-[0.6rem] text-mute">{h.label}</p>
                    <p className="mt-1 text-lg leading-snug text-paper">{h.text}</p>
                  </div>
                </motion.li>
              ))}
              {shown >= HINTS && (
                <motion.li key="blur" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-[2.5rem_1fr] gap-4 border border-line bg-ink-2 p-4 md:p-5">
                  <span className="font-brush text-4xl leading-none text-leaf">5</span>
                  <div>
                    <p className="label text-[0.6rem] text-mute">A glimpse</p>
                    <p className="mt-1 text-lg leading-snug text-paper">The silhouette just came into focus. Last chance.</p>
                  </div>
                </motion.li>
              )}
            </AnimatePresence>
          </ol>

          {wrongs.length > 0 && !verdict && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {wrongs.map((w) => (
                <li key={w} className="label flex items-center gap-1.5 border border-blood/50 px-2.5 py-1 text-[0.6rem] text-blood line-through">
                  <X className="size-3" /> {w}
                </li>
              ))}
            </ul>
          )}

          <AnimatePresence mode="wait">
            {verdict ? (
              <motion.div key="verdict" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8 border-l-4 bg-ink-2 p-6 md:p-8" style={{ borderColor: verdict.correct ? "var(--color-leaf)" : "var(--color-blood)" }}>
                <p className={clsx("label text-[0.7rem]", verdict.correct ? "text-leaf" : "text-blood")}>{verdict.correct ? `Correct, +${verdict.points}` : "Not this time"}</p>
                <p className="mt-2 font-brush text-5xl leading-tight text-paper md:text-6xl">{current.name}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={next} autoFocus className="label sweep inline-flex h-12 items-center bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
                    {index + 1 >= ROUNDS ? "See results" : "Next shinobi"}
                  </button>
                  <Link to={`/characters/${current.slug}`} className="label sweep inline-flex h-12 items-center border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
                    Read their file
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key={current.slug + "-input"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8">
                <Combo shake={shake} onPick={guess} />
                <button type="button" onClick={another} className="label mt-4 text-[0.7rem] text-paper-2 underline decoration-line underline-offset-4 transition-colors hover:text-leaf">
                  {shown >= HINTS ? "Give up" : `Another hint (costs 1 point)`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </GameShell>
  );
}

function Combo({ onPick, shake }: { onPick: (c: Character) => void; shake: number }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    const starts = characters.filter((c) => normalize(c.name).startsWith(q));
    const rest = characters.filter((c) => !starts.includes(c) && normalize(c.name).includes(q));
    return [...starts, ...rest].slice(0, 6);
  }, [query]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    if (shake) {
      setQuery("");
      input.current?.focus();
    }
  }, [shake]);

  const pick = (c: Character) => {
    setQuery("");
    onPick(c);
  };

  return (
    <div className="relative">
      <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }}>
        <label className="group block">
          <span className="label text-mute transition-colors group-focus-within:text-leaf">Your guess</span>
          <span className="relative mt-2 block">
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, suggestions.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                } else if (e.key === "Enter" && suggestions[active]) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(suggestions[active]);
                }
              }}
              placeholder="Start typing a name"
              autoComplete="off"
              spellCheck={false}
              autoFocus
              className="peer block w-full border-b border-line bg-transparent py-2 text-2xl text-paper placeholder:text-mute/60 focus:outline-none"
            />
            <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-leaf transition-transform duration-500 ease-snap peer-focus:scale-x-100" />
          </span>
        </label>
      </motion.div>

      {suggestions.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 border border-line bg-ink-2 shadow-2xl shadow-black/60">
          {suggestions.map((c, i) => (
            <li key={c.slug}>
              <button type="button" onMouseMove={() => setActive(i)} onClick={() => pick(c)} className={clsx("flex w-full items-center gap-3 px-4 py-2.5 text-left", i === active && "bg-ink-3")}>
                <span className="size-8 shrink-0 overflow-hidden rounded-full bg-ink-3">{c.image && <img src={c.image} alt="" loading="lazy" className="size-full object-cover object-top blur-[3px]" />}</span>
                <span className="font-display text-lg font-semibold uppercase tracking-wide text-paper">{c.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Finish({ results, score, best, fresh, onRestart }: { results: Result[]; score: number; best: number; fresh: boolean; onRestart: () => void }) {
  const [copied, setCopied] = useState(false);
  const max = ROUNDS * HINTS;
  const title = score >= 34 ? "Hokage-level memory" : score >= 26 ? "Jōnin" : score >= 16 ? "Chūnin" : score >= 8 ? "Genin" : "Academy student";

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`I scored ${score}/${max} on Who's That Shinobi? ${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <GameShell eyebrow="Final tally" title="Who's That Shinobi?" best={best}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="font-display text-[10rem] font-bold leading-none tabular-nums text-paper md:text-[14rem]">
            {score}
            <span className="text-5xl text-mute md:text-7xl">/{max}</span>
          </p>
          <p className="mt-2 font-brush text-5xl text-leaf md:text-6xl">{title}</p>
          {fresh && <p className="label mt-3 text-[0.75rem] text-paper">New personal best</p>}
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

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {results.map((r, i) => (
            <motion.li key={r.character.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: i * 0.07 }}>
              <Link to={`/characters/${r.character.slug}`} className="group relative block">
                <div className="aspect-3/4 overflow-hidden bg-ink-2">
                  <Portrait character={r.character} className={clsx("transition-[filter,transform] duration-500 group-hover:scale-105", r.points === 0 && "grayscale")} />
                </div>
                <span className={clsx("label absolute left-2 top-2 px-2 py-1 text-[0.65rem]", r.points > 0 ? "bg-leaf text-ink" : "bg-blood text-paper")}>{r.points > 0 ? `+${r.points}` : "miss"}</span>
                <p className="mt-2 truncate font-display text-base font-bold uppercase text-paper">{r.character.name}</p>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </GameShell>
  );
}
