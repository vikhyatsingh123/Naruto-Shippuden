import { useEffect, useRef } from "react";
import { animate, motion, useInView } from "motion/react";
import { characters, counts } from "../../data/characters";

const ease = [0.7, 0, 0.2, 1] as const;

const withImages = characters.filter((c) => c.image);
const columns = [0, 1, 2].map((col) => withImages.filter((_, i) => i % 3 === col).slice(0, 12));

export function CharactersHeader() {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-360 md:min-h-[88vh] md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="relative z-10 flex flex-col justify-end px-5 pb-14 pt-36 md:px-10 md:pb-20">
          <motion.p className="label mb-6 flex items-center gap-3 text-paper-2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <span className="h-px w-10 bg-leaf" />
            The shinobi files
          </motion.p>

          <h1 className="font-brush text-[clamp(3.4rem,7.4vw,7.6rem)] leading-[0.88] text-paper">
            <span className="block overflow-hidden whitespace-nowrap pb-3">
              {[..."Characters"].map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: "115%", rotate: 10 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ duration: 0.8, ease, delay: 0.25 + i * 0.04 }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p
            className="mt-6 max-w-md text-lg leading-relaxed text-paper-2"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          >
            Every ninja, beast and ramen chef the fans have catalogued so far. Tap a card to open their file.
          </motion.p>

          <motion.dl className="mt-12 grid max-w-lg grid-cols-3 border-t border-line" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}>
            <Stat label="Files" value={counts.all} />
            <Stat label="Heroes" value={counts.hero} color="text-leaf" />
            <Stat label="Villains" value={counts.villain} color="text-blood" />
          </motion.dl>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25 md:relative md:opacity-100">
          <div className="absolute inset-[-20%_-30%_-20%_-10%] flex rotate-[-8deg] gap-3 md:gap-4 md:mask-[linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
            {columns.map((col, i) => (
              <div key={i} className="flex-1 overflow-hidden">
                <div className={`flex flex-col gap-3 md:gap-4 ${i === 1 ? "animate-drift-down" : "animate-drift-up"}`} style={{ animationDuration: `${70 + i * 12}s` }}>
                  {[...col, ...col].map((c, n) => (
                    <div key={n} className="relative aspect-3/4 overflow-hidden bg-ink-2">
                      <img src={c.image!} alt="" loading="lazy" className="size-full object-cover object-top grayscale contrast-125" />
                      <div className={`absolute inset-0 mix-blend-color ${c.side === "villain" ? "bg-blood" : "bg-leaf"} opacity-50`} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="absolute inset-y-0 left-0 hidden w-px bg-line md:block" />
        </div>
      </div>
    </header>
  );
}

function Stat({ label, value, color = "text-paper" }: { label: string; value: number; color?: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, { duration: 1.6, ease: [0.2, 0.7, 0.2, 1], delay: 0.9, onUpdate: (v) => (el.textContent = String(Math.round(v))) });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <div className="border-r border-line pt-5 pr-4 last:border-r-0 not-first:pl-5">
      <dt className="label text-[0.65rem] text-mute">{label}</dt>
      <dd ref={ref} className={`mt-1 font-display text-4xl font-bold tabular-nums md:text-5xl ${color}`}>
        0
      </dd>
    </div>
  );
}
