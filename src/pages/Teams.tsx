import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Search, X } from "lucide-react";
import clsx from "clsx";
import { CountUp } from "../components/CountUp";
import { findByName, groups, kindLabel, profileOf, totalOf, type Group } from "../data/groups";
import { statLabels, type Stats } from "../data/profiles";
import { Avatar, MemberChip } from "../features/characters/MemberChip";
import { Radar } from "../features/characters/Radar";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;
const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const filters = [
  { key: "all", label: "Everything" },
  { key: "squad", label: "Squads" },
  { key: "organization", label: "Organizations" },
  { key: "group", label: "Collectives" },
  { key: "clan", label: "Clans" },
] as const;

const covered = new Set(groups.flatMap((g) => g.members.map((m) => findByName(m.name)?.slug).filter(Boolean)));
const summary = [
  { label: "Squads", value: groups.filter((g) => g.kind === "squad").length },
  { label: "Organizations", value: groups.filter((g) => g.kind === "organization").length },
  { label: "Collectives", value: groups.filter((g) => g.kind === "group").length },
  { label: "Clans", value: groups.filter((g) => g.kind === "clan").length },
  { label: "Characters placed", value: covered.size },
];

export function Teams() {
  useTitle("Teams and clans");
  const [params, setParams] = useSearchParams();
  const [kind, setKind] = useState<(typeof filters)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(params.get("g"));
  const target = useRef<HTMLLIElement | null>(null);

  const q = normalize(query.trim());
  const shown = groups.filter((g) => (kind === "all" || g.kind === kind) && (!q || normalize(g.name).includes(q) || g.members.some((m) => normalize(m.name).includes(q))));

  useEffect(() => {
    const id = params.get("g");
    const group = groups.find((g) => g.id === id);
    if (!group) return;
    setKind("all");
    setOpenId(group.id);
    const t = setTimeout(() => target.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 700);
    return () => clearTimeout(t);
  }, [params]);

  const toggle = (id: string) => {
    const next = openId === id ? null : id;
    setOpenId(next);
    setParams(next ? { g: next } : {}, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <header className="mx-auto max-w-360 px-5 pb-12 pt-32 md:px-10 md:pb-16 md:pt-44">
        <p className="label mb-6 flex items-center gap-3 text-paper-2">
          <span className="h-px w-10 bg-leaf" />
          Who fights with who
        </p>
        <h1 className="font-brush text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] text-paper">
          <span className="block overflow-hidden pb-3">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.15 }}>
              Squads, clans
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-3 text-leaf">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
              and organizations.
            </motion.span>
          </span>
        </h1>
        <motion.p className="mt-6 max-w-lg text-lg text-paper-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          Every cell, bloodline and criminal outfit in the files, with their rosters, leaders and combined power profile. Open a row to see who is inside.
        </motion.p>

        <dl className="mt-12 grid grid-cols-2 border-l border-t border-line md:grid-cols-5">
          {summary.map((s, i) => (
            <div key={s.label} className="border-b border-r border-line px-5 py-5">
              <dt className="label text-[0.6rem] text-mute">{s.label}</dt>
              <dd className="mt-1 font-display text-5xl font-bold leading-none tabular-nums text-paper">
                <CountUp value={s.value} delay={0.8 + i * 0.1} />
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="sticky top-(--nav-offset) z-30 border-y border-line bg-ink/95 backdrop-blur-sm transition-[top] duration-300">
        <div className="mx-auto flex max-w-360 items-center justify-between gap-4 px-5 md:px-10">
          <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
            {filters.map((f) => (
              <button key={f.key} type="button" onClick={() => setKind(f.key)} className={clsx("label relative shrink-0 px-4 py-4 transition-colors", kind === f.key ? "text-paper" : "text-mute hover:text-paper-2")}>
                {f.label}
                {kind === f.key && <motion.span layoutId="teams-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-leaf" />}
              </button>
            ))}
          </div>
          <label className="hidden shrink-0 items-center gap-2.5 border-b border-line pb-1.5 focus-within:border-leaf md:flex">
            <Search className="size-4 text-mute" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a team or member" aria-label="Find a team or member" className="w-52 bg-transparent text-sm text-paper placeholder:text-mute focus-visible:outline-none" />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear" className="text-mute hover:text-paper">
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
      </div>

      <ul className="mx-auto max-w-360 px-5 pb-32 pt-6 md:px-10">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((g, i) => (
            <motion.li
              key={g.id}
              layout
              ref={g.id === openId ? target : undefined}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.04, layout: { duration: 0.4, ease } }}
              className="border-b border-line"
            >
              <Row group={g} index={i} open={openId === g.id} onToggle={() => toggle(g.id)} q={q} />
            </motion.li>
          ))}
        </AnimatePresence>
        {shown.length === 0 && (
          <li className="py-24 text-center">
            <p className="font-brush text-4xl text-paper">No squad matches.</p>
            <p className="mt-2 text-mute">Try a character's name, like “Kakashi”, and we will show every group they belong to.</p>
          </li>
        )}
      </ul>
    </>
  );
}

