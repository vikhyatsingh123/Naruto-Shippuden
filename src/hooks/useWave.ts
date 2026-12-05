import { useEffect, type RefObject } from "react";

// Marks each child of a grid as "in" when it scrolls into view. The delay grows
// with the column, so every row sweeps in from left to right.
export function useWave(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = [...root.children] as HTMLElement[];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const col = Math.round(el.offsetLeft / Math.max(el.offsetWidth, 1));
          el.style.transitionDelay = `${Math.min(col, 24) * 28}ms`;
          el.classList.add("in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.05 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref]);
}
