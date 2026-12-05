import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";
import { scrollToTopSmooth } from "../hooks/useLenis";

export function ScrollTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 900));

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={scrollToTopSmooth}
          aria-label="Back to top"
          className="group fixed bottom-5 right-5 z-50 grid size-14 place-items-center bg-ink md:bottom-8 md:right-8"
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <svg viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90">
            <circle cx="28" cy="28" r="26" fill="none" className="stroke-line" strokeWidth="2" />
            <motion.circle cx="28" cy="28" r="26" fill="none" className="stroke-leaf" strokeWidth="2" style={{ pathLength: progress }} />
          </svg>
          <ArrowUp className="relative size-5 text-paper transition-transform duration-300 group-hover:-translate-y-1" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
