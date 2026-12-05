import { motion, useScroll, useTransform } from "motion/react";

const words = ["Hidden Leaf", "Hidden Sand", "Hidden Mist", "Hidden Cloud", "Hidden Stone"];

// A band of outlined type that slides sideways as the page scrolls.
export function OutlineMarquee() {
  const { scrollYProgress } = useScroll();
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-38%"]);
  const run = [...words, ...words, ...words];

  return (
    <div aria-hidden className="overflow-hidden border-y border-line py-6 md:py-10">
      <motion.div className="flex w-max items-center whitespace-nowrap" style={{ x }}>
        {run.map((w, i) => (
          <span key={i} className="flex items-center">
            <span className={`px-6 font-display text-[clamp(3.5rem,10vw,9rem)] font-bold uppercase leading-none md:px-10 ${i % 2 ? "text-leaf" : "text-transparent [-webkit-text-stroke:2px_rgb(237_228_211/0.45)]"}`}>{w}</span>
            <span className="font-kanji text-4xl text-paper/20 md:text-6xl">忍</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
