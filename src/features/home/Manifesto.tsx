import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { counts } from "../../data/characters";
import { ParallaxImage } from "../../components/ParallaxImage";

const text = `Naruto follows an orphan his village would not look at, and who refused to quit. Across 700 chapters Masashi Kishimoto built five great nations, nine tailed beasts and a grudge older than all of them. This archive keeps the file on ${counts.all} of the people who lived it.`;

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");

  return (
    <section className="relative overflow-hidden">
      <ParallaxImage src="/images/hero/kakashi-figure.webp" className="inset-y-0 right-[-14%] w-[80%] opacity-[0.18] [mask-image:radial-gradient(ellipse_at_50%_50%,black_35%,transparent_75%)] md:right-[2%] md:w-[38%] md:opacity-60" imgClassName="object-contain" range={90} />
      <span aria-hidden className="pointer-events-none absolute -left-6 bottom-0 select-none font-kanji text-[22rem] leading-none text-paper/3">文</span>
      <div className="relative mx-auto max-w-360 px-5 py-28 md:px-10 md:py-44">
      <p className="label mb-10 flex items-center gap-3 text-mute">
        <span className="h-px w-10 bg-(--accent)" />
        The archive
      </p>
      <p ref={ref} className="max-w-5xl font-display text-[clamp(2rem,5.2vw,4.6rem)] font-semibold uppercase leading-[1.02] tracking-tight">
        {words.map((word, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} highlight={/^\d+$/.test(word) || word === "orphan" || word === "grudge"}>
            {word}
          </Word>
        ))}
      </p>
      </div>
    </section>
  );
}

function Word({ children, progress, range, highlight }: { children: string; progress: MotionValue<number>; range: [number, number]; highlight: boolean }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={`mr-[0.22em] inline-block ${highlight ? "text-(--accent)" : "text-paper"}`}>
      {children}
    </motion.span>
  );
}
