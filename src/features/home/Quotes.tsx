import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { getCharacter } from "../../data/characters";

const quotes = [
  { slug: "naruto-uzumaki", text: "I'm not gonna run away. I never go back on my word. That's my nindo, my ninja way." },
  { slug: "kakashi-hatake", text: "Those who break the rules are scum. But those who abandon their friends are worse than scum." },
  { slug: "haku", text: "When people have something important they want to protect, that's when they can become truly strong." },
  { slug: "jiraiya", text: "A place where someone still thinks about you is a place you can call home." },
  { slug: "madara-uchiha", text: "Wake up to reality. Nothing ever goes as planned in this accursed world." },
  { slug: "pain", text: "Those who do not understand true pain can never understand true peace." },
].flatMap((q) => {
  const c = getCharacter(q.slug);
  return c ? [{ ...q, c }] : [];
});

export function Quotes() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % quotes.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused]);

  const q = quotes[i];
  const color = q.c.side === "villain" ? "var(--color-blood)" : "var(--color-leaf)";

  return (
    <section className="relative overflow-hidden border-t border-line bg-ink-2" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <span aria-hidden className="pointer-events-none absolute left-4 top-0 select-none font-brush text-[24rem] leading-none text-paper/4">“</span>
      <div className="relative mx-auto grid max-w-360 items-center gap-12 px-5 py-28 md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:px-10 md:py-40">
        <div>
          <p className="label mb-8 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-(--accent)" />
            Words to live by
          </p>
          <div className="min-h-64 md:min-h-72">
            <AnimatePresence mode="wait">
              <motion.blockquote key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
                <p className="font-display text-[clamp(2rem,4.6vw,4.4rem)] font-semibold uppercase leading-[1.05] text-paper">{q.text}</p>
                <footer className="mt-8">
                  <Link to={`/characters/${q.c.slug}`} className="label inline-flex items-center gap-3 transition-opacity hover:opacity-80" style={{ color }}>
                    <span className="h-px w-8" style={{ background: color }} />
                    {q.c.name}
                  </Link>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex gap-2" role="tablist" aria-label="Quotes">
            {quotes.map((x, n) => (
              <button key={x.slug} type="button" role="tab" aria-selected={n === i} aria-label={`Quote by ${x.c.name}`} onClick={() => setI(n)} className="relative h-6 w-10">
                <span className={clsx("absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 transition-colors", n === i ? "bg-paper/25" : "bg-line")} />
                {n === i && !paused && <motion.span key={i} className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 origin-left bg-leaf" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 7, ease: "linear" }} />}
                {n === i && paused && <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-leaf" />}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={i} className="panel-cut relative mx-auto aspect-3/4 w-full max-w-72 overflow-hidden bg-ink-3" initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}>
            {q.c.image && <img src={q.c.image} alt={q.c.name} className="size-full object-cover object-top" />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
