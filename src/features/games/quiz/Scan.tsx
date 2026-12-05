import { useEffect, useState } from "react";
import { motion } from "motion/react";

const seals = "子丑寅卯辰巳午未申酉戌亥".split("");
const lines = ["Reading your chakra", "Weighing your answers", "Searching the archive", "Match found"];

export function Scan({ name, onDone }: { name: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const flip = setInterval(() => setI((n) => (n + 1) % seals.length), 140);
    const text = setInterval(() => setLine((n) => Math.min(n + 1, lines.length - 1)), 750);
    const done = setTimeout(onDone, 3200);
    return () => {
      clearInterval(flip);
      clearInterval(text);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div className="mx-auto grid min-h-[50vh] place-items-center text-center">
      <div>
        <div className="relative mx-auto grid size-56 place-items-center md:size-72">
          <motion.span aria-hidden className="absolute inset-0 rounded-full border-2 border-dashed border-leaf/60" animate={{ rotate: 360 }} transition={{ duration: 6, ease: "linear", repeat: Infinity }} />
          <motion.span aria-hidden className="absolute inset-6 rounded-full border border-line" animate={{ rotate: -360 }} transition={{ duration: 9, ease: "linear", repeat: Infinity }} />
          <motion.span aria-hidden className="absolute inset-0 rounded-full bg-leaf" initial={{ scale: 0.2, opacity: 0.5 }} animate={{ scale: [0.2, 1], opacity: [0.5, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />
          <span className="relative font-kanji text-8xl text-paper md:text-9xl">{seals[i]}</span>
        </div>
        <p className="mt-10 font-brush text-3xl text-paper md:text-4xl">{name}…</p>
        <p className="label mt-3 text-[0.7rem] text-leaf">{lines[line]}</p>
      </div>
    </div>
  );
}
