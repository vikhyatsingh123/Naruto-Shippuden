import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight, Clock, Lock, Trophy } from "lucide-react";
import clsx from "clsx";
import { games, type GameKind } from "../data/games";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;

const bestOf = (keys: string[] = []) => {
  try {
    return Math.max(0, ...keys.map((k) => Number(localStorage.getItem(`best:${k}`)) || 0));
  } catch {
    return 0;
  }
};

export function Game() {
  useTitle("Games");
  const records = games.filter((g) => bestOf(g.bests) > 0).length;
  const live = games.filter((g) => g.status === "live").length;
  const [kind, setKind] = useState<GameKind | "All">("All");
  const kinds = ["All", ...new Set(games.map((g) => g.kind))] as (GameKind | "All")[];
  const shown = games.filter((g) => kind === "All" || g.kind === kind);

  return (
    <>
      <header className="relative overflow-hidden">
        <span aria-hidden className="pointer-events-none absolute -right-10 top-10 select-none font-kanji text-[26rem] leading-none text-paper/4">
          遊
        </span>
        <div className="relative mx-auto max-w-360 px-5 pb-14 pt-32 md:px-10 md:pb-20 md:pt-44">
          <p className="label mb-5 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-leaf" />
            The training grounds
          </p>
          <h1 className="font-brush text-[clamp(3.4rem,10vw,9rem)] leading-[0.9] text-paper">
            <span className="block overflow-hidden pb-3">
              <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.1 }}>
                Play
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-3 text-leaf">
              <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.25 }}>
                something.
              </motion.span>
            </span>
          </h1>
          <motion.p className="mt-6 max-w-lg text-lg text-paper-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            Short games built around the files in this archive. {live} to play, more added over time.{records > 0 && ` You have set records in ${records}.`}
          </motion.p>
        </div>
      </header>

      <div className="sticky top-(--nav-offset) z-30 mb-8 border-y border-line bg-ink/95 backdrop-blur-sm transition-[top] duration-300">
        <div className="mx-auto flex max-w-360 gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:px-10" role="tablist" aria-label="Filter games">
          {kinds.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={clsx("label relative shrink-0 px-4 py-4 transition-colors", kind === k ? "text-paper" : "text-mute hover:text-paper-2")}>
              {k}
              <span className="ml-2 opacity-50">{k === "All" ? games.length : games.filter((g) => g.kind === k).length}</span>
              {kind === k && <motion.span layoutId="game-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-leaf" />}
            </button>
          ))}
        </div>
      </div>

      <ul className="mx-auto grid max-w-360 gap-4 px-5 pb-32 md:grid-cols-2 md:gap-6 md:px-10">
        {shown.map((g, i) => {
          const body = (
            <>
              <span aria-hidden className={clsx("pointer-events-none absolute -bottom-10 -right-4 select-none font-kanji text-[14rem] leading-none transition-[color,transform] duration-700", g.status === "live" ? "text-paper/6 group-hover:rotate-6 group-hover:text-ink/20" : "text-paper/4")}>
                {g.kanji}
              </span>
              <div className="relative flex items-start justify-between">
                <span className="label text-[0.65rem] opacity-60">{g.kind}</span>
                {g.status === "live" ? (
                  <span className="label flex items-center gap-2 border border-current px-3 py-1.5 text-[0.6rem]">
                    <span className="size-1.5 animate-pulse rounded-full bg-current" />
                    Playable
                  </span>
                ) : (
                  <span className="label flex items-center gap-2 border border-line px-3 py-1.5 text-[0.6rem] text-mute">
                    <Lock className="size-3" />
                    Coming soon
                  </span>
                )}
              </div>
              <div className="relative mt-24 md:mt-32">
                <p className="label text-[0.65rem] opacity-60">{g.kana}</p>
                <h2 className="mt-1 font-display text-4xl font-bold uppercase leading-none md:text-5xl">{g.title}</h2>
                <p className="mt-4 max-w-md leading-relaxed opacity-80">{g.blurb}</p>
                <div className="mt-6 flex items-center justify-between">
                  <span className="label flex items-center gap-4 text-[0.65rem] opacity-70">
                    <span className="flex items-center gap-2">
                      <Clock className="size-3.5" />
                      {g.time}
                    </span>
                    {bestOf(g.bests) > 0 && (
                      <span className="flex items-center gap-2">
                        <Trophy className="size-3.5" />
                        Best {bestOf(g.bests)}
                      </span>
                    )}
                  </span>
                  {g.status === "live" && (
                    <span className="label flex items-center gap-2 text-[0.75rem]">
                      Play
                      <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </span>
                  )}
                </div>
              </div>
            </>
          );

          return (
            <motion.li key={g.slug} layout initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -60px 0px" }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay: (i % 2) * 0.1, layout: { duration: 0.4 } }}>
              {g.status === "live" ? (
                <Link to={`/game/${g.slug}`} className="group relative flex min-h-96 flex-col justify-between overflow-hidden border border-line bg-ink-2 p-6 transition-colors duration-500 hover:bg-leaf hover:text-ink md:p-8">
                  {body}
                </Link>
              ) : (
                <div className="relative flex min-h-96 flex-col justify-between overflow-hidden border border-dashed border-line p-6 text-paper-2 md:p-8">{body}</div>
              )}
            </motion.li>
          );
        })}
      </ul>
    </>
  );
}
