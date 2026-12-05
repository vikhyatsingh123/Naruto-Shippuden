import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import { foods } from "./data";
import type { Profile } from "./engine";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const daysIn = (m: number) => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ?? 31;

export function IntroForm({ onStart }: { onStart: (p: Profile) => void }) {
  const [name, setName] = useState("");
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState(0);
  const [food, setFood] = useState<Profile["food"] | "">("");

  const ready = month > 0 && day > 0 && food !== "";

  return (
    <form
      className="mx-auto w-full max-w-2xl space-y-9"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onStart({ name: name.trim() || "Shinobi", month, day, food: food as Profile["food"] });
      }}
    >
      <label className="group block">
        <span className="label text-mute transition-colors group-focus-within:text-leaf">Your name</span>
        <span className="relative mt-2 block">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="What should we call you?" autoComplete="given-name" className="peer block w-full border-b border-line bg-transparent py-2 text-2xl text-paper placeholder:text-mute/60 focus:outline-none" />
          <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-leaf transition-transform duration-500 ease-snap peer-focus:scale-x-100" />
        </span>
      </label>

      <fieldset>
        <legend className="label text-mute">Birthday</legend>
        <div className="mt-3 grid grid-cols-[2fr_1fr] gap-4">
          <Select value={month} onChange={(v) => { setMonth(v); if (day > daysIn(v)) setDay(0); }} placeholder="Month" label="Birth month">
            {months.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </Select>
          <Select value={day} onChange={setDay} placeholder="Day" label="Birth day">
            {Array.from({ length: month ? daysIn(month) : 31 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </Select>
        </div>
        <p className="mt-2 text-sm text-mute">It decides your chakra nature. Same date, same result.</p>
      </fieldset>

      <fieldset>
        <legend className="label text-mute">Favourite food</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {foods.map((f) => (
            <button key={f.key} type="button" onClick={() => setFood(f.key)} aria-pressed={food === f.key} className={clsx("relative border px-4 py-2.5 font-display text-lg font-semibold uppercase tracking-wide transition-colors", food === f.key ? "border-leaf text-ink" : "border-line text-paper-2 hover:border-paper/40 hover:text-paper")}>
              {food === f.key && <motion.span layoutId="food-pill" className="absolute inset-0 bg-leaf" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={!ready} className="label sweep group inline-flex h-14 items-center gap-3 bg-leaf px-8 text-[0.8rem] text-ink transition-opacity hover:text-paper disabled:cursor-not-allowed disabled:opacity-40">
        Begin the test
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </button>
    </form>
  );
}

function Select({ value, onChange, placeholder, label, children }: { value: number; onChange: (v: number) => void; placeholder: string; label: string; children: React.ReactNode }) {
  return (
    <select value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className={clsx("h-12 w-full border border-line bg-ink px-3 text-lg transition-colors hover:border-paper/40 focus:border-leaf focus:outline-none", value ? "text-paper" : "text-mute")}>
      <option value={0} disabled>
        {placeholder}
      </option>
      {children}
    </select>
  );
}
