import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import clsx from "clsx";
import { slides, type Slide } from "../../data/slides";

const DURATION = 7;
const ease = [0.7, 0, 0.2, 1] as const;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[index];

  const go = useCallback((next: number) => setIndex((next + slides.length) % slides.length), []);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", slide.accent);
  }, [slide.accent]);

  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("--accent");
    },
    [],
  );

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(index + 1), DURATION * 1000);
    return () => clearTimeout(t);
  }, [index, paused, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    const onVisibility = () => setPaused(document.hidden);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [index, go]);

  const upcoming = [1, 2].map((n) => slides[(index + n) % slides.length]);

  return (
    <section
      className="relative h-svh min-h-165 overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured characters"
    >
      <AnimatePresence mode="popLayout">
        <Backdrop key={slide.slug} slide={slide} />
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex h-full max-w-360 flex-col justify-end px-5 pb-28 md:justify-center md:px-10 md:pb-0">
        <AnimatePresence mode="wait">
          <Copy key={slide.slug} slide={slide} index={index} />
        </AnimatePresence>
      </div>

      <div className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-4 md:right-10 md:flex">
        <span className="font-display text-sm font-semibold tabular-nums text-paper">{String(index + 1).padStart(2, "0")}</span>
        <div className="relative h-44 w-0.5 bg-line">
          <motion.div
            key={`${index}-${paused}`}
            className="absolute inset-x-0 top-0 h-full origin-top bg-paper"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: paused ? 0 : 1 }}
            transition={{ duration: paused ? 0.3 : DURATION, ease: "linear" }}
          />
        </div>
        <span className="font-display text-sm tabular-nums text-mute">{String(slides.length).padStart(2, "0")}</span>
      </div>

      <div className="absolute bottom-6 left-5 z-20 flex items-center gap-2 md:bottom-10 md:left-10">
        <button type="button" onClick={() => go(index - 1)} aria-label="Previous character" className="grid size-11 place-items-center border border-line text-paper transition-colors hover:border-(--accent) hover:bg-(--accent) hover:text-ink">
          <ArrowLeft className="size-4" />
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next character" className="grid size-11 place-items-center border border-line text-paper transition-colors hover:border-(--accent) hover:bg-(--accent) hover:text-ink">
          <ArrowRight className="size-4" />
        </button>
        <div className="ml-3 hidden gap-1.5 sm:flex">
          {slides.map((s, i) => (
            <button key={s.slug} type="button" onClick={() => go(i)} aria-label={`Show ${s.name}`} className="group py-2">
              <span className={`block h-0.75 transition-all duration-500 ${i === index ? "w-8 bg-(--accent)" : "w-4 bg-paper/25 group-hover:bg-paper/60"}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="absolute bottom-10 right-24 z-20 hidden gap-3 lg:flex">
        {upcoming.map((s, i) => (
          <motion.button
            key={s.slug}
            type="button"
            onClick={() => go(index + 1 + i)}
            className="group relative h-36 w-28 overflow-hidden border border-line bg-ink-2 text-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.08, duration: 0.5 }}
            aria-label={`Show ${s.name}`}
          >
            <span className="absolute inset-x-0 bottom-0 h-1/2 transition-[height] duration-500 group-hover:h-full" style={{ background: s.accent, opacity: 0.85 }} />
            <img src={s.figure ?? s.background} alt="" className={`absolute inset-0 size-full ${s.figure ? "object-contain object-bottom p-1" : "object-cover"} transition-transform duration-500 group-hover:scale-105`} />
            <span className="absolute bottom-2 left-2 font-display text-xs font-bold uppercase leading-tight tracking-wider text-paper drop-shadow">
              {s.name.split(" ")[0]}
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

function Backdrop({ slide }: { slide: Slide }) {
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      {slide.background && (
        <motion.img
          src={slide.background}
          alt=""
          className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-40 md:w-[70%] md:mask-[linear-gradient(to_right,transparent,black_45%)]"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: DURATION + 1, ease: "easeOut" }}
        />
      )}

      <motion.span
        aria-hidden
        className="absolute right-[-4vw] top-1/2 -translate-y-1/2 select-none font-kanji text-[78vh] leading-none"
        style={{ color: slide.accent, opacity: slide.background ? 0.06 : 0.11 }}
        initial={{ x: 80 }}
        animate={{ x: 0 }}
        transition={{ duration: 1.4, ease }}
      >
        {slide.kanji}
      </motion.span>

      <motion.div
        className="absolute right-[-30vw] top-[8%] aspect-square w-[85vw] overflow-hidden rounded-full md:right-[13%] md:top-1/2 md:w-[min(64vh,44vw)] md:-translate-y-1/2"
        style={{ background: slide.accent }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.15, opacity: 0 }}
        transition={{ duration: 0.9, ease }}
      >
        <div className="halftone absolute inset-0 text-ink/25" />
        {!slide.figure && slide.background && (
          <img src={slide.background} alt="" className="absolute inset-0 size-full object-cover mix-blend-luminosity opacity-90" />
        )}
      </motion.div>

      {slide.figure && (
        <motion.img
          src={slide.figure}
          alt={slide.name}
          className={clsx(
            "absolute max-w-none object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)] md:top-auto",
            slide.square
              ? "right-[-10%] top-[10%] w-[105%] md:bottom-[17%] md:right-[8%] md:w-[min(44vw,62svh,760px)]"
              : slide.wide
              ? "right-[-24%] top-[12%] w-[120%] md:bottom-[6%] md:right-[3%] md:w-[min(52vw,880px)]"
              : "right-[-12%] top-[9%] h-[48%] md:bottom-0 md:right-[10%] md:h-[90%]",
          )}
          initial={{ x: 140, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -80, opacity: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.1 }}
        />
      )}
    </motion.div>
  );
}

function Copy({ slide, index }: { slide: Slide; index: number }) {
  const words = slide.name.split(" ");
  let letter = 0;

  return (
    <motion.div className="max-w-xl" exit={{ opacity: 0, x: -30, transition: { duration: 0.35 } }}>
      <motion.p className="label mb-5 flex items-center gap-3 text-paper-2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        <span className="h-px w-10 bg-(--accent)" />
        {String(index + 1).padStart(2, "0")} · {slide.facts[0][1]}
      </motion.p>

      <h2 className="font-brush text-[clamp(3.2rem,8vw,7.2rem)] leading-[0.95] text-paper">
        {words.map((word, w) => (
          <span key={w} className="mr-[0.25em] inline-block overflow-hidden pb-2 align-bottom last:mr-0">
            {[...word].map((ch) => {
              const i = letter++;
              return (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: "110%", rotate: 8 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.035 }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
        ))}
      </h2>

      <motion.p className="mt-1 font-kanji text-xl text-(--accent)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        {slide.kana}
      </motion.p>

      <motion.p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-paper-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6 }}>
        {slide.bio}
      </motion.p>

      <motion.div className="mt-8 flex flex-wrap items-center gap-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.6 }}>
        <Link
          to={`/characters/${slide.slug}`}
          className="label group inline-flex h-12 items-center gap-3 bg-(--accent) px-6 text-[0.8rem] text-ink transition-[gap] hover:gap-5"
        >
          Read profile
          <ArrowRight className="size-4" />
        </Link>
        <Link to="/characters" className="label text-[0.8rem] text-paper underline decoration-(--accent) decoration-2 underline-offset-8 hover:text-(--accent)">
          All characters
        </Link>
      </motion.div>

      <motion.dl className="mt-12 hidden grid-cols-3 gap-8 border-t border-line pt-6 sm:grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        {slide.facts.map(([label, value]) => (
          <div key={label}>
            <dt className="label text-[0.65rem] text-mute">{label}</dt>
            <dd className="mt-1.5 font-display text-lg font-semibold text-paper">{value}</dd>
          </div>
        ))}
      </motion.dl>
    </motion.div>
  );
}
