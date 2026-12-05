import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight, Swords } from "lucide-react";
import { ScrollHeading } from "../../components/ScrollHeading";
import { characters, excerpt, formatNumber, sideColor } from "../../data/characters";
import { profileOf, tierOf, totalOf } from "../../data/groups";
import { Portrait } from "../characters/Portrait";

const pool = characters.filter((c) => c.image && c.bio.join("").length > 160 && profileOf(c).stats);

// The same character for everyone on a given day: hash the local date into the pool.
function pick(date: string) {
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

const stamp = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function untilMidnight() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

export function DailyShinobi() {
  const today = useMemo(() => new Date(), []);
  const c = pick(stamp(today));
  const info = profileOf(c);
  const total = totalOf(c);
  const [left, setLeft] = useState(untilMidnight);
  const color = sideColor(c.side);

  useEffect(() => {
    const t = setInterval(() => setLeft(untilMidnight()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden border-y border-line bg-ink-2" style={{ "--side": color } as React.CSSProperties}>
      <span aria-hidden className="pointer-events-none absolute -left-6 top-4 select-none font-kanji text-[24rem] leading-none text-paper/3">今</span>
      <div className="relative mx-auto grid max-w-360 items-center gap-12 px-5 py-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-20 md:px-10 md:py-36">
        <motion.div className="relative mx-auto w-full max-w-sm" initial={{ opacity: 0, rotate: -4, y: 40 }} whileInView={{ opacity: 1, rotate: 0, y: 0 }} viewport={{ once: true, margin: "0px 0px -80px 0px" }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="absolute -inset-3 translate-x-3 translate-y-3 border border-line" aria-hidden />
          <Link to={`/characters/${c.slug}`} className="group relative block">
            <div className="panel-cut relative aspect-3/4 overflow-hidden bg-ink-3">
              <Portrait character={c} className="transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-0 top-0 grid size-11 place-items-center bg-(--side) font-display text-2xl font-bold text-ink">{tierOf(total)}</span>
            </div>
            <span className="label absolute bottom-0 left-0 bg-ink px-3 py-1.5 text-[0.6rem] text-paper-2">No. {formatNumber(c.number)}</span>
          </Link>
        </motion.div>

        <div>
          <p className="label mb-4 flex flex-wrap items-center gap-x-3 text-mute">
            <span className="h-px w-10 bg-(--accent)" />
            Shinobi of the day
            <span className="text-paper-2">{today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span>
          </p>
          <ScrollHeading className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.95]">{c.name}</ScrollHeading>
          {info.title && <p className="mt-3 font-display text-xl uppercase tracking-wide text-(--side)">{info.title}</p>}
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-paper-2">{excerpt(c, 300)}</p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {[info.village, info.clan && `${info.clan} clan`, `Power ${total.toFixed(1)} / 40`, ...(info.abilities?.slice(0, 2) ?? [])].filter(Boolean).map((t) => (
              <li key={t} className="border border-line px-3 py-1.5 font-display text-base font-semibold uppercase tracking-wide text-paper">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/characters/${c.slug}`} className="label sweep group inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
              Read the file <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link to={`/compare?a=${c.slug}`} className="label sweep inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
              <Swords className="size-4" /> Pick a fight
            </Link>
            <span className="label ml-2 text-[0.65rem] text-mute">
              Next file in <span className="font-display text-lg tabular-nums text-paper">{left}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
