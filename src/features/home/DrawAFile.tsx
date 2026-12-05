import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Dices } from "lucide-react";
import { Magnetic } from "../../components/Magnetic";
import { characters, formatNumber, sideColor, type Character } from "../../data/characters";
import { profileOf } from "../../data/groups";
import { ScrollHeading } from "../../components/ScrollHeading";

const pool = characters.filter((c) => c.image);
const pick = () => pool[Math.floor(Math.random() * pool.length)];

export function DrawAFile() {
  const [face, setFace] = useState<Character>(() => pool.find((c) => c.slug === "rock-lee") ?? pool[0]);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const draw = () => {
    if (rolling) return;
    setRolling(true);
    let step = 0;
    const total = 14;
    const tick = () => {
      step++;
      setFace(pick());
      if (step < total) timer.current = window.setTimeout(tick, 60 + step * step * 1.6);
      else setRolling(false);
    };
    tick();
  };

  const profile = profileOf(face);
  const color = sideColor(face.side);

  return (
    <section className="mx-auto grid max-w-360 items-center gap-14 px-5 py-28 md:grid-cols-2 md:gap-24 md:px-10 md:py-40">
      <div>
        <p className="label mb-4 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-(--accent)" />
          Not sure where to start?
        </p>
        <ScrollHeading>Draw a file.</ScrollHeading>
        <p className="mt-5 max-w-md text-lg text-paper-2">Pull a random character out of the archive. You might meet someone you forgot, or someone you never knew was there.</p>
        <Magnetic className="mt-10 inline-flex">
          <button type="button" onClick={draw} disabled={rolling} className="label sweep group inline-flex h-14 items-center gap-3 bg-leaf px-8 text-[0.8rem] text-ink transition-opacity hover:text-paper disabled:opacity-60">
          <Dices className={`size-5 ${rolling ? "animate-spin" : "transition-transform group-hover:rotate-12"}`} />
          {rolling ? "Shuffling" : "Draw one"}
        </button>
        </Magnetic>
      </div>

      <div className="relative mx-auto w-full max-w-md">
        <div className="absolute -inset-3 translate-x-3 translate-y-3 border border-line" aria-hidden />
        <Link to={`/characters/${face.slug}`} className="group relative block" style={{ "--side": color } as React.CSSProperties}>
          <div className="panel-cut relative aspect-4/5 overflow-hidden bg-ink-3">
            <AnimatePresence initial={false}>
              <motion.img key={face.slug} src={face.image!} alt={face.name} className="absolute inset-0 size-full object-cover object-top" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: rolling ? 0.12 : 0.5 }} />
            </AnimatePresence>
            <div className="halftone pointer-events-none absolute inset-0 text-ink/20" />
          </div>
          <div className="absolute inset-x-0 bottom-0 border-t-2 border-(--side) bg-ink p-4">
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="label text-[0.6rem] text-mute">
                  File {formatNumber(face.number)} · {face.side}
                </p>
                <h3 className="truncate font-display text-3xl font-bold uppercase leading-tight text-paper transition-colors group-hover:text-(--side)">{face.name}</h3>
                {profile.title && <p className="truncate text-sm text-paper-2">{profile.title}</p>}
              </div>
              <span className="label shrink-0 text-[0.65rem] text-paper-2 transition-colors group-hover:text-(--side)">Open →</span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
