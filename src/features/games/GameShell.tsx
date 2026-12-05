import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Trophy } from "lucide-react";

const ease = [0.7, 0, 0.2, 1] as const;

export function GameShell({ eyebrow, title, intro, best, children }: { eyebrow: string; title: string; intro?: string; best?: number; children: ReactNode }) {
  return (
    <section className="mx-auto min-h-svh max-w-360 px-5 pb-28 pt-24 md:px-10 md:pt-28">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link to="/game" className="label group inline-flex items-center gap-2 text-mute hover:text-paper">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          All games
        </Link>
        {best ? (
          <span className="label flex items-center gap-2 border border-line px-3 py-2 text-[0.65rem] text-paper-2">
            <Trophy className="size-3.5 text-leaf" />
            Best {best}
          </span>
        ) : null}
      </div>

      <header className="mb-8 max-w-3xl">
        <p className="label mb-3 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-leaf" />
          {eyebrow}
        </p>
        <h1 className="overflow-hidden pb-2 font-brush text-[clamp(2.4rem,5.5vw,4.6rem)] leading-[0.95] text-paper">
          <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 }}>
            {title}
          </motion.span>
        </h1>
        {intro && (
          <motion.p className="mt-3 max-w-xl text-base leading-relaxed text-paper-2 md:text-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            {intro}
          </motion.p>
        )}
      </header>

      {children}
    </section>
  );
}
