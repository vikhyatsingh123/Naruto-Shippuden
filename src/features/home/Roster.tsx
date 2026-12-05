import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { counts, formatNumber, getCharacter, sideColor, type Character } from "../../data/characters";
import { ScrollHeading } from "../../components/ScrollHeading";

const featured = [
  "naruto-uzumaki",
  "sasuke-uchiha",
  "itachi-uchiha",
  "hinata-hyuga",
  "gaara",
  "minato-namikaze",
  "madara-uchiha",
  "might-guy",
  "obito-uchiha",
  "tsunade",
]
  .map((slug) => getCharacter(slug))
  .filter((c): c is Character => Boolean(c));

export function Roster() {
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
    <section className="mx-auto max-w-360 px-5 pt-28 md:px-10 md:pt-40">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <ScrollHeading>The roster</ScrollHeading>
        <Link to="/characters" className="label group inline-flex items-center gap-2 text-paper-2 hover:text-(--accent)">
          Browse all {counts.all}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div ref={area} className="relative" onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
        <ul className="border-t border-line">
          {featured.map((c) => (
            <li key={c.slug} onMouseEnter={() => setActive(c)}>
              <Link to={`/characters/${c.slug}`} className="group relative grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-line py-5 md:grid-cols-[5rem_1fr_auto] md:py-7">
                <span className="font-display text-sm tabular-nums text-mute">{formatNumber(c.number)}</span>
                <span className="flex items-center gap-4">
                  {c.image && <img src={c.image} alt="" loading="lazy" className="size-12 shrink-0 object-cover object-top md:hidden" />}
                  <span className="font-display text-3xl font-bold uppercase tracking-tight text-paper transition-[color,transform] duration-300 group-hover:translate-x-3 group-hover:text-(--accent) md:text-6xl">
                    {c.name}
                  </span>
                </span>
                <span className="label hidden items-center gap-2 text-mute sm:flex">
                  <span className="size-2 rotate-45" style={{ background: sideColor(c.side) }} />
                  {c.side}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <motion.div className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block" style={{ x: sx, y: sy }}>
          <AnimatePresence mode="popLayout">
            {active?.image && (
              <motion.img
                key={active.slug}
                src={active.image}
                alt=""
                className="panel-cut ml-[-7rem] mt-[-9rem] h-72 w-56 object-cover object-top"
                initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 3 }}
                exit={{ opacity: 0, scale: 0.9, rotate: 8 }}
                transition={{ duration: 0.3, ease: [0.7, 0, 0.2, 1] }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
