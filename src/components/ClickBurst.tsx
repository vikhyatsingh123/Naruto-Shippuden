import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Burst = { id: number; x: number; y: number };

// A small ring and six blades fly out wherever you click.
export function ClickBurst() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const onDown = (e: PointerEvent) => {
      const burst = { id: id++, x: e.clientX, y: e.clientY };
      setBursts((b) => [...b.slice(-4), burst]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== burst.id)), 750);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90]">
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
            <motion.span
              className="absolute -left-5 -top-5 size-10 rounded-full border-2 border-leaf"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
            />
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2 + 0.4;
              return (
                <motion.span
                  key={i}
                  className="absolute -left-1 -top-3 h-6 w-2 bg-paper"
                  style={{ rotate: `${(a * 180) / Math.PI + 90}deg`, clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(a) * 44, y: Math.sin(a) * 44, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
