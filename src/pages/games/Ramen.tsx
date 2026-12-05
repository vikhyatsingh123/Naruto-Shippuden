import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import { GameShell } from "../../features/games/GameShell";
import { useBest } from "../../hooks/useBest";
import { useTitle } from "../../hooks/useTitle";

const DURATION = 40;
const c = { ink: "#15130f", ink3: "#1f1c17", paper: "#ede4d3", leaf: "#e8590c", blood: "#c4262e", pink: "#e58aa0", line: "rgba(237,228,211,0.1)" };

type Kind = "narutomaki" | "egg" | "pork" | "bomb";
type Item = { x: number; y: number; vy: number; kind: Kind; rot: number; vr: number; size: number };
type Pop = { x: number; y: number; text: string; bad: boolean; born: number };

type Game = {
  w: number;
  h: number;
  running: boolean;
  over: boolean;
  left: number;
  score: number;
  combo: number;
  bowlX: number;
  targetX: number;
  items: Item[];
  spawn: number;
  elapsed: number;
  shake: number;
  pops: Pop[];
};

const points: Record<Kind, number> = { narutomaki: 5, egg: 3, pork: 2, bomb: -8 };

const fresh = (w = 800, h = 480): Game => ({ w, h, running: false, over: false, left: DURATION, score: 0, combo: 0, bowlX: w / 2, targetX: w / 2, items: [], spawn: 0, elapsed: 0, shake: 0, pops: [] });

function pickKind(): Kind {
  const r = Math.random();
  return r < 0.22 ? "bomb" : r < 0.37 ? "narutomaki" : r < 0.65 ? "egg" : "pork";
}

