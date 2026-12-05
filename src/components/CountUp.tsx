import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";

export function CountUp({ value, delay = 0, className }: { value: number; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, { duration: 1.6, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString()) });
    return () => controls.stop();
  }, [inView, value, delay]);

  return (
    <span ref={ref} className={className}>
      0
    </span>
  );
}
