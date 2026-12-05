import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

const groups = [
  { title: "Anywhere", rows: [["⌘ K  or  Ctrl K", "Search characters, squads and techniques"], ["/", "Open search"], ["?", "Show this list"], ["Esc", "Close whatever is open"]] },
  { title: "Characters", rows: [["← →", "Previous or next file, on a character page or in quick view"], ["Click a card", "Open the quick view"]] },
  { title: "Games", rows: [["1 – 4", "Answer in the quiz and trivia"], ["↑ ↓", "Higher or lower in Power Showdown"], ["Q W E R · A S D F · Z X C V", "Hand Seal Memory tiles"], ["Space", "Throw in Kunai Toss"], ["← →  or  A D", "Move the bowl in Ramen Rush"]] },
];

export function Shortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement).tagName);
      if (e.key === "?" && !typing && !e.metaKey && !e.ctrlKey) setOpen((o) => !o);
      if (e.key === "Escape") setOpen(false);
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-shortcuts", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-shortcuts", show);
    };
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-80 grid place-items-center bg-ink/80 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <motion.div role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" className="max-h-[85svh] w-full max-w-xl overflow-y-auto border border-line bg-ink-2 p-6 shadow-2xl shadow-black/60 md:p-8" data-lenis-prevent initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-brush text-4xl text-paper">Shortcuts</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-9 place-items-center border border-line text-paper-2 transition-colors hover:border-leaf hover:text-paper">
                <X className="size-4" />
              </button>
            </div>
            {groups.map((g) => (
              <section key={g.title} className="mb-6 last:mb-0">
                <h3 className="label mb-2 border-b border-line pb-2 text-[0.65rem] text-leaf">{g.title}</h3>
                <dl>
                  {g.rows.map(([keys, what]) => (
                    <div key={keys} className="grid grid-cols-[minmax(0,2fr)_3fr] gap-4 border-b border-line/60 py-2.5 last:border-b-0">
                      <dt className="font-display text-lg font-bold tracking-wide text-paper">{keys}</dt>
                      <dd className="text-paper-2">{what}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
