import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import clsx from "clsx";

// A decorative image that drifts against the scroll inside its own frame.
export function ParallaxImage({ src, className, imgClassName, range = 70 }: { src: string; className?: string; imgClassName?: string; range?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1.05]);

  return (
    <div ref={ref} aria-hidden className={clsx("pointer-events-none absolute overflow-hidden", className)}>
      <motion.img src={src} alt="" loading="lazy" decoding="async" style={{ y, scale }} className={clsx("size-full object-cover", imgClassName)} />
    </div>
  );
}
