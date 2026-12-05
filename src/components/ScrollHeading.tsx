import { motion } from "motion/react";
import clsx from "clsx";

// Each word slides up out of its own mask when the heading scrolls into view.
export function ScrollHeading({ children, className }: { children: string; className?: string }) {
  const words = children.split(" ");
  return (
    <h2 className={clsx("font-brush text-5xl text-paper md:text-7xl", className)} aria-label={children}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.18em] align-bottom -mb-[0.18em]">
          <motion.span
            className="inline-block"
            initial={{ y: "115%", rotate: 6 }}
            whileInView={{ y: "0%", rotate: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: i * 0.07 }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}
