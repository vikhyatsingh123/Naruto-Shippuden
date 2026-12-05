import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Copy, RotateCcw, Swords } from "lucide-react";
import { CountUp } from "../../../components/CountUp";
import { getCharacter, sideColor } from "../../../data/characters";
import { profileOf } from "../../../data/groups";
import { Portrait } from "../../characters/Portrait";
import { axes, candidates, foods, natureKanji } from "./data";
import type { Outcome, Profile } from "./engine";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function Result({ profile, outcome, onRestart }: { profile: Profile; outcome: Outcome; onRestart: () => void }) {
  const [copied, setCopied] = useState(false);
  const top = outcome.matches[0];
  const character = getCharacter(top.slug);
  if (!character) return null;

  const info = profileOf(character);
  const vector = candidates[top.slug];
  const color = sideColor(character.side);
  const food = foods.find((f) => f.key === profile.food)?.label ?? "";
  const strongest = [...axes].sort((a, b) => outcome.traits[b] - outcome.traits[a]).slice(0, 2);
  const others = outcome.matches.slice(1);

  const share = async () => {
    const text = `I took the Naruto personality test and matched ${character.name} at ${top.percent}%. ${window.location.origin}/game/quiz`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard is unavailable on insecure origins */
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" style={{ "--side": color } as React.CSSProperties}>
      <motion.div className="relative mx-auto w-full max-w-md self-start lg:sticky lg:top-28" initial={{ opacity: 0, scale: 0.92, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, ease }}>
        <div className="panel-cut relative aspect-3/4 overflow-hidden bg-ink-2">
          <motion.div className="size-full" initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease }}>
            <Portrait character={character} eager />
          </motion.div>
          <div className="halftone pointer-events-none absolute inset-0 text-ink/15" />
          <span aria-hidden className="absolute right-0 top-0 bg-ink px-3 pb-2 pt-1 font-kanji text-6xl leading-none text-leaf">
            {natureKanji[outcome.nature]}
          </span>
        </div>
        <motion.div className="absolute -bottom-5 -left-3 bg-leaf px-5 py-3 text-ink" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.6, ease }}>
          <p className="font-display text-6xl font-bold leading-none tabular-nums">
            <CountUp value={top.percent} delay={0.9} />
            <span className="text-3xl">%</span>
          </p>
          <p className="label text-[0.6rem]">match</p>
        </motion.div>
      </motion.div>

      <div className="min-w-0 pt-4">
        <motion.p className="label text-leaf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          {profile.name}, you are
        </motion.p>
        <motion.h2 className="mt-3 font-brush text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] text-paper" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.4 }}>
          {character.name}
        </motion.h2>
        {info.title && <p className="mt-3 font-display text-xl uppercase tracking-wide text-paper-2">{info.title}</p>}

        <p className="mt-8 max-w-[56ch] text-lg leading-relaxed text-paper-2">
          Your answers leaned hardest on <span className="text-paper">{strongest[0].toLowerCase()}</span> and <span className="text-paper">{strongest[1].toLowerCase()}</span>, which is exactly where {character.name.split(" ")[0]} lives too.
        </p>

        <ul className="mt-8 flex flex-wrap gap-2">
          {[
            ["Nature", outcome.nature],
            ["Rank", outcome.rank],
            ["Fuel", food],
          ].map(([k, v], i) => (
            <motion.li key={k} className="border border-line px-4 py-2.5" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}>
              <span className="label block text-[0.55rem] text-mute">{k}</span>
              <span className="font-display text-xl font-bold uppercase text-paper">{v}</span>
            </motion.li>
          ))}
        </ul>

        <div className="mt-12">
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <h3 className="label text-paper">You vs {character.name.split(" ")[0]}</h3>
            <span className="label flex gap-4 text-[0.6rem] text-mute">
              <span className="flex items-center gap-1.5"><i className="size-2 bg-leaf" />You</span>
              <span className="flex items-center gap-1.5"><i className="size-2 bg-paper" />Them</span>
            </span>
          </div>
          <ul className="space-y-3.5">
            {axes.map((axis, i) => (
              <li key={axis} className="grid grid-cols-[5.5rem_1fr] items-center gap-4">
                <span className="label text-[0.65rem] text-paper-2">{axis}</span>
                <div className="space-y-1">
                  <Bar value={outcome.traits[axis]} className="bg-leaf" delay={0.5 + i * 0.07} />
                  <Bar value={vector[i]} className="bg-paper/70" delay={0.6 + i * 0.07} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {info.abilities && (
          <div className="mt-12">
            <h3 className="label mb-4 border-b border-line pb-3 text-paper">What you would be known for</h3>
            <ul className="flex flex-wrap gap-2">
              {info.abilities.slice(0, 4).map((a) => (
                <li key={a} className="border border-line px-3.5 py-2 font-display text-lg font-semibold uppercase tracking-wide text-paper">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12">
          <h3 className="label mb-4 border-b border-line pb-3 text-paper">Close runners-up</h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {others.map((m) => {
              const c = getCharacter(m.slug);
              return c ? (
                <li key={m.slug}>
                  <Link to={`/characters/${c.slug}`} className="group flex items-center gap-3 border border-line p-2.5 transition-colors hover:border-paper/40 hover:bg-ink-2">
                    <span className="size-12 shrink-0 overflow-hidden rounded-full bg-ink-3">{c.image && <img src={c.image} alt="" loading="lazy" className="size-full object-cover object-top" />}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-lg font-bold uppercase leading-tight text-paper transition-colors group-hover:text-leaf">{c.name}</span>
                      <span className="label text-[0.6rem] text-mute">{m.percent}%</span>
                    </span>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link to={`/characters/${character.slug}`} className="label sweep inline-flex h-12 items-center bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
            Read their file
          </Link>
          <Link to={`/compare?a=${character.slug}`} className="label sweep inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
            <Swords className="size-4" /> Fight them
          </Link>
          <button type="button" onClick={share} className="label sweep inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Share result"}
          </button>
          <button type="button" onClick={onRestart} className="label sweep inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
            <RotateCcw className="size-4" /> Try again
          </button>
        </div>
      </div>
    </div>
  );
}

function Bar({ value, className, delay }: { value: number; className: string; delay: number }) {
  return (
    <div className="h-2 bg-ink-3">
      <motion.div className={`h-full ${className}`} initial={{ width: 0 }} animate={{ width: `${(value / 5) * 100}%` }} transition={{ duration: 0.9, ease, delay }} />
    </div>
  );
}
