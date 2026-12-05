import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { excerpt, formatNumber, sideColor, type Character } from "../../data/characters";
import { Portrait } from "./Portrait";

export function CharacterIndex({ list, onOpen }: { list: Character[]; onOpen: (c: Character) => void }) {
  const area = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Character | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  const onMove = (e: React.MouseEvent) => {
    const box = area.current?.getBoundingClientRect();
    if (!box) return;
    x.set(e.clientX - box.left);
    y.set(e.clientY - box.top);
  };

  return (
    <div ref={area} className="relative" onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
      <ul className="border-t border-line">
        <AnimatePresence initial={false}>
          {list.map((c, i) => (
            <motion.li
              key={c.slug}
              layout
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.03 }}
              onMouseEnter={() => setActive(c)}
            >
              <button
                type="button"
                onClick={() => onOpen(c)}
                className="group grid w-full grid-cols-[3rem_3rem_1fr_auto] items-center gap-4 border-b border-line py-4 text-left md:grid-cols-[4.5rem_minmax(0,1.1fr)_minmax(0,1fr)_7rem] md:gap-8 md:py-5"
              >
                <span className="font-display text-sm tabular-nums text-mute">{formatNumber(c.number)}</span>
                <span className="size-12 overflow-hidden md:hidden">
                  <Portrait character={c} />
                </span>
                <span
                  className={`font-display text-2xl font-bold uppercase leading-none tracking-tight text-paper transition-[color,translate] duration-300 group-hover:translate-x-3 md:text-5xl ${c.side === "villain" ? "group-hover:text-blood" : "group-hover:text-leaf"}`}
                >
                  {c.name}
                </span>
                <span className="hidden truncate text-sm text-mute md:block">{excerpt(c, 80)}</span>
                <span className="label hidden items-center justify-end gap-2 text-mute sm:flex">
                  <span className="size-2 rotate-45" style={{ background: sideColor(c.side) }} />
                  {c.side}
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <motion.div className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block" style={{ x: sx, y: sy }}>
        <AnimatePresence mode="popLayout">
          {active && (
            <motion.div
              key={active.slug}
              className="panel-cut -ml-28 -mt-36 h-72 w-56 overflow-hidden bg-ink-3"
              initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 3 }}
              exit={{ opacity: 0, scale: 0.9, rotate: 8 }}
              transition={{ duration: 0.3, ease: [0.7, 0, 0.2, 1] }}
            >
              <Portrait character={active} eager />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
