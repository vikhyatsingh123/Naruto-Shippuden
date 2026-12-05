import { motion } from "motion/react";
import clsx from "clsx";
import { sideColor, type Character } from "../../data/characters";
import { tierOf, totalOf } from "../../data/groups";
import { Portrait } from "./Portrait";

const tiers = [
  { key: "S", note: "Legendary", bar: "bg-leaf text-ink" },
  { key: "A", note: "Elite", bar: "bg-paper text-ink" },
  { key: "B", note: "Veteran", bar: "bg-paper-2 text-ink" },
  { key: "C", note: "Capable", bar: "bg-mute text-ink" },
  { key: "D", note: "Support", bar: "bg-ink-3 text-paper-2" },
] as const;

// A tier list: the same files, grouped by total rating.
export function TierBoard({ list, onOpen }: { list: Character[]; onOpen: (c: Character) => void }) {
  return (
    <div className="border-t border-line">
      {tiers.map((t, row) => {
        const members = list.filter((c) => tierOf(totalOf(c)) === t.key).sort((a, b) => totalOf(b) - totalOf(a));
        if (!members.length) return null;
        return (
          <motion.section key={t.key} className="grid grid-cols-[4.5rem_1fr] border-b border-line md:grid-cols-[9rem_1fr]" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -40px 0px" }} transition={{ duration: 0.5, delay: row * 0.05 }}>
            <div className={clsx("flex flex-col items-center justify-center gap-1 py-5", t.bar)}>
              <span className="font-display text-6xl font-bold leading-none md:text-8xl">{t.key}</span>
              <span className="label hidden text-[0.6rem] md:block">{t.note}</span>
              <span className="label text-[0.6rem] tabular-nums opacity-70">{members.length}</span>
            </div>
            <ul className="flex flex-wrap gap-2 p-3 md:gap-3 md:p-5">
              {members.map((c, i) => (
                <motion.li key={c.slug} initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: Math.min(i, 14) * 0.02 }}>
                  <button type="button" onClick={() => onOpen(c)} aria-label={`${c.name}, total ${totalOf(c).toFixed(1)}`} className="group relative block size-16 overflow-hidden bg-ink-3 transition-[translate,box-shadow] duration-200 hover:z-10 hover:-translate-y-1.5 hover:shadow-[0_0_0_2px_var(--side)] md:size-24" style={{ "--side": sideColor(c.side) } as React.CSSProperties}>
                    <Portrait character={c} className="transition-transform duration-500 group-hover:scale-110" />
                    <span className="label absolute inset-x-0 bottom-0 translate-y-full truncate bg-ink px-1 py-0.5 text-center text-[0.5rem] text-paper transition-transform duration-200 group-hover:translate-y-0">{c.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        );
      })}
    </div>
  );
}
