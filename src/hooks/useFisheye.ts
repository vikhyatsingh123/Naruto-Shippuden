import { useEffect, type RefObject } from "react";

// Dock-style magnify: items near the pointer grow, the rest stay put.
// It writes straight to the DOM so a mouse move never triggers a React render.
export function useFisheye(ref: RefObject<HTMLElement | null>, selector: string, radius = 120, boost = 1.15) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let point: { x: number; y: number } | null = null;

    const paint = () => {
      frame = 0;
      const els = root.querySelectorAll<HTMLElement>(selector);
      const rects = [...els].map((el) => el.getBoundingClientRect());
      els.forEach((el, i) => {
        let t = 0;
        if (point) {
          const r = rects[i];
          const d = Math.hypot(point.x - (r.left + r.width / 2), point.y - (r.top + r.height / 2));
          t = Math.max(0, 1 - d / radius);
        }
        const scale = t > 0.02 ? 1 + t * t * boost : 1;
        el.style.transform = scale > 1 ? `scale(${scale.toFixed(3)})` : "";
        el.style.zIndex = t > 0.35 ? String(Math.round(t * 10)) : "";
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      point = { x: e.clientX, y: e.clientY };
      queue();
    };
    const leave = () => {
      point = null;
      queue();
    };

    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [ref, selector, radius, boost]);
}
