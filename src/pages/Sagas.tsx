import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, MapPin, Plus, Skull } from "lucide-react";
import clsx from "clsx";
import { CountUp } from "../components/CountUp";
import { findByName, groups } from "../data/groups";
import { techniquesAmong } from "../data/jutsu";
import { parts, sagas, type Part, type Saga } from "../data/sagas";
import { Avatar, MemberChip } from "../features/characters/MemberChip";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;

const resolved = sagas.map((s) => ({ saga: s, people: s.people.map((name) => ({ name, character: findByName(name) })) }));

const presence = (() => {
  const count = new Map<string, number>();
  for (const r of resolved) for (const p of r.people) if (p.character) count.set(p.character.slug, (count.get(p.character.slug) ?? 0) + 1);
  return [...count]
    .map(([slug, arcs]) => ({ character: findByName(resolved.flatMap((r) => r.people).find((p) => p.character?.slug === slug)!.name)!, arcs }))
    .sort((a, b) => b.arcs - a.arcs || a.character.name.localeCompare(b.character.name));
})();

export function Sagas() {
  useTitle("Sagas");
  const [params, setParams] = useSearchParams();
  const [part, setPart] = useState<Part | "All">("All");
  const [open, setOpen] = useState<string | null>(params.get("arc") ?? "waves");
  const target = useRef<HTMLLIElement | null>(null);
  const shown = sagas.filter((s) => part === "All" || s.part === part);

  const goTo = (id: string) => {
    setPart("All");
    setOpen(id);
    setParams({ arc: id }, { replace: true, preventScrollReset: true });
    setTimeout(() => target.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
  };

  const toggle = (id: string) => {
    const next = open === id ? null : id;
    setOpen(next);
    setParams(next ? { arc: next } : {}, { replace: true, preventScrollReset: true });
  };

  // Deep link from other pages: /sagas?arc=pain
  useEffect(() => {
    const id = params.get("arc");
    if (id && sagas.some((s) => s.id === id)) {
      setPart("All");
      setOpen(id);
      const t = setTimeout(() => target.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 800);
      return () => clearTimeout(t);
    }
    // only on first arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const involved = new Set(resolved.flatMap((r) => r.people.map((p) => p.character?.slug).filter(Boolean))).size;
  const top = presence[0];

  return (
    <>
      <header className="relative overflow-hidden">
        <span aria-hidden className="pointer-events-none absolute -right-8 top-8 select-none font-kanji text-[26rem] leading-none text-paper/4">
          巻
        </span>
        <div className="relative mx-auto max-w-360 px-5 pb-12 pt-32 md:px-10 md:pb-14 md:pt-44">
          <p className="label mb-6 flex items-center gap-3 text-paper-2">
            <span className="h-px w-10 bg-leaf" />
            The story, arc by arc
          </p>
          <h1 className="font-brush text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] text-paper">
            <span className="block overflow-hidden pb-3">
              <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.15 }}>
                From Waves
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-3 text-leaf">
              <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
                to the war.
              </motion.span>
            </span>
          </h1>
          <motion.p className="mt-6 max-w-lg text-lg text-paper-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            The big arcs in the order they happened. Open one to see where it took place, who the threat was, the moments that mattered and what was different afterwards.
          </motion.p>

          <dl className="mt-10 grid max-w-2xl grid-cols-3 border-l border-t border-line">
            {[
              ["Arcs", sagas.length],
              ["Characters involved", involved],
            ].map(([label, value], i) => (
              <div key={label} className="border-b border-r border-line px-5 py-4">
                <dt className="label text-[0.6rem] text-mute">{label}</dt>
                <dd className="mt-1 font-display text-4xl font-bold leading-none tabular-nums text-paper">
                  <CountUp value={value as number} delay={0.8 + i * 0.1} />
                </dd>
              </div>
            ))}
            <div className="border-b border-r border-line px-5 py-4">
              <dt className="label text-[0.6rem] text-mute">Most present</dt>
              <dd className="mt-1 truncate font-display text-2xl font-bold uppercase leading-tight text-paper md:text-3xl">{top.character.name.split(" ")[0]}</dd>
              <dd className="label text-[0.55rem] text-leaf">{top.arcs} of {sagas.length} arcs</dd>
            </div>
          </dl>

          <ol className="mt-10 flex flex-wrap items-center gap-2" aria-label="Jump to an arc">
            {sagas.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => goTo(s.id)} title={s.title} aria-label={`Arc ${i + 1}: ${s.title}`} className={clsx("grid size-10 place-items-center border font-display text-lg font-bold transition-colors", open === s.id ? "border-leaf bg-leaf text-ink" : "border-line text-paper-2 hover:border-paper/50 hover:text-paper")}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </header>

      <div className="sticky top-(--nav-offset) z-30 border-y border-line bg-ink/95 backdrop-blur-sm transition-[top] duration-300">
        <div className="mx-auto flex max-w-360 gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:px-10">
          {(["All", ...parts] as const).map((p) => (
            <button key={p} type="button" onClick={() => setPart(p)} className={clsx("label relative shrink-0 px-4 py-4 transition-colors", part === p ? "text-paper" : "text-mute hover:text-paper-2")}>
              {p}
              {part === p && <motion.span layoutId="saga-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-leaf" />}
            </button>
          ))}
        </div>
      </div>

      <ol className="mx-auto max-w-360 px-5 pt-4 md:px-10">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((s) => {
            const index = sagas.indexOf(s);
            return (
              <motion.li key={s.id} ref={open === s.id ? target : undefined} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, layout: { duration: 0.4, ease } }} className="border-b border-line">
                <Arc saga={s} number={index + 1} open={open === s.id} onToggle={() => toggle(s.id)} prev={sagas[index - 1]} next={sagas[index + 1]} onJump={goTo} />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>

      <section className="border-t border-line bg-ink-2">
        <div className="mx-auto max-w-360 px-5 py-20 md:px-10 md:py-28">
          <p className="label mb-3 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-leaf" />
            Who was everywhere
          </p>
          <h2 className="mb-10 font-brush text-4xl text-paper md:text-6xl">Most present.</h2>
          <ol className="grid gap-x-12 gap-y-1 md:grid-cols-2">
            {presence.slice(0, 10).map((p, i) => (
              <motion.li key={p.character.slug} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: (i % 5) * 0.06, duration: 0.5 }}>
                <Link to={`/characters/${p.character.slug}`} className="group grid grid-cols-[2rem_3rem_1fr_auto] items-center gap-4 border-b border-line py-3">
                  <span className="font-display text-xl font-bold tabular-nums text-paper/30">{i + 1}</span>
                  <Avatar character={p.character} name={p.character.name} className="size-11 ring-0 ring-offset-0" />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-xl font-bold uppercase leading-tight text-paper transition-colors group-hover:text-leaf">{p.character.name}</span>
                    <span className="mt-1.5 block h-1 bg-line">
                      <motion.span className="block h-full bg-leaf" initial={{ width: 0 }} whileInView={{ width: `${(p.arcs / sagas.length) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 + i * 0.04 }} />
                    </span>
                  </span>
                  <span className="label text-[0.65rem] tabular-nums text-paper-2">{p.arcs} arcs</span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function Arc({ saga: s, number, open, onToggle, prev, next, onJump }: { saga: Saga; number: number; open: boolean; onToggle: () => void; prev?: Saga; next?: Saga; onJump: (id: string) => void }) {
  const people = useMemo(() => resolved.find((r) => r.saga.id === s.id)!.people, [s]);
  const faces = people.filter((p) => p.character?.image).slice(0, 6);
  const moves = useMemo(() => techniquesAmong(new Set(people.map((p) => p.character?.slug).filter(Boolean) as string[]), 6), [people]);
  const squads = s.teams.map((id) => groups.find((g) => g.id === id)).filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div className="group/row relative">
      <button type="button" onClick={onToggle} aria-expanded={open} className="group relative flex w-full items-center gap-4 overflow-hidden py-7 text-left transition-transform duration-500 ease-snap hover:translate-x-2 md:gap-8 md:py-9">
        <span className={clsx("w-14 shrink-0 font-brush text-5xl leading-none transition-colors md:w-24 md:text-7xl", open ? "text-leaf" : "text-paper/25 group-hover:text-paper/60")}>{String(number).padStart(2, "0")}</span>
        <span className="min-w-0 flex-1">
          <span className="label block text-[0.65rem] text-leaf">{s.part}</span>
          <span className="block font-display text-3xl font-bold uppercase leading-tight text-paper md:text-5xl">{s.title}</span>
          <span className="mt-1 block max-w-xl truncate text-paper-2">{s.blurb}</span>
        </span>
        <span aria-hidden className={clsx("hidden select-none font-kanji text-6xl leading-none transition-colors md:block", open ? "text-leaf/60" : "text-paper/10")}>{s.kanji}</span>
        <span className="hidden -space-x-3 lg:flex">
          {faces.map((p) => (
            <Avatar key={p.name} character={p.character} name={p.name} className="size-11 ring-0 ring-offset-0 outline-2 -outline-offset-0 outline-ink" />
          ))}
        </span>
        <span className="grid size-10 shrink-0 place-items-center border border-line transition-colors group-hover:border-leaf">
          <Plus className={clsx("size-5 transition-transform duration-300", open && "rotate-45")} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
            <div className="grid gap-10 pb-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:pl-32">
              <div>
                <p className="max-w-[48ch] text-lg leading-relaxed text-paper-2">{s.story}</p>

                <dl className="mt-6 grid grid-cols-1 border-l border-t border-line sm:grid-cols-2">
                  <div className="border-b border-r border-line px-4 py-3.5">
                    <dt className="label flex items-center gap-1.5 text-[0.55rem] text-mute">
                      <MapPin className="size-3" /> Where
                    </dt>
                    <dd className="mt-1 text-paper">{s.where}</dd>
                  </div>
                  <div className="border-b border-r border-line px-4 py-3.5">
                    <dt className="label flex items-center gap-1.5 text-[0.55rem] text-mute">
                      <Skull className="size-3" /> The threat
                    </dt>
                    <dd className="mt-1 text-paper">{s.threat}</dd>
                  </div>
                </dl>

                <p className="label mb-3 mt-8 text-[0.65rem] text-mute">Moments that mattered</p>
                <ol className="space-y-0 border-t border-line">
                  {s.moments.map((m, i) => (
                    <motion.li key={m} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }} className="grid grid-cols-[2rem_1fr] gap-3 border-b border-line py-3">
                      <span className="font-brush text-2xl leading-none text-leaf">{i + 1}</span>
                      <span className="text-paper-2">{m}</span>
                    </motion.li>
                  ))}
                </ol>

                <div className="mt-8 border-l-4 border-leaf bg-ink-2 p-5">
                  <p className="label text-[0.6rem] text-leaf">What changed</p>
                  <p className="mt-2 text-lg leading-snug text-paper">{s.changed}</p>
                </div>
              </div>

              <div>
                <p className="label mb-3 text-[0.65rem] text-mute">Who was there</p>
                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {people.map((p, n) => (
                    <motion.li key={p.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + n * 0.025 }}>
                      <MemberChip name={p.name} character={p.character} />
                    </motion.li>
                  ))}
                </ul>

                {moves.length > 0 && (
                  <div className="mt-8">
                    <p className="label mb-3 text-[0.65rem] text-mute">Techniques on show</p>
                    <ul className="flex flex-wrap gap-2">
                      {moves.map((t) => (
                        <li key={t.name}>
                          <Link to={`/jutsu?q=${encodeURIComponent(t.name)}`} className="block border border-line px-3 py-1.5 font-display text-base font-semibold uppercase tracking-wide text-paper transition-colors hover:border-leaf hover:text-leaf">
                            {t.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {squads.length > 0 && (
                  <div className="mt-8">
                    <p className="label mb-3 text-[0.65rem] text-mute">Squads involved</p>
                    <ul className="flex flex-wrap gap-2">
                      {squads.map((g) => (
                        <li key={g.id}>
                          <Link to={`/teams?g=${g.id}`} className="label block border border-line px-3 py-2 text-[0.65rem] text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
                            {g.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-5">
                  {prev ? (
                    <button type="button" onClick={() => onJump(prev.id)} className="group flex items-center gap-3 text-left">
                      <ArrowLeft className="size-4 text-mute transition-transform group-hover:-translate-x-1" />
                      <span>
                        <span className="label block text-[0.55rem] text-mute">Before</span>
                        <span className="font-display text-xl font-bold uppercase text-paper transition-colors group-hover:text-leaf">{prev.title}</span>
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}
                  {next && (
                    <button type="button" onClick={() => onJump(next.id)} className="group flex items-center gap-3 text-right">
                      <span>
                        <span className="label block text-[0.55rem] text-mute">After</span>
                        <span className="font-display text-xl font-bold uppercase text-paper transition-colors group-hover:text-leaf">{next.title}</span>
                      </span>
                      <ArrowRight className="size-4 text-mute transition-transform group-hover:translate-x-1" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
