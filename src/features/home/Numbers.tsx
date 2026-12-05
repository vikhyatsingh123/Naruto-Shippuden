import { counts } from "../../data/characters";
import { groups, profileOf } from "../../data/groups";
import { characters } from "../../data/characters";
import { CountUp } from "../../components/CountUp";
import { DriftWall } from "../../components/DriftWall";

const techniques = characters.reduce((sum, c) => sum + (profileOf(c).abilities?.length ?? 0), 0);

const items = [
  { label: "Files", value: counts.all, note: "Characters catalogued" },
  { label: "Squads & groups", value: groups.filter((g) => g.kind !== "clan").length, note: "From Team 7 to Akatsuki" },
  { label: "Clans", value: groups.filter((g) => g.kind === "clan").length, note: "With two or more members on file" },
  { label: "Techniques", value: techniques, note: "Listed across the files" },
];

export function Numbers() {
  return (
    <section className="relative overflow-hidden border-y border-line bg-ink-2">
      <DriftWall className="opacity-[0.1] md:mask-[linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" />
      <dl className="relative mx-auto grid max-w-360 grid-cols-2 md:grid-cols-4">
        {items.map((it, i) => (
          <div key={it.label} className="border-r border-line px-5 py-10 last:border-r-0 max-md:nth-[2n]:border-r-0 max-md:nth-[-n+2]:border-b md:px-10 md:py-14">
            <dt className="label text-[0.65rem] text-mute">{it.label}</dt>
            <dd className="mt-3 font-display text-6xl font-bold leading-none tabular-nums text-paper md:text-8xl">
              <CountUp value={it.value} delay={i * 0.12} />
            </dd>
            <p className="mt-3 max-w-[22ch] text-sm text-paper-2">{it.note}</p>
          </div>
        ))}
      </dl>
    </section>
  );
}
