import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

const bars = [0.5, 1, 0.7, 0.9];

export function SoundToggle() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = 0.35;
    const sync = () => setPlaying(!el.paused);
    el.addEventListener("play", sync);
    el.addEventListener("pause", sync);
    return () => {
      el.removeEventListener("play", sync);
      el.removeEventListener("pause", sync);
    };
  }, []);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Pause theme music" : "Play theme music"}
      className="group flex h-9 items-center gap-2.5 px-1 text-paper-2 transition-colors hover:text-paper"
    >
      <span className="flex h-3.5 items-end gap-[3px]">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className="w-0.75 origin-bottom bg-current"
            style={{ height: "100%" }}
            animate={playing ? { scaleY: [h * 0.3, h, h * 0.5, h * 0.9, h * 0.3] } : { scaleY: 0.25 }}
            transition={playing ? { duration: 1.1 + i * 0.15, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
          />
        ))}
      </span>
      <span className="label hidden whitespace-nowrap text-[0.68rem] xl:inline">{playing ? "Sound on" : "Sound off"}</span>
      <audio ref={audio} src="/audio/naruto.m4a" preload="none" loop />
    </button>
  );
}
