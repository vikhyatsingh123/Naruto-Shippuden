import { characters } from "../data/characters";

const faces = characters.filter((c) => c.image);
const columns = [0, 1, 2, 3, 4].map((col) => faces.filter((_, i) => i % 5 === col).slice(0, 9));

// Slow columns of portraits for use behind text. Purely decorative.
export function DriftWall({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute inset-[-10%_-4%] flex gap-3 md:gap-4">
        {columns.map((col, i) => (
          <div key={i} className="flex-1 overflow-hidden">
            <div className={`flex flex-col gap-3 md:gap-4 ${i % 2 ? "animate-drift-down" : "animate-drift-up"}`} style={{ animationDuration: `${80 + i * 14}s` }}>
              {[...col, ...col].map((c, n) => (
                <img key={n} src={c.image!} alt="" loading="lazy" decoding="async" className="aspect-3/4 w-full object-cover object-top grayscale" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
