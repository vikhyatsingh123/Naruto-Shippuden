import type { Ref } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import clsx from "clsx";
import { formatNumber, type Character } from "../../data/characters";
import { profileOf, tierOf, totalOf } from "../../data/groups";
import { statLabels } from "../../data/profiles";
import { HeartButton } from "./HeartButton";
import { Portrait } from "./Portrait";

type Props = {
  character: Character;
  delay?: number;
  onOpen: (c: Character) => void;
  ref?: Ref<HTMLDivElement>;
};

const spring = { stiffness: 220, damping: 20, mass: 0.5 };

// A collector card: framed portrait in natural colour, name plate underneath, power meter along the bottom.
export function CharacterCard({ character: c, delay = 0, onOpen, ref }: Props) {
  const info = profileOf(c);
  const total = totalOf(c);
  const tier = tierOf(total);
  const stats = info.stats ?? [];

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [4, -4]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), spring);
  const shiftX = useSpring(useTransform(px, [0, 1], [8, -8]), spring);
  const shiftY = useSpring(useTransform(py, [0, 1], [8, -8]), spring);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width);
    py.set((e.clientY - box.top) / box.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      layout
      className="[perspective:1000px]"
      initial={{ opacity: 0, y: 44, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px 40px 0px" }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay, layout: { duration: 0.5, ease: [0.7, 0, 0.2, 1] } }}
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY }}
        whileTap={{ scale: 0.97 }}
        className={clsx(
          "group/card relative border border-line bg-ink-2 p-2 transition-[border-color,translate] duration-300 [clip-path:polygon(0_0,calc(100%-18px)_0,100%_18px,100%_100%,0_100%)] hover:-translate-y-1.5 hover:border-(--side) focus-within:border-(--side)",
          c.side === "villain" ? "[--side:var(--color-blood)]" : "[--side:var(--color-leaf)]",
        )}
      >
        {/* fills the clipped corner */}
        <span aria-hidden className="absolute right-0 top-0 z-20 size-[18px] bg-(--side) [clip-path:polygon(0_0,100%_100%,0_100%)]" />

        <div className="relative aspect-4/5 overflow-hidden bg-ink-3">
          <motion.div layoutId={`portrait-${c.slug}`} className="absolute inset-[-10px]" style={{ x: shiftX, y: shiftY }}>
            <Portrait character={c} className="transition-[scale] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover/card:scale-[1.06]" />
          </motion.div>

          {stats.length > 0 && (
            <span title={`Power tier ${tier}`} className="absolute left-0 top-0 z-10 grid size-8 place-items-center bg-(--side) font-display text-lg font-bold leading-none text-ink">
              {tier}
            </span>
          )}
          <span className="label absolute bottom-0 left-0 z-10 bg-ink px-2 py-1 text-[0.58rem] text-paper-2">No. {formatNumber(c.number)}</span>

          {/* On hover the ratings slide up over the portrait. */}
          {stats.length > 0 && (
            <div className="absolute inset-x-0 bottom-0 z-10 translate-y-full bg-ink/95 p-3 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover/card:translate-y-0 group-focus-within/card:translate-y-0 [@media(hover:none)]:hidden">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {statLabels.map((label, i) => (
                  <li key={label} className="flex items-center gap-2">
                    <span className="label w-8 shrink-0 text-[0.5rem] text-mute">{label.slice(0, 3)}</span>
                    <span className="h-1 flex-1 bg-line">
                      <span className="block h-full w-0 bg-(--side) transition-[width] duration-700 ease-out group-hover/card:w-(--v)" style={{ "--v": `${(stats[i] / 5) * 100}%`, transitionDelay: `${i * 45}ms` } as React.CSSProperties} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="px-1.5 pb-1 pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="truncate font-display text-lg font-bold uppercase leading-none tracking-wide text-paper transition-colors duration-300 group-hover/card:text-(--side) md:text-xl">{c.name}</h3>
            {stats.length > 0 && <span className="font-display text-lg font-semibold tabular-nums text-paper-2">{total.toFixed(1)}</span>}
          </div>
          <p className="label mt-1.5 truncate text-[0.58rem] text-mute">{info.title ?? (c.side === "hero" ? "Hero" : "Villain")}</p>
          {stats.length > 0 && (
            <div className="mt-3 h-0.75 bg-line">
              <motion.div className="h-full bg-(--side)" initial={{ width: 0 }} whileInView={{ width: `${(total / 40) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: delay + 0.2 }} />
            </div>
          )}
        </div>

        <button type="button" onClick={() => onOpen(c)} aria-label={`Open ${c.name}`} className="absolute inset-0 z-10 cursor-pointer" />
        <div className="absolute right-4 top-4 z-20 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-within/card:opacity-100 [@media(hover:none)]:opacity-100">
          <HeartButton slug={c.slug} name={c.name} className="size-8 bg-ink/85 text-paper-2 backdrop-blur-sm hover:text-paper" />
        </div>
      </motion.div>
    </motion.div>
  );
}
