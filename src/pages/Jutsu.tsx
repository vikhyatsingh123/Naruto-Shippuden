import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Dices, Plus, Search, X } from "lucide-react";
import clsx from "clsx";
import { CountUp } from "../components/CountUp";
import { techniques, techniqueByName, type Technique } from "../data/jutsu";
import { kinds, natureKanji, type Kind } from "../data/jutsuInfo";
import { Avatar, MemberChip } from "../features/characters/MemberChip";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;
const PAGE = 36;
const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

const filters = [
  { key: "all", label: "Everything", test: () => true },
  { key: "shared", label: "Shared", test: (t: Technique) => t.users.length > 1 },
  { key: "unique", label: "One of a kind", test: (t: Technique) => t.users.length === 1 },
] as const;

const counts = kinds.map((k) => ({ kind: k, n: techniques.filter((t) => t.kind === k).length })).filter((x) => x.n > 0);
const featured = techniques.filter((t) => t.desc && t.kind !== "Skill & trait").slice(0, 3);

export function Jutsu() {
  useTitle("Technique index");
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [kind, setKind] = useState<Kind | "All">("All");
  const [alpha, setAlpha] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const target = useRef<HTMLLIElement | null>(null);

  const q = normalize(query.trim());
  const list = useMemo(() => {
    const test = filters.find((f) => f.key === filter)!.test;
    const out = techniques.filter((t) => (kind === "All" || t.kind === kind) && test(t) && (!q || normalize(t.name).includes(q) || t.users.some((u) => normalize(u.name).includes(q))));
    return alpha ? [...out].sort((a, b) => a.name.localeCompare(b.name)) : out;
  }, [filter, kind, q, alpha]);

  const shown = q ? list : list.slice(0, limit);
  const people = new Set(techniques.flatMap((t) => t.users.map((u) => u.slug))).size;

  // A search that lands on exactly one technique opens it, so deep links from other pages show the detail.
  useEffect(() => {
    if (q && list.length === 1) setOpen(list[0].name);
  }, [q, list]);

  const setQuery = (value: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (value) n.set("q", value);
      else n.delete("q");
      return n;
    }, { replace: true, preventScrollReset: true });

  const reveal = (name: string) => {
    setQuery("");
    setKind("All");
    setFilter("all");
    setAlpha(false);
    const index = techniques.findIndex((t) => t.name === name);
    setLimit(Math.max(PAGE, index + 1));
    setOpen(name);
    setTimeout(() => target.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
  };

  const random = () => reveal(techniques[Math.floor(Math.random() * techniques.length)].name);

  return (
    <>
      <header className="mx-auto max-w-360 px-5 pb-10 pt-32 md:px-10 md:pb-14 md:pt-44">
        <p className="label mb-6 flex items-center gap-3 text-paper-2">
          <span className="h-px w-10 bg-leaf" />
          Technique index
        </p>
        <h1 className="font-brush text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] text-paper">
          <span className="block overflow-hidden pb-3">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.15 }}>
              Every jutsu,
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-3 text-leaf">
            <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
              and who uses it.
            </motion.span>
          </span>
        </h1>
        <motion.p className="mt-6 max-w-lg text-lg text-paper-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          Techniques, bloodlines and signature traits from every file, sorted by type and element. Open one to read what it does, who shares it and where it shows up in the story.
        </motion.p>

        <dl className="mt-10 grid max-w-xl grid-cols-3 border-l border-t border-line">
          {[
            ["Entries", techniques.length],
            ["Shared by 2+", techniques.filter((t) => t.users.length > 1).length],
            ["Characters", people],
          ].map(([label, value], i) => (
            <div key={label} className="border-b border-r border-line px-5 py-4">
              <dt className="label text-[0.6rem] text-mute">{label}</dt>
              <dd className="mt-1 font-display text-4xl font-bold leading-none tabular-nums text-paper">
                <CountUp value={value as number} delay={0.8 + i * 0.1} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10">
          <p className="label mb-3 text-[0.65rem] text-mute">By type</p>
          <div className="flex h-3 overflow-hidden" aria-hidden>
            {counts.map((c, i) => (
              <motion.span key={c.kind} title={`${c.kind}: ${c.n}`} className={clsx("h-full border-r-2 border-ink last:border-r-0", i % 2 ? "bg-paper-2/70" : "bg-leaf")} style={{ flexGrow: c.n, flexBasis: 0, opacity: kind === "All" || kind === c.kind ? 1 : 0.25 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, ease, delay: 0.9 + i * 0.05 }} />
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-360 px-5 pb-14 md:px-10">
        <p className="label mb-4 text-[0.65rem] text-mute">The ones everybody asks about</p>
        <ul className="grid gap-3 md:grid-cols-3">
          {featured.map((t, i) => (
            <motion.li key={t.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }}>
              <button type="button" onClick={() => reveal(t.name)} className="sweep group relative flex h-full min-h-56 w-full flex-col justify-between overflow-hidden border border-line bg-ink-2 p-6 text-left [--sweep-bg:var(--color-leaf)] hover:text-ink">
                <span aria-hidden className="pointer-events-none absolute -bottom-6 -right-2 select-none font-kanji text-[9rem] leading-none text-paper/6 transition-colors group-hover:text-ink/15">
                  {t.kind === "Dōjutsu" ? "眼" : "術"}
                </span>
                <div className="relative flex items-center justify-between">
                  <span className="label text-[0.6rem] opacity-70">{t.kind}</span>
                  <span className="font-display text-3xl font-bold tabular-nums">{t.users.length}</span>
                </div>
                <div className="relative mt-8">
                  <h3 className="font-display text-3xl font-bold uppercase leading-none">{t.name}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed opacity-80">{t.desc}</p>
                </div>
              </button>
            </motion.li>
          ))}
        </ul>
      </section>

      <div className="sticky top-(--nav-offset) z-30 border-y border-line bg-ink/95 backdrop-blur-sm transition-[top] duration-300">
        <div className="mx-auto max-w-360 px-5 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
              {filters.map((f) => (
                <button key={f.key} type="button" onClick={() => { setFilter(f.key); setLimit(PAGE); }} className={clsx("label relative shrink-0 px-4 py-4 transition-colors", filter === f.key ? "text-paper" : "text-mute hover:text-paper-2")}>
                  {f.label}
                  {filter === f.key && <motion.span layoutId="jutsu-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-leaf" />}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 py-2">
              <label className="flex items-center gap-2.5 border-b border-line pb-1.5 focus-within:border-leaf">
                <Search className="size-4 text-mute" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a move or a name" aria-label="Search techniques" className="w-40 bg-transparent text-sm text-paper placeholder:text-mute focus-visible:outline-none md:w-56" />
                {query && (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear" className="text-mute hover:text-paper">
                    <X className="size-4" />
                  </button>
                )}
              </label>
              <div className="flex items-center border border-line" role="group" aria-label="Sort">
                {([[false, "Popular"], [true, "A–Z"]] as const).map(([v, label]) => (
                  <button key={label} type="button" aria-pressed={alpha === v} onClick={() => setAlpha(v)} className={clsx("label relative px-3 py-1.5 text-[0.62rem] transition-colors", alpha === v ? "text-ink" : "text-paper-2 hover:text-paper")}>
                    {alpha === v && <motion.span layoutId="jutsu-sort" className="absolute inset-0 bg-paper" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                    <span className="relative">{label}</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={random} aria-label="Open a random technique" title="Random technique" className="grid size-9 place-items-center border border-line text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
                <Dices className="size-4" />
              </button>
            </div>
          </div>
          <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] md:mx-0 md:px-0">
            {(["All", ...counts.map((c) => c.kind)] as const).map((k) => (
              <button key={k} type="button" onClick={() => { setKind(k); setLimit(PAGE); }} aria-pressed={kind === k} className={clsx("label shrink-0 border px-3 py-1.5 text-[0.6rem] transition-colors", kind === k ? "border-leaf bg-leaf text-ink" : "border-line text-paper-2 hover:border-paper/40 hover:text-paper")}>
                {k}
                {k !== "All" && <span className="ml-1.5 opacity-60">{counts.find((c) => c.kind === k)?.n}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="mx-auto max-w-360 px-5 pb-32 pt-4 md:px-10">
        {shown.map((t, i) => (
          <motion.li key={t.name} ref={open === t.name ? target : undefined} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -30px 0px" }} transition={{ duration: 0.4, delay: Math.min(i % PAGE, 6) * 0.03 }} className="border-b border-line">
            <Row technique={t} open={open === t.name} onToggle={() => setOpen(open === t.name ? null : t.name)} onRelated={reveal} q={q} />
          </motion.li>
        ))}
        {list.length === 0 && (
          <li className="py-24 text-center">
            <p className="font-brush text-4xl text-paper">No technique matches.</p>
            <p className="mt-2 text-mute">Try a shorter word, a different type, or a character's name.</p>
          </li>
        )}
        {!q && list.length > limit && (
          <li className="pt-10 text-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="label sweep inline-flex h-12 items-center border border-line px-7 text-[0.75rem] text-paper [--sweep-bg:var(--color-paper)] hover:text-ink">
              Show {Math.min(PAGE, list.length - limit)} more · {list.length - limit} left
            </button>
          </li>
        )}
      </ul>
    </>
  );
}

function Row({ technique: t, open, onToggle, onRelated, q }: { technique: Technique; open: boolean; onToggle: () => void; onRelated: (name: string) => void; q: string }) {
  const faces = t.users.filter((u) => u.image).slice(0, 4);
  return (
    <div className="group/row relative">
      <button type="button" onClick={onToggle} aria-expanded={open} className="group flex w-full items-center gap-4 py-5 text-left transition-transform duration-500 ease-snap hover:translate-x-2 md:gap-8 md:py-6">
        <span className={clsx("w-12 shrink-0 font-display text-4xl font-bold leading-none tabular-nums transition-colors md:w-20 md:text-5xl", open ? "text-leaf" : "text-paper/25 group-hover:text-paper/60")}>{t.users.length}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-2xl font-bold uppercase leading-tight text-paper md:text-4xl">{t.name}</span>
          <span className="label mt-0.5 flex items-center gap-3 text-[0.58rem] text-mute">
            <span className="text-leaf">{t.kind}</span>
            {t.nature && <span className="font-kanji text-sm normal-case tracking-normal text-paper-2">{natureKanji[t.nature]}</span>}
            <span>{t.users.length === 1 ? "One of a kind" : `Shared by ${t.users.length}`}</span>
          </span>
        </span>
        <span className="hidden -space-x-3 sm:flex">
          {faces.map((u) => (
            <Avatar key={u.slug} character={u} name={u.name} className="size-10 ring-0 ring-offset-0 outline-2 -outline-offset-0 outline-ink" />
          ))}
          {t.users.length > faces.length && <span className="label relative z-10 grid size-10 place-items-center rounded-full bg-ink-3 text-[0.6rem] text-paper-2 outline-2 outline-ink">+{t.users.length - faces.length}</span>}
        </span>
        <span className="grid size-9 shrink-0 place-items-center border border-line transition-colors group-hover:border-leaf">
          <Plus className={clsx("size-4 transition-transform duration-300", open && "rotate-45")} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden">
            <div className="grid gap-8 pb-10 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:pl-28">
              <div>
                <p className="max-w-[44ch] text-lg leading-relaxed text-paper-2">{t.desc ?? "Nobody has written up this one yet. If you know how it works, a pull request is welcome."}</p>

                <dl className="mt-5 grid grid-cols-2 border-l border-t border-line">
                  {[
                    ["Type", t.kind],
                    ["Element", t.nature ?? "None"],
                  ].map(([k, v]) => (
                    <div key={k} className="border-b border-r border-line px-3.5 py-3">
                      <dt className="label text-[0.55rem] text-mute">{k}</dt>
                      <dd className="mt-1 font-display text-lg font-bold uppercase leading-tight text-paper">{v}</dd>
                    </div>
                  ))}
                </dl>

                {t.arcs.length > 0 && (
                  <div className="mt-6">
                    <p className="label mb-2 text-[0.6rem] text-mute">Users appear in these arcs</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {t.arcs.slice(0, 6).map((a) => (
                        <li key={a.id}>
                          <Link to={`/sagas?arc=${a.id}`} className="label block border border-line px-2.5 py-1.5 text-[0.6rem] text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
                            {a.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.related.length > 0 && (
                  <div className="mt-6">
                    <p className="label mb-2 text-[0.6rem] text-mute">Often seen with</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {t.related.map((r) => (
                        <li key={r}>
                          <button type="button" disabled={!techniqueByName.has(r.toLowerCase())} onClick={() => onRelated(techniqueByName.get(r.toLowerCase())!.name)} className="border border-line px-2.5 py-1 text-sm text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
                            {r}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <p className="label mb-3 text-[0.65rem] text-mute">Who has it</p>
                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {t.users.map((u) => (
                    <li key={u.slug}>
                      <MemberChip name={u.name} character={u} mark={Boolean(q) && u.name.toLowerCase().includes(q)} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