function Row({ group, index, open, onToggle, q }: { group: Group; index: number; open: boolean; onToggle: () => void; q: string }) {
  const accent = group.kind === "organization" ? "[--side:var(--color-blood)]" : "[--side:var(--color-leaf)]";
  const people = useMemo(() => group.members.map((m) => ({ ...m, character: findByName(m.name) })), [group]);
  const faces = people.filter((p) => p.character?.image).slice(0, 5);

  const facts = useMemo(() => {
    const known = people.filter((p) => p.character);
    const rated = known.filter((p) => profileOf(p.character!).stats);
    const average = rated.length ? (statLabels.map((_, i) => Math.round((rated.reduce((s, p) => s + profileOf(p.character!).stats![i], 0) / rated.length) * 2) / 2) as unknown as Stats) : null;
    const strongest = rated.length ? [...rated].sort((a, b) => totalOf(b.character!) - totalOf(a.character!))[0] : null;
    const leader = people.find((p) => p.role && /sensei|leader|founder|first|boss|elder|head/i.test(p.role));
    const heroes = known.filter((p) => p.character!.side === "hero").length;
    return { average, strongest, leader, heroes, villains: known.length - heroes, unknown: people.length - known.length };
  }, [people]);

  const total = facts.heroes + facts.villains;

  return (
    <div className={clsx("group/row relative", accent)}>
      <span aria-hidden className="absolute inset-y-0 -left-5 w-0.5 origin-top scale-y-0 bg-(--side) transition-transform duration-500 ease-snap group-hover/row:scale-y-100 md:-left-10" />
      <button type="button" onClick={onToggle} aria-expanded={open} className="group flex w-full items-center gap-4 py-6 text-left transition-transform duration-500 ease-snap hover:translate-x-2 md:gap-8 md:py-8">
        <span className={clsx("w-14 shrink-0 font-brush text-5xl leading-none transition-colors md:w-24 md:text-7xl", open ? "text-(--side)" : "text-paper/25 group-hover:text-paper/60")}>{group.number ?? String(index + 1).padStart(2, "0")}</span>
        <span className="min-w-0 flex-1">
          <span className="label block text-[0.65rem] text-(--side)">
            {kindLabel[group.kind]}
            {group.village && <span className="text-mute"> · {group.village}</span>}
          </span>
          <span className="block truncate font-display text-3xl font-bold uppercase leading-tight text-paper md:text-5xl">{group.name}</span>
        </span>
        <span className="hidden text-right md:block">
          <span className="block font-display text-3xl font-bold leading-none tabular-nums text-paper">{group.members.length}</span>
          <span className="label text-[0.55rem] text-mute">members</span>
        </span>
        <span className="hidden -space-x-3 sm:flex">
          {faces.map((p) => (
            <Avatar key={p.name} character={p.character} name={p.name} className="size-11 ring-0 ring-offset-0 outline-2 -outline-offset-0 outline-ink" />
          ))}
          {group.members.length > faces.length && <span className="label relative z-10 grid size-11 place-items-center rounded-full bg-ink-3 text-[0.65rem] text-paper-2 outline-2 outline-ink">+{group.members.length - faces.length}</span>}
        </span>
        <span className="grid size-10 shrink-0 place-items-center border border-line transition-colors group-hover:border-(--side)">
          <Plus className={clsx("size-5 transition-transform duration-300", open && "rotate-45")} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
            <div className="grid gap-10 pb-12 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:pl-32">
              <div>
                <p className="max-w-[44ch] text-lg leading-relaxed text-paper-2">{group.blurb}</p>

                <dl className="mt-6 grid grid-cols-2 border-l border-t border-line">
                  {[
                    ["Members", String(group.members.length)],
                    [facts.leader?.role ?? "Leader", facts.leader?.name ?? "None listed"],
                    ["Strongest", facts.strongest?.name ?? "Unrated"],
                    ["Village", group.village ?? "Everywhere"],
                  ].map(([k, v]) => (
                    <div key={k} className="border-b border-r border-line px-3.5 py-3">
                      <dt className="label text-[0.55rem] text-mute">{k}</dt>
                      <dd className="mt-1 truncate font-display text-lg font-bold uppercase leading-tight text-paper">{v}</dd>
                    </div>
                  ))}
                </dl>

                {total > 0 && (
                  <div className="mt-6">
                    <div className="mb-2 flex justify-between text-[0.6rem]">
                      <span className="label text-leaf">{facts.heroes} on the Leaf side</span>
                      <span className="label text-blood">{facts.villains} against</span>
                    </div>
                    <div className="flex h-2 overflow-hidden bg-line">
                      <motion.span className="h-full bg-leaf" initial={{ width: 0 }} animate={{ width: `${(facts.heroes / total) * 100}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: 0.2 }} />
                      <motion.span className="h-full bg-blood" initial={{ width: 0 }} animate={{ width: `${(facts.villains / total) * 100}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: 0.3 }} />
                    </div>
                  </div>
                )}

                {facts.average && (
                  <div className="mt-8">
                    <p className="label mb-2 text-[0.6rem] text-mute">Combined profile · average rating</p>
                    <div className="max-w-xs">
                      <Radar stats={facts.average} colorA="var(--side)" />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <p className="label mb-3 text-[0.65rem] text-mute">Roster</p>
                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {people.map((p, n) => (
                    <motion.li key={p.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + n * 0.03 }}>
                      <MemberChip name={p.name} role={p.role} character={p.character} mark={Boolean(q) && normalize(p.name).includes(q)} />
                    </motion.li>
                  ))}
                </ul>
                {facts.unknown > 0 && <p className="mt-4 text-sm text-mute">{facts.unknown} {facts.unknown > 1 ? "members have" : "member has"} no file here yet.</p>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
