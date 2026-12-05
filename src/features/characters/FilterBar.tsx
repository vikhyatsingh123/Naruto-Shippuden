import { motion } from "motion/react";
import { Heart, LayoutGrid, Layers, Rows3, Search, X } from "lucide-react";
import clsx from "clsx";
import type { Side } from "../../data/characters";

export type SideFilter = "all" | Side;
export type View = "grid" | "list" | "tiers";
export type Sort = "az" | "power";

const sides: { key: SideFilter; label: string }[] = [
  { key: "all", label: "Everyone" },
  { key: "hero", label: "Heroes" },
  { key: "villain", label: "Villains" },
];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

type Props = {
  side: SideFilter;
  query: string;
  letter: string;
  view: View;
  sort: Sort;
  saved: boolean;
  savedCount: number;
  counts: Record<SideFilter, number>;
  letters: Set<string>;
  shown: number;
  total: number;
  onChange: (key: "side" | "q" | "letter" | "view" | "saved" | "sort", value: string) => void;
  onReset: () => void;
};

export function FilterBar({ side, query, letter, view, sort, saved, savedCount, counts, letters, shown, total, onChange, onReset }: Props) {
  const filtered = side !== "all" || query || letter || saved || sort !== "az";

  return (
    <div className="sticky top-(--nav-offset) z-30 border-b border-line bg-ink/95 backdrop-blur-sm transition-[top] duration-300">
      <div className="mx-auto max-w-360 px-5 md:px-10">
        <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1" role="tablist" aria-label="Filter by side">
            {sides.map((s) => {
              const active = side === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChange("side", s.key)}
                  className={clsx("label relative px-3.5 py-2.5 text-[0.72rem] transition-colors md:px-4", active ? "text-ink" : "text-paper-2 hover:text-paper")}
                >
                  {active && (
                    <motion.span layoutId="side-pill" className={clsx("absolute inset-0", s.key === "villain" ? "bg-blood" : "bg-leaf")} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <span className="relative">
                    {s.label} <span className="opacity-60">{counts[s.key]}</span>
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onChange("saved", saved ? "" : "1")}
              aria-pressed={saved}
              className={clsx("label ml-2 flex items-center gap-2 border px-3 py-2.5 text-[0.72rem] transition-colors", saved ? "border-leaf bg-leaf/10 text-leaf" : "border-line text-paper-2 hover:border-paper/40 hover:text-paper")}
            >
              <Heart className={clsx("size-3.5", saved && "fill-leaf")} />
              Saved <span className="opacity-60">{savedCount}</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex flex-1 items-center gap-3 border-b border-line pb-2 transition-colors focus-within:border-leaf lg:w-72 lg:flex-none">
              <Search className="size-4 shrink-0 text-mute" />
              <input
                type="search"
                value={query}
                onChange={(e) => onChange("q", e.target.value)}
                placeholder="Search by name"
                className="w-full bg-transparent text-paper placeholder:text-mute focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => onChange("q", "")} aria-label="Clear search" className="text-mute hover:text-paper">
                  <X className="size-4" />
                </button>
              )}
            </label>

            <div className="flex border border-line" role="group" aria-label="Layout">
              {(["grid", "list", "tiers"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChange("view", v)}
                  aria-pressed={view === v}
                  aria-label={v === "grid" ? "Grid view" : v === "list" ? "List view" : "Tier list view"}
                  title={v === "grid" ? "Grid" : v === "list" ? "List" : "Tier list"}
                  className={clsx("relative grid size-9 place-items-center transition-colors", view === v ? "text-ink" : "text-paper-2 hover:text-paper")}
                >
                  {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 bg-paper" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  {v === "grid" ? <LayoutGrid className="relative size-4" /> : v === "list" ? <Rows3 className="relative size-4" /> : <Layers className="relative size-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="-mx-5 flex items-center gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] md:mx-0 md:px-0">
          <div className="flex shrink-0 gap-0.5">
            {alphabet.map((l) => {
              const available = letters.has(l);
              const active = letter === l;
              return (
                <button
                  key={l}
                  type="button"
                  disabled={!available && !active}
                  onClick={() => onChange("letter", active ? "" : l)}
                  className={clsx(
                    "relative grid size-7 place-items-center font-display text-sm font-semibold transition-colors",
                    active ? "text-ink" : available ? "text-paper-2 hover:text-paper" : "text-paper/15",
                  )}
                >
                  {active && <motion.span layoutId="letter-pill" className="absolute inset-0 bg-paper" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                  <span className="relative">{l}</span>
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-4">
            <div className="flex items-center border border-line" role="group" aria-label="Sort order">
              {([["az", "A–Z"], ["power", "Power"]] as const).map(([key, label]) => (
                <button key={key} type="button" aria-pressed={sort === key} onClick={() => onChange("sort", key)} className={clsx("label relative px-3 py-1.5 text-[0.62rem] transition-colors", sort === key ? "text-ink" : "text-paper-2 hover:text-paper")}>
                  {sort === key && <motion.span layoutId="sort-pill" className="absolute inset-0 bg-paper" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                  <span className="relative">{label}</span>
                </button>
              ))}
            </div>
            <span className="label text-[0.65rem] tabular-nums text-mute">
              {shown} / {total}
            </span>
            {filtered && (
              <button type="button" onClick={onReset} className="label text-[0.65rem] text-leaf hover:text-paper">
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
