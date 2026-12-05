import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const THROWS = 10;
const FLIGHT = 190; // ms a kunai spends in the air

const color = { ink: "#15130f", ink3: "#1f1c17", paper: "#ede4d3", leaf: "#e8590c", blood: "#c4262e", line: "rgba(237,228,211,0.12)" };

type Stuck = { ox: number; oy: number; angle: number; abs?: { x: number; y: number } };
type Flying = { x0: number; y0: number; ox: number; oy: number; angle: number; start: number; points: number; abs?: { x: number; y: number } };
type Pop = { x: number; y: number; text: string; born: number };

type Game = {
  w: number;
  h: number;
  time: number;
  thrown: number;
  score: number;
  streak: number;
  stuck: Stuck[];
  flying: Flying | null;
  aim: { x: number; y: number };
  pops: Pop[];
  over: boolean;
};

const fresh = (w = 800, h = 500): Game => ({ w, h, time: 0, thrown: 0, score: 0, streak: 0, stuck: [], flying: null, aim: { x: w / 2, y: h / 2 }, pops: [], over: false });

// Target centre follows a Lissajous curve that speeds up with every throw.
function target(g: Game) {
  const speed = 0.7 + g.thrown * 0.17;
  return {
    x: g.w / 2 + Math.sin(g.time * speed) * g.w * 0.3,
    y: g.h * 0.42 + Math.sin(g.time * speed * 1.37 + 1) * g.h * 0.18,
    r: Math.min(g.w, g.h) * 0.17,
  };
}

function pointsFor(d: number) {
  if (d <= 0.16) return 10;
  if (d <= 0.42) return 7;
  if (d <= 0.7) return 4;
  if (d <= 1) return 2;
  return 0;
}

