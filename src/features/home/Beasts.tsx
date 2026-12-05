import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { findByName } from "../../data/groups";
import { getCharacter } from "../../data/characters";
import { ScrollHeading } from "../../components/ScrollHeading";

const beasts = [
  { tails: 1, name: "Shukaku", host: "Gaara", note: "A raccoon dog of sand, sealed in a boy who never slept." },
  { tails: 2, name: "Matatabi", host: "Yugito Nii", note: "A two-tailed cat wrapped in blue flame." },
  { tails: 3, name: "Isobu", host: "Yagura", note: "A giant turtle that lives in the water of the Mist." },
  { tails: 4, name: "Son Gokū", host: "Rōshi", note: "An ape that shrugs off lava and boils its enemies." },
  { tails: 5, name: "Kokuō", host: "Han", note: "A horse-dolphin with a temper to match its steam." },
  { tails: 6, name: "Saiken", host: "Utakata", note: "A slug that fights with acid bubbles." },
  { tails: 7, name: "Chōmei", host: "Fū", note: "A beetle that flies on wings of glittering dust." },
  { tails: 8, name: "Gyūki", host: "Killer Bee", note: "An ox-octopus that rhymes better than most rappers." },
  { tails: 9, name: "Kurama", host: "Naruto Uzumaki", note: "The Nine-Tailed Fox. Started as a monster, ended as a friend." },
];

const art: Record<number, string> = { 2: "matatabi", 4: "son-goku", 7: "chomei", 8: "gyuki", 9: "kurama" };

export function Beasts() {
  const [i, setI] = useState(8);
  const b = beasts[i];
  const host = findByName(b.host);
  const self = findByName(b.name);
  const picture = art[b.tails] ? getCharacter(art[b.tails])?.image : null;

  return (
    <section className="border-y border-line bg-ink-2">
      <div className="mx-auto grid max-w-360 gap-14 px-5 py-28 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-10 md:py-40">
        <div className="relative min-h-80">
          <p className="label mb-4 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-(--accent)" />
            Tailed beasts
          </p>
          <ScrollHeading>Nine of them.</ScrollHeading>

          <AnimatePresence mode="wait">
            <motion.div key={b.tails} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }} className="relative mt-10">
              <span aria-hidden className="pointer-events-none absolute -left-3 -top-20 select-none font-brush text-[16rem] leading-none text-leaf/15">
                {b.tails}
              </span>
              <p className="label relative text-leaf">{b.tails}-Tails</p>
              <h3 className="relative mt-2 font-display text-6xl font-bold uppercase leading-none text-paper md:text-7xl">{b.name}</h3>
              <p className="relative mt-5 max-w-sm text-lg leading-relaxed text-paper-2">{b.note}</p>
              <p className="label relative mt-6 text-[0.65rem] text-mute">
                Jinchūriki:{" "}
                {host ? (
                  <Link to={`/characters/${host.slug}`} className="text-paper underline decoration-leaf underline-offset-4">
                    {b.host}
                  </Link>
                ) : (
                  <span className="text-paper">{b.host}</span>
                )}
              </p>
              {self && (
                <Link to={`/characters/${self.slug}`} className="label relative mt-3 inline-block text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
                  Read the {self.name} file →
                </Link>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="panel-cut relative mt-10 aspect-16/10 w-full max-w-md overflow-hidden bg-ink-3">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={b.tails} className="absolute inset-0" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}>
                {picture ? (
                  <img src={picture} alt={b.name} loading="lazy" className="size-full object-cover object-center" />
                ) : (
                  <div className="grid size-full place-items-center bg-leaf">
                    <span className="halftone absolute inset-0 text-ink/25" />
                    <span className="relative font-kanji text-[9rem] leading-none text-ink/80">尾</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            <span className="label absolute bottom-0 left-0 bg-ink px-3 py-1.5 text-[0.6rem] text-paper-2">{picture ? b.name : `${b.name} · no portrait yet`}</span>
          </div>
        </div>

        <ul className="self-center border-t border-line">
          {beasts.map((x, n) => (
            <li key={x.tails}>
              <button
                type="button"
                onMouseEnter={() => setI(n)}
                onFocus={() => setI(n)}
                onClick={() => setI(n)}
                className={clsx("group flex w-full items-center gap-5 border-b border-line py-4 text-left transition-[padding,color] duration-300 md:py-5", i === n ? "pl-4 text-leaf" : "text-paper-2 hover:pl-2")}
              >
                <span className="w-8 font-display text-2xl font-bold tabular-nums">{x.tails}</span>
                <span className="flex-1 font-display text-3xl font-bold uppercase tracking-wide md:text-4xl">{x.name}</span>
                <span className="hidden gap-1 sm:flex" aria-hidden>
                  {Array.from({ length: 9 }, (_, d) => (
                    <span key={d} className={clsx("size-1.5 rotate-45 transition-colors", d < x.tails ? (i === n ? "bg-leaf" : "bg-paper/50") : "bg-line")} />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
