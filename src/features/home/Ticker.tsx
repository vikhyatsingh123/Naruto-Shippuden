import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

const phrases = ["Believe it", "Dattebayo", "Never go back on your word", "Hidden Leaf", "Extra pork, please", "One day, Hokage", "Shadow clone", "Rasengan"];
const BASE = 3.2; // percent of the track per second

// Drifts on its own, then speeds up (and flips direction) with the scroll.
export function Ticker() {
  const run = [...phrases, ...phrases];
  const x = useMotionValue(0);
  const dir = useRef(-1);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [-2000, 0, 2000], [-6, 0, 6], { clamp: false });

  useAnimationFrame((_, delta) => {
    const b = boost.get();
    if (b < -0.05) dir.current = 1;
    else if (b > 0.05) dir.current = -1;
    const step = dir.current * BASE * (delta / 1000) * (1 + Math.abs(b));
    const next = (x.get() + step) % 50;
    x.set(next > 0 ? next - 50 : next);
  });

  const transform = useTransform(x, (v) => `translateX(${v}%)`);

  return (
    <div aria-hidden className="relative z-10 -my-3 -rotate-1 overflow-hidden border-y-2 border-ink bg-leaf py-3 text-ink">
      <motion.div className="flex w-max whitespace-nowrap" style={{ transform }}>
        {run.map((p, i) => (
          <span key={i} className="flex items-center font-display text-2xl font-bold uppercase tracking-wide md:text-3xl">
            <span className="px-6 md:px-9">{p}</span>
            <span className="font-kanji text-xl">忍</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