function kunai(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, len: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color.ink;
  ctx.fillStyle = color.paper;
  ctx.beginPath(); // blade, tip at the origin
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.16, len * 0.34);
  ctx.lineTo(0, len * 0.5);
  ctx.lineTo(-len * 0.16, len * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color.leaf;
  ctx.fillRect(-len * 0.1, len * 0.5, len * 0.2, len * 0.07);
  ctx.fillStyle = color.ink3;
  ctx.fillRect(-len * 0.06, len * 0.57, len * 0.12, len * 0.27);
  ctx.strokeStyle = color.paper;
  ctx.lineWidth = len * 0.06;
  ctx.beginPath();
  ctx.arc(0, len * 0.92, len * 0.09, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function Kunai() {
  useTitle("Kunai Toss");
  const { best, submit } = useBest("kunai");
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game>(fresh());
  const [hud, setHud] = useState({ thrown: 0, score: 0, streak: 0, over: false, isBest: false });

  const sync = (over = false, isBest = false) => {
    const g = game.current;
    setHud({ thrown: g.thrown, score: g.score, streak: g.streak, over, isBest });
  };

  const throwAt = useCallback((px: number, py: number) => {
    const g = game.current;
    if (g.over || g.flying || g.thrown >= THROWS) return;
    const t = target(g);
    const ox = px - t.x;
    const oy = py - t.y;
    const base = pointsFor(Math.hypot(ox, oy) / t.r);
    g.thrown += 1;
    g.streak = base >= 7 ? g.streak + 1 : 0;
    const bonus = base >= 7 && g.streak > 1 ? 2 : 0;
    const points = base + (base > 0 ? bonus : 0);
    g.flying = { x0: g.w / 2, y0: g.h + 40, ox, oy, angle: Math.atan2(px - g.w / 2, g.h + 40 - py), start: performance.now(), points, abs: points === 0 ? { x: px, y: py } : undefined };
    sync();
  }, []);

  // Size the canvas to its box, and keep it crisp on high-density screens.
  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const resize = () => {
      const w = el.clientWidth;
      const h = Math.max(340, Math.round(w * (w < 640 ? 1.05 : 0.45)));
      const dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.height = `${h}px`;
      Object.assign(game.current, { w, h });
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Draw loop.
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const g = game.current;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      g.time += dt;
      const dpr = cv.width / g.w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);

      ctx.fillStyle = color.ink;
      ctx.fillRect(0, 0, g.w, g.h);
      ctx.strokeStyle = color.line;
      ctx.lineWidth = 1;
      for (let x = 0; x <= g.w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, g.h);
        ctx.stroke();
      }
      for (let y = 0; y <= g.h; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(g.w, y);
        ctx.stroke();
      }

      const t = target(g);
      // Post and rings.
      ctx.fillStyle = color.ink3;
      ctx.fillRect(t.x - 6, t.y, 12, g.h);
      [[1, color.ink3, color.paper], [0.7, color.paper, color.ink], [0.42, color.leaf, color.ink], [0.16, color.blood, color.ink]].forEach(([k, fill, stroke]) => {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r * (k as number), 0, Math.PI * 2);
        ctx.fillStyle = fill as string;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = stroke as string;
        ctx.stroke();
      });

      for (const s of g.stuck) kunai(ctx, s.abs ? s.abs.x : t.x + s.ox, s.abs ? s.abs.y : t.y + s.oy, s.angle, 54);

      const f = g.flying;
      if (f) {
        const p = Math.min((now - f.start) / FLIGHT, 1);
        const e = 1 - (1 - p) ** 2;
        const tx = f.abs ? f.abs.x : t.x + f.ox;
        const ty = f.abs ? f.abs.y : t.y + f.oy;
        kunai(ctx, f.x0 + (tx - f.x0) * e, f.y0 + (ty - f.y0) * e, f.angle, 54 - 6 * (1 - p));
        if (p >= 1) {
          g.stuck.push({ ox: f.ox, oy: f.oy, angle: f.angle, abs: f.abs });
          g.score += f.points;
          g.pops.push({ x: tx, y: ty, text: f.points ? `+${f.points}` : "miss", born: now });
          g.flying = null;
          if (g.thrown >= THROWS) {
            g.over = true;
            sync(true, submit(g.score));
          } else sync();
        }
      }

      g.pops = g.pops.filter((pp) => now - pp.born < 900);
      for (const pp of g.pops) {
        const a = (now - pp.born) / 900;
        ctx.globalAlpha = 1 - a;
        ctx.font = "700 28px 'Barlow Condensed', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = pp.text === "miss" ? color.blood : color.paper;
        ctx.strokeStyle = color.ink;
        ctx.lineWidth = 4;
        ctx.strokeText(pp.text.toUpperCase(), pp.x, pp.y - 30 - a * 34);
        ctx.fillText(pp.text.toUpperCase(), pp.x, pp.y - 30 - a * 34);
        ctx.globalAlpha = 1;
      }

      if (!g.over && !g.flying) {
        const { x, y } = g.aim;
        ctx.strokeStyle = color.leaf;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.moveTo(x - 22, y);
        ctx.lineTo(x - 6, y);
        ctx.moveTo(x + 6, y);
        ctx.lineTo(x + 22, y);
        ctx.moveTo(x, y - 22);
        ctx.lineTo(x, y - 6);
        ctx.moveTo(x, y + 6);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [submit]);

  const local = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target as HTMLElement).closest("button")) {
        e.preventDefault();
        const a = game.current.aim;
        throwAt(a.x, a.y);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [throwAt]);

  const restart = () => {
    const { w, h } = game.current;
    game.current = fresh(w, h);
    sync();
  };

  const rank = hud.score >= 80 ? "Sniper of the Leaf" : hud.score >= 55 ? "Jōnin marksman" : hud.score >= 30 ? "Chūnin" : hud.score >= 12 ? "Genin" : "Needs the Academy";

  return (
    <GameShell eyebrow="Reflexes" title="Kunai Toss" intro="Aim with the crosshair, then click or tap to throw. The target moves, and every throw makes it quicker. Space throws where you last aimed." best={best}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex gap-1.5" aria-label={`${THROWS - hud.thrown} kunai left`}>
          {Array.from({ length: THROWS }, (_, i) => (
            <span key={i} className={`h-6 w-2 skew-x-12 transition-colors ${i < THROWS - hud.thrown ? "bg-paper" : "bg-line"}`} />
          ))}
        </div>
        <div className="flex items-baseline gap-5">
          {hud.streak > 1 && <span className="label text-[0.7rem] text-leaf">Streak ×{hud.streak}</span>}
          <span className="font-display text-5xl font-bold leading-none tabular-nums text-paper">{hud.score}</span>
        </div>
      </div>

      <div ref={box} className="relative border border-line">
        <canvas
          ref={canvas}
          className="block w-full touch-none select-none"
          style={{ cursor: "none" }}
          onPointerMove={(e) => (game.current.aim = local(e))}
          onPointerDown={(e) => {
            const p = local(e);
            game.current.aim = p;
            throwAt(p.x, p.y);
          }}
          aria-label="Throwing range. Click or tap to throw a kunai."
        />

        <AnimatePresence>
          {hud.over && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-ink/85 p-6 text-center backdrop-blur-[2px]">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                <p className="label text-[0.7rem] text-mute">Final score</p>
                <p className="font-display text-8xl font-bold leading-none tabular-nums text-paper md:text-9xl">{hud.score}</p>
                <p className="mt-2 font-brush text-4xl text-leaf md:text-5xl">{rank}</p>
                {hud.isBest && <p className="label mt-3 text-[0.75rem] text-paper">New personal best</p>}
                <button type="button" onClick={restart} className="label sweep mt-8 inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
                  <RotateCcw className="size-4" /> Throw again
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-mute">
        <li><span className="text-blood">●</span> Bullseye 10</li>
        <li><span className="text-leaf">●</span> Inner ring 7</li>
        <li><span className="text-paper">●</span> Middle ring 4</li>
        <li>● Outer ring 2</li>
        <li>Back-to-back good hits add a streak bonus</li>
      </ul>
    </GameShell>
  );
}
