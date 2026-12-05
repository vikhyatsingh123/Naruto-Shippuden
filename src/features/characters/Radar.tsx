import { motion } from "motion/react";
import { statLabels, type Stats } from "../../data/profiles";

const size = 320;
const mid = size / 2;
const radius = 100;
const max = 5;

const angle = (i: number) => (Math.PI * 2 * i) / statLabels.length - Math.PI / 2;
const point = (i: number, value: number, r = radius) => {
  const d = (value / max) * r;
  return [mid + Math.cos(angle(i)) * d, mid + Math.sin(angle(i)) * d] as const;
};
const ring = (value: number) => statLabels.map((_, i) => point(i, value).join(",")).join(" ");

type RadarProps = { stats: Stats; other?: Stats; colorA?: string; colorB?: string };

const shapeOf = (stats: Stats) => stats.map((v, i) => point(i, v).join(",")).join(" ");

export function Radar({ stats, other, colorA = "var(--side)", colorB = "#4f8fd6" }: RadarProps) {
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-sm overflow-visible" role="img" aria-label={statLabels.map((l, i) => `${l} ${stats[i]} out of 5`).join(", ")}>
      {[1, 2, 3, 4, 5].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" className="stroke-line" strokeWidth={v === 5 ? 1.5 : 1} />
      ))}
      {statLabels.map((_, i) => {
        const [x, y] = point(i, max);
        return <line key={i} x1={mid} y1={mid} x2={x} y2={y} className="stroke-line" />;
      })}

      {[
        { s: stats, color: colorA },
        ...(other ? [{ s: other, color: colorB }] : []),
      ].map(({ s: values, color }, n) => (
        <g key={n}>
          <motion.polygon
            points={shapeOf(values)}
            fill={color}
            fillOpacity={0.22}
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
            style={{ transformOrigin: `${mid}px ${mid}px` }}
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1], delay: n * 0.25 }}
            key={values.join()}
          />
          {values.map((v, i) => {
            const [x, y] = point(i, v);
            return <motion.circle key={i} cx={x} cy={y} r={3.5} fill={color} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.7 + i * 0.04 + n * 0.25 }} />;
          })}
        </g>
      ))}

      {statLabels.map((label, i) => {
        const [x, y] = point(i, max, radius + 26);
        const anchor = Math.abs(x - mid) < 4 ? "middle" : x > mid ? "start" : "end";
        return (
          <text key={label} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" className="fill-paper-2 font-display text-[11px] font-semibold uppercase tracking-[0.18em]">
            {label}
            <tspan x={x} dy="1.25em" className={`font-sans text-[10px] tracking-normal ${other ? "" : "fill-mute"}`} fill={other ? colorA : undefined}>
              {stats[i]}
              {other && (
                <tspan fill={colorB}>
                  {" · "}
                  {other[i]}
                </tspan>
              )}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}
