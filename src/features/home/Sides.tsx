import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { counts } from "../../data/characters";

const sides = [
  {
    key: "hero",
    title: "Hidden Leaf & allies",
    kanji: "木",
    count: counts.hero,
    blurb: "Hokage, genin, sensei, toads and one very loyal ninja dog.",
    figure: "/images/hero/kakashi-chidori.webp",
    bg: "bg-paper",
    ink: "text-ink",
    accent: "var(--color-leaf)",
  },
  {
    key: "villain",
    title: "Akatsuki & rogues",
    kanji: "暁",
    count: counts.villain,
    blurb: "Missing-nin, immortal zealots and at least one rabbit goddess.",
    figure: "/images/hero/madara-figure.webp",
    bg: "bg-blood",
    ink: "text-paper",
    accent: "var(--color-ink)",
  },
] as const;

export function Sides() {
  return (
    <section className="flex flex-col md:h-[86vh] md:min-h-155 md:flex-row">
      {sides.map((s, i) => (
        <Link
          key={s.key}
          to={`/characters?side=${s.key}`}
          className={`group relative flex min-h-[70vh] flex-1 overflow-hidden ${s.bg} ${s.ink} transition-[flex-grow] duration-700 ease-snap md:min-h-0 md:hover:flex-[1.6]`}
        >
          <span aria-hidden className="absolute bottom-[-0.18em] select-none font-kanji text-[60vh] leading-none opacity-[0.08] md:text-[78vh]" style={{ [i ? "right" : "left"]: "-0.08em" }}>
            {s.kanji}
          </span>
          <div className="halftone absolute inset-0 opacity-[0.07]" />

          <motion.img
            src={s.figure}
            alt=""
            loading="lazy"
            className={`absolute bottom-0 max-w-none origin-bottom-right object-contain object-bottom transition-transform duration-700 group-hover:scale-[1.04] ${i ? "right-[-22%] h-[78%] md:right-[-16%]" : "bottom-[8%]! right-[-8%] h-[62%] md:right-[-4%]"}`}
            initial={{ y: 60, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
          />

          <div className="relative z-10 flex flex-col justify-between p-6 md:p-10">
            <div>
              <p className="label opacity-70">{i ? "Side B" : "Side A"}</p>
              <p className="mt-3 font-display text-[clamp(5rem,12vw,10rem)] font-bold leading-[0.8] tabular-nums">{s.count}</p>
            </div>
            <div className={`max-w-xs ${i ? "[text-shadow:0_2px_14px_rgb(0_0_0/0.35)]" : ""}`}>
              <h3 className="font-brush text-4xl leading-tight md:text-5xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed opacity-75">{s.blurb}</p>
              <span className="label mt-6 inline-flex items-center gap-2 border-b-2 pb-1" style={{ borderColor: s.accent }}>
                Open the files
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Link>
      ))}
    </section>
  );
}
