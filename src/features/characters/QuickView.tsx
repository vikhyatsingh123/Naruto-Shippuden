import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import clsx from "clsx";
import { formatNumber, type Character } from "../../data/characters";
import { lockScroll } from "../../hooks/useLenis";
import { HeartButton } from "./HeartButton";
import { Portrait } from "./Portrait";

type Props = {
  character: Character | undefined;
  openedFrom: string | null;
  position: { index: number; total: number };
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
};

const ease = [0.7, 0, 0.2, 1] as const;

export function QuickView({ character, openedFrom, position, onClose, onStep }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = Boolean(character);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open, onClose, onStep]);

  return (
    <AnimatePresence>
      {character && (
        <motion.div
          key="quick-view"
          className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={character.name}
        >
          <motion.div
            className="absolute inset-0 bg-ink/85 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { delay: 0.1 } }}
          />

          <motion.div
            className={clsx(
              "relative grid max-h-[92svh] w-full max-w-6xl overflow-hidden border border-line bg-ink-2 md:max-h-[86vh] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
              character.side === "villain" ? "[--side:var(--color-blood)]" : "[--side:var(--color-leaf)]",
            )}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.55, ease }}
          >
            <div className="relative h-[42svh] overflow-hidden bg-ink-3 md:h-auto md:min-h-[70vh]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={character.slug}
                  layoutId={character.slug === openedFrom ? `portrait-${character.slug}` : undefined}
                  className="absolute inset-0"
                  initial={character.slug === openedFrom ? false : { clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease }}
                >
                  <Portrait character={character} eager />
                </motion.div>
              </AnimatePresence>
              <span className="label absolute bottom-4 left-4 z-10 bg-ink px-2 py-1 text-[0.65rem] text-paper-2">File {formatNumber(character.number)}</span>
            </div>

            <div className="flex min-h-0 flex-col">
              <div className="flex items-center justify-between border-b border-line px-5 py-3 md:px-8">
                <span className="label flex items-center gap-2 text-(--side)">
                  <span className="size-2 rotate-45 bg-(--side)" />
                  {character.side}
                </span>
                <div className="flex items-center gap-1">
                  <span className="label mr-3 tabular-nums text-mute">
                    {position.index + 1} / {position.total}
                  </span>
                  <HeartButton slug={character.slug} name={character.name} className="size-9 text-paper-2 hover:bg-(--side) hover:text-ink" />
                  <IconButton label="Previous character" onClick={() => onStep(-1)}>
                    <ArrowLeft className="size-4" />
                  </IconButton>
                  <IconButton label="Next character" onClick={() => onStep(1)}>
                    <ArrowRight className="size-4" />
                  </IconButton>
                  <IconButton label="Close" onClick={onClose} ref={closeRef}>
                    <X className="size-4" />
                  </IconButton>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-8 md:px-8 md:py-10" data-lenis-prevent>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={character.slug} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
                    <h2 className="font-brush text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.95] text-paper">{character.name}</h2>
                    <span className="mt-5 block h-0.75 w-16 bg-(--side)" />
                    <div className="mt-7 space-y-4 text-[1.02rem] leading-[1.75] text-paper-2">
                      {(character.bio.length ? character.bio : ["No notes on this one yet. Know their story? Open a pull request."]).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="border-t border-line px-5 py-4 md:px-8">
                <Link
                  to={`/characters/${character.slug}`}
                  className="label group inline-flex h-11 items-center gap-3 bg-(--side) px-5 text-[0.75rem] text-ink transition-[gap] hover:gap-5"
                >
                  Open full profile
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function IconButton({ label, onClick, children, ref }: { label: string; onClick: () => void; children: React.ReactNode; ref?: React.Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-9 place-items-center text-paper-2 transition-colors hover:bg-(--side) hover:text-ink"
    >
      {children}
    </button>
  );
}
