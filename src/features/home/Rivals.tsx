import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

export function Rivals() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const clip = useTransform(scrollYProgress, [0.1, 0.45], ["inset(14% 10% 14% 10%)", "inset(0% 0% 0% 0%)"]);

  return (
    <section ref={ref} className="relative pb-20 pt-24 md:pb-28 md:pt-36">
      <motion.div className="relative mx-auto h-[70vh] min-h-[440px] overflow-hidden" style={{ clipPath: clip }}>
        <motion.img src="/images/hero/rivals.webp" alt="Sasuke and Naruto across the years" loading="lazy" className="absolute inset-0 h-[124%] w-full object-cover" style={{ y }} />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="relative z-10 mx-auto flex h-full max-w-360 flex-col justify-end px-5 pb-12 md:px-10 md:pb-16">
          <blockquote className="max-w-3xl">
            <p className="font-brush text-[clamp(2rem,4.6vw,4rem)] leading-[1.08] text-paper">
              “If you don’t like your destiny, don’t accept it. Have the courage to change it the way you want it to be.”
            </p>
            <footer className="label mt-6 text-paper-2">Naruto Uzumaki, to Neji Hyūga</footer>
          </blockquote>
        </div>
      </motion.div>
    </section>
  );
}
