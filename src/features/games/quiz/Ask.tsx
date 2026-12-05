import { useEffect } from "react";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import clsx from "clsx";
import { questions, type Option } from "./data";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function Ask({ step, onAnswer, onBack }: { step: number; onAnswer: (o: Option) => void; onBack: () => void }) {
  const q = questions[step];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) onAnswer(q.options[n - 1]);
      if (e.key === "Backspace" || e.key === "ArrowLeft") onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, onAnswer, onBack]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-10 flex items-center gap-4">
        <button type="button" onClick={onBack} aria-label="Previous question" className="grid size-10 place-items-center border border-line text-paper-2 transition-colors hover:border-paper/40 hover:text-paper">
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={step + 1}>
          {questions.map((_, i) => (
            <span key={i} className="relative h-1 flex-1 overflow-hidden bg-line">
              <motion.span className="absolute inset-0 origin-left bg-leaf" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.5, ease }} />
            </span>
          ))}
        </div>
        <span className="label text-[0.65rem] tabular-nums text-mute">
          {step + 1} / {questions.length}
        </span>
      </div>

      <motion.h2 key={step} className="font-display text-[clamp(2rem,5vw,3.8rem)] font-bold uppercase leading-[1.02] text-paper" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
        {q.prompt}
      </motion.h2>

      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <motion.li key={o.text} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.15 + i * 0.07 }}>
            <button type="button" onClick={() => onAnswer(o)} className={clsx("sweep group flex h-full min-h-28 w-full items-start gap-4 border border-line p-5 text-left transition-colors [--sweep-bg:var(--color-leaf)] hover:border-leaf hover:text-ink")}>
              <span className="font-display text-3xl font-bold leading-none text-leaf transition-colors group-hover:text-ink">{i + 1}</span>
              <span className="text-lg leading-snug">{o.text}</span>
            </button>
          </motion.li>
        ))}
      </ul>
      <p className="label mt-8 hidden text-[0.6rem] text-mute md:block">Tip: press 1 to 4 to answer</p>
    </div>
  );
}
