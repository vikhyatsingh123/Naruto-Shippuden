import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search, Shuffle } from "lucide-react";
import clsx from "clsx";
import { characters, sideColor } from "../data/characters";
import { groups, kindLabel } from "../data/groups";
import { techniques } from "../data/jutsu";
import { nav } from "../data/site";
import { lockScroll } from "../hooks/useLenis";

type Item = { id: string; label: string; hint: string; to: string; color?: string };

const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

const everything: Item[] = [
  ...characters.map((c) => ({ id: `c-${c.slug}`, label: c.name, hint: c.side, to: `/characters/${c.slug}`, color: sideColor(c.side) })),
  ...groups.map((g) => ({ id: `g-${g.id}`, label: g.name, hint: kindLabel[g.kind], to: `/teams?g=${g.id}` })),
  ...techniques.map((t) => ({ id: `t-${t.name}`, label: t.name, hint: `Technique · ${t.users.length}`, to: `/jutsu?q=${encodeURIComponent(t.name)}` })),
  ...nav.map((n) => ({ id: `n-${n.to}`, label: n.label, hint: "Page", to: n.to })),
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return everything.filter((i) => i.id.startsWith("n-")).concat(everything.filter((i) => i.id.startsWith("g-")).slice(0, 4));
    const starts = everything.filter((i) => normalize(i.label).startsWith(q));
    const rest = everything.filter((i) => !starts.includes(i) && normalize(i.label).includes(q));
    return [...starts, ...rest].slice(0, 30);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    lockScroll(true);
    input.current?.focus();
    return () => lockScroll(false);
  }, [open]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  const random = () => go(`/characters/${characters[Math.floor(Math.random() * characters.length)].slug}`);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) go(results[active].to);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 flex items-start justify-center bg-ink/80 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="w-full max-w-xl border border-line bg-ink-2 shadow-2xl shadow-black/60"
            initial={{ y: -20, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-5 text-mute" />
              <input
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a character, squad or page"
                className="h-14 flex-1 bg-transparent text-lg text-paper focus-visible:outline-none placeholder:text-mute"
                aria-label="Search the site"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="label border border-line px-1.5 py-0.5 text-[0.6rem] text-mute">Esc</kbd>
            </div>

            <ul ref={list} data-lenis-prevent className="max-h-[50vh] overflow-y-auto py-2">
              {results.map((item, n) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item.to)}
                    onMouseMove={() => setActive(n)}
                    className={clsx("flex w-full items-center gap-3 px-4 py-2.5 text-left", n === active ? "bg-ink-3" : "")}
                  >
                    <span className="size-2 shrink-0 rotate-45" style={{ background: item.color ?? "var(--color-mute)" }} />
                    <span className={clsx("flex-1 truncate font-display text-lg font-semibold uppercase tracking-wide", n === active ? "text-paper" : "text-paper-2")}>{item.label}</span>
                    <span className="label text-[0.6rem] text-mute">{item.hint}</span>
                    {n === active && <CornerDownLeft className="size-3.5 text-mute" />}
                  </button>
                </li>
              ))}
              {results.length === 0 && <li className="px-4 py-8 text-center text-mute">Nothing by that name.</li>}
            </ul>

            <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
              <span className="label text-[0.6rem] text-mute">↑ ↓ to move · Enter to open</span>
              <button type="button" onClick={random} className="label flex items-center gap-2 text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
                <Shuffle className="size-3.5" />
                Surprise me
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