function drawItem(ctx: CanvasRenderingContext2D, it: Item) {
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot);
  const s = it.size;
  ctx.lineWidth = 2;
  ctx.strokeStyle = c.ink;
  if (it.kind === "narutomaki") {
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = c.pink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4; a += 0.2) ctx.lineTo(Math.cos(a) * (a / (Math.PI * 4)) * (s / 2 - 4), Math.sin(a) * (a / (Math.PI * 4)) * (s / 2 - 4));
    ctx.stroke();
  } else if (it.kind === "egg") {
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.ellipse(0, 0, s / 2, s * 0.37, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.19, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === "pork") {
    ctx.fillStyle = "#b9674d";
    ctx.beginPath();
    ctx.roundRect(-s / 2, -s * 0.3, s, s * 0.6, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.08);
    ctx.lineTo(s * 0.35, -s * 0.08);
    ctx.stroke();
  } else {
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.roundRect(-s * 0.3, -s * 0.5, s * 0.6, s, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = c.blood;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.18, -s * 0.28);
    ctx.lineTo(s * 0.18, s * 0.28);
    ctx.moveTo(s * 0.18, -s * 0.28);
    ctx.lineTo(-s * 0.18, s * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

export function Ramen() {
  useTitle("Ramen Rush");
  const { best, submit } = useBest("ramen");
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game>(fresh());
  const keys = useRef({ left: false, right: false });
  const [hud, setHud] = useState({ score: 0, combo: 0, left: DURATION, running: false, over: false, fresh: false });

  const start = () => {
    const { w, h } = game.current;
    game.current = { ...fresh(w, h), running: true };
    setHud({ score: 0, combo: 0, left: DURATION, running: true, over: false, fresh: false });
  };

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const resize = () => {
      const w = el.clientWidth;
      const h = Math.max(360, Math.round(w * (w < 640 ? 1.1 : 0.4)));
      const dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.height = `${h}px`;
      Object.assign(game.current, { w, h });
      game.current.bowlX = game.current.targetX = Math.min(Math.max(game.current.bowlX, 0), w);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.current.left = true;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.current.right = true;
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && game.current.running) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.current.left = false;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.current.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let frame = 0;
    let last = performance.now();
    let hudAt = 0;

    const tick = (now: number) => {
      const g = game.current;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = g.h / 480;
      const bowlW = Math.max(84, g.w * 0.15);
      const bowlY = g.h - 46 * k;

      if (g.running) {
        g.elapsed += dt;
        g.left = Math.max(DURATION - g.elapsed, 0);
        if (keys.current.left) g.targetX -= g.w * 0.9 * dt;
        if (keys.current.right) g.targetX += g.w * 0.9 * dt;
        g.targetX = Math.min(Math.max(g.targetX, bowlW / 2), g.w - bowlW / 2);
        g.bowlX += (g.targetX - g.bowlX) * Math.min(dt * 14, 1);

        g.spawn -= dt;
        if (g.spawn <= 0) {
          g.spawn = Math.max(0.28, 0.85 - g.elapsed * 0.014);
          const size = 38 * Math.max(k, 0.8);
          g.items.push({ x: size + Math.random() * (g.w - size * 2), y: -size, vy: (170 + g.elapsed * 6 + Math.random() * 70) * k, kind: pickKind(), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 5, size });
        }

        g.items = g.items.filter((it) => {
          it.y += it.vy * dt;
          it.rot += it.vr * dt;
          const caught = it.y + it.size * 0.3 >= bowlY - 6 && it.y < bowlY + 24 && Math.abs(it.x - g.bowlX) < bowlW / 2;
          if (caught) {
            if (it.kind === "bomb") {
              g.score = Math.max(0, g.score + points.bomb);
              g.combo = 0;
              g.shake = 0.35;
              g.pops.push({ x: it.x, y: bowlY - 30, text: String(points.bomb), bad: true, born: now });
            } else {
              g.combo += 1;
              const mult = g.combo >= 12 ? 3 : g.combo >= 5 ? 2 : 1;
              const gain = points[it.kind] * mult;
              g.score += gain;
              g.pops.push({ x: it.x, y: bowlY - 30, text: `+${gain}`, bad: false, born: now });
            }
            return false;
          }
          return it.y < g.h + it.size;
        });

        if (g.left <= 0) {
          g.running = false;
          g.over = true;
          setHud({ score: g.score, combo: g.combo, left: 0, running: false, over: true, fresh: submit(g.score) });
        } else if (now - hudAt > 100) {
          hudAt = now;
          setHud((h) => ({ ...h, score: g.score, combo: g.combo, left: g.left, running: true }));
        }
      }
      g.shake = Math.max(0, g.shake - dt);

      const dpr = cv.width / g.w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (g.shake > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      ctx.fillStyle = c.ink;
      ctx.fillRect(-12, -12, g.w + 24, g.h + 24);
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1;
      for (let x = 0; x <= g.w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, g.h);
        ctx.stroke();
      }
      ctx.fillStyle = c.ink3;
      ctx.fillRect(0, g.h - 22 * k, g.w, 22 * k);

      for (const it of g.items) drawItem(ctx, it);

      // bowl
      const bx = g.bowlX;
      ctx.fillStyle = c.leaf;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - bowlW / 2, bowlY - 6);
      ctx.quadraticCurveTo(bx - bowlW / 2, bowlY + 38 * k, bx, bowlY + 38 * k);
      ctx.quadraticCurveTo(bx + bowlW / 2, bowlY + 38 * k, bx + bowlW / 2, bowlY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.ellipse(bx, bowlY - 6, bowlW / 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = c.paper;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        for (let y = 0; y < 26; y += 2) ctx.lineTo(bx + s * bowlW * 0.22 + Math.sin(now / 260 + y / 5 + s) * 4, bowlY - 14 - y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      g.pops = g.pops.filter((p) => now - p.born < 800);
      for (const p of g.pops) {
        const a = (now - p.born) / 800;
        ctx.globalAlpha = 1 - a;
        ctx.font = "700 30px 'Barlow Condensed', sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = c.ink;
        ctx.fillStyle = p.bad ? c.blood : c.paper;
        ctx.strokeText(p.text, p.x, p.y - a * 40);
        ctx.fillText(p.text, p.x, p.y - a * 40);
        ctx.globalAlpha = 1;
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [submit]);

  const move = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    game.current.targetX = e.clientX - r.left;
  };

  const rank = hud.score >= 120 ? "Teuchi's apprentice" : hud.score >= 80 ? "Head waiter" : hud.score >= 45 ? "Regular" : hud.score >= 15 ? "New customer" : "Hungry";
  const mult = hud.combo >= 12 ? 3 : hud.combo >= 5 ? 2 : 1;

  return (
    <GameShell eyebrow="Arcade" title="Ramen Rush" intro="Slide the bowl with your mouse, finger or the arrow keys. Catch the toppings, skip the paper bombs, and chain catches for a multiplier." best={best}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="relative h-1.5 w-40 overflow-hidden bg-line md:w-72">
          <div className="absolute inset-y-0 left-0 bg-leaf" style={{ width: `${(hud.left / DURATION) * 100}%` }} />
        </div>
        <div className="flex items-baseline gap-5">
          {mult > 1 && <span className="label text-[0.7rem] text-leaf">Combo ×{mult}</span>}
          <span className="font-display text-5xl font-bold leading-none tabular-nums text-paper">{hud.score}</span>
        </div>
      </div>

      <div ref={box} className="relative border border-line">
        <canvas ref={canvas} className="block w-full touch-none select-none" style={{ cursor: "none" }} onPointerMove={move} onPointerDown={move} aria-label="Ramen Rush play area. Move the bowl to catch toppings." />

        <AnimatePresence>
          {!hud.running && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-ink/85 p-6 text-center backdrop-blur-[2px]">
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                {hud.over ? (
                  <>
                    <p className="label text-[0.7rem] text-mute">Orders served</p>
                    <p className="font-display text-8xl font-bold leading-none tabular-nums text-paper md:text-9xl">{hud.score}</p>
                    <p className="mt-2 font-brush text-4xl text-leaf md:text-5xl">{rank}</p>
                    {hud.fresh && <p className="label mt-3 text-[0.75rem] text-paper">New personal best</p>}
                  </>
                ) : (
                  <>
                    <p className="font-brush text-5xl text-paper md:text-6xl">Order up!</p>
                    <ul className="mx-auto mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-paper-2">
                      <li>Narutomaki +5</li>
                      <li>Egg +3</li>
                      <li>Pork +2</li>
                      <li className="text-blood">Paper bomb −8</li>
                    </ul>
                  </>
                )}
                <button type="button" onClick={start} autoFocus className="label sweep mt-8 inline-flex h-12 items-center gap-2 bg-leaf px-7 text-[0.75rem] text-ink hover:text-paper">
                  {hud.over ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
                  {hud.over ? "Serve again" : "Start"}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameShell>
  );
}
