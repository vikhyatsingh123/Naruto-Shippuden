import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Check, ChevronDown, Link2, Search, Shuffle } from "lucide-react";
import clsx from "clsx";
import { characters, getCharacter, type Character } from "../data/characters";
import { groupsOf, kindLabel, profileOf } from "../data/groups";
import { statLabels, type Stats } from "../data/profiles";
import { Portrait } from "../features/characters/Portrait";
import { Radar } from "../features/characters/Radar";
import { useTitle } from "../hooks/useTitle";

const ease = [0.2, 0.7, 0.2, 1] as const;
const presets: [string, string, string][] = [
  ["naruto-uzumaki", "sasuke-uchiha", "Naruto vs Sasuke"],
  ["hashirama-senju", "madara-uchiha", "Hashirama vs Madara"],
  ["itachi-uchiha", "kakashi-hatake", "Itachi vs Kakashi"],
  ["minato-namikaze", "obito-uchiha", "Minato vs Obito"],
  ["pain", "naruto-uzumaki", "Pain vs Naruto"],
  ["tsunade", "orochimaru", "Tsunade vs Orochimaru"],
  ["might-guy", "madara-uchiha", "Guy vs Madara"],
  ["gaara", "rock-lee", "Gaara vs Lee"],
];

const A = "#e8590c";
const B = "#4f8fd6";

const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const total = (s: Stats) => s.reduce((sum, v) => sum + v, 0);
const statsOf = (c: Character) => profileOf(c).stats ?? ([0, 0, 0, 0, 0, 0, 0, 0] as Stats);

export function Compare() {
  useTitle("Versus");
  const [params, setParams] = useSearchParams();
  const a = getCharacter(params.get("a") ?? "naruto-uzumaki") ?? characters[0];
  const b = getCharacter(params.get("b") ?? "sasuke-uchiha") ?? characters[1];

  const set = (key: "a" | "b", slug: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.set("a", key === "a" ? slug : a.slug);
      n.set("b", key === "b" ? slug : b.slug);
      return n;
    }, { replace: true, preventScrollReset: true });

  const shuffle = () => {
    const pick = () => characters[Math.floor(Math.random() * characters.length)];
    const x = pick();
    let y = pick();
    while (y.slug === x.slug) y = pick();
    setParams({ a: x.slug, b: y.slug }, { replace: true, preventScrollReset: true });
  };

  const [copied, setCopied] = useState(false);
  const swap = () => setParams({ a: b.slug, b: a.slug }, { replace: true, preventScrollReset: true });
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const sa = statsOf(a);
  const sb = statsOf(b);
  const ta = total(sa);
  const tb = total(sb);
  const winsA = sa.filter((v, i) => v > sb[i]).length;
  const winsB = sb.filter((v, i) => v > sa[i]).length;
  const ties = statLabels.length - winsA - winsB;
  const verdict = ta === tb ? "Dead even." : `${(ta > tb ? a : b).name} edges it.`;

  return (
    <>
      <header className="mx-auto max-w-360 px-5 pb-10 pt-32 md:px-10 md:pt-44">
        <p className="label mb-5 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-leaf" />
          Settle the argument
        </p>
        <h1 className="font-brush text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] text-paper">
          Who <span className="text-leaf">wins?</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-paper-2">Pick any two characters and put their ratings side by side. The numbers are our own estimates, so expect arguments.</p>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Classic matchups">
          {presets.map(([x, y, label]) => {
            const on = a.slug === x && b.slug === y;
            return (
              <button key={label} type="button" onClick={() => setParams({ a: x, b: y }, { replace: true, preventScrollReset: true })} aria-pressed={on} className={clsx("label border px-3.5 py-2 text-[0.65rem] transition-colors", on ? "border-leaf bg-leaf text-ink" : "border-line text-paper-2 hover:border-paper/40 hover:text-paper")}>
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <section className="mx-auto max-w-360 px-5 pb-10 md:px-10">
        <div className="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-0">
          <Fighter character={a} color={A} onPick={(s) => set("a", s)} exclude={b.slug} align="left" />
          <div className="relative grid place-items-center py-2 md:px-6">
            <motion.span key={a.slug + b.slug} initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="font-brush text-7xl leading-none text-paper md:text-8xl">
              VS
            </motion.span>
            <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 md:absolute md:bottom-0 md:mt-0 md:w-40 md:flex-col md:items-center md:gap-y-2">
              <button type="button" onClick={swap} className="label inline-flex items-center gap-2 text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
                <ArrowLeftRight className="size-3.5" />
                Swap sides
              </button>
              <button type="button" onClick={shuffle} className="label inline-flex items-center gap-2 text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
                <Shuffle className="size-3.5" />
                Random pair
              </button>
              <button type="button" onClick={copyLink} className="label inline-flex items-center gap-2 text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
                {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
                {copied ? "Link copied" : "Share matchup"}
              </button>
            </div>
          </div>
          <Fighter character={b} color={B} onPick={(s) => set("b", s)} exclude={a.slug} align="right" />
        </div>
      </section>

      <section className="border-t border-line bg-ink-2">
        <div className="mx-auto grid max-w-360 gap-14 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
          <div className="mx-auto w-full max-w-md">
            <Radar key={a.slug + b.slug} stats={sa} other={sb} colorA={A} colorB={B} />
          </div>

          <div>
            <ul className="space-y-5">
              {statLabels.map((label, i) => (
                <Bar key={label} label={label} a={sa[i]} b={sb[i]} />
              ))}
            </ul>

            <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-end gap-4 border-t border-line pt-8">
              <p className={clsx("font-display text-6xl font-bold leading-none tabular-nums md:text-7xl", ta >= tb ? "text-paper" : "text-paper/35")} style={ta >= tb ? { color: A } : undefined}>
                {ta}
              </p>
              <p className="label pb-2 text-[0.65rem] text-mute">Total</p>
              <p className={clsx("text-right font-display text-6xl font-bold leading-none tabular-nums md:text-7xl", tb >= ta ? "text-paper" : "text-paper/35")} style={tb >= ta ? { color: B } : undefined}>
                {tb}
              </p>
            </div>
            <AnimatePresence mode="wait">
              <motion.p key={verdict} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 text-center font-brush text-4xl text-paper md:text-5xl">
                {verdict}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-360 px-5 py-20 md:px-10 md:py-28">
          <p className="label mb-3 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-leaf" />
            Head to head
          </p>
          <h2 className="mb-10 font-brush text-4xl text-paper md:text-6xl">Beyond the numbers.</h2>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)]">
            <Dossier character={a} color={A} />

            <div className="order-first border border-line bg-ink-2 p-6 lg:order-none">
              <p className="label text-[0.65rem] text-mute">Stat tally</p>
              <div className="mt-4 flex h-3 overflow-hidden bg-ink-3">
                <motion.span className="h-full" style={{ background: A }} animate={{ flexGrow: winsA }} transition={{ duration: 0.6, ease }} />
                <motion.span className="h-full bg-paper/30" animate={{ flexGrow: ties }} transition={{ duration: 0.6, ease }} />
                <motion.span className="h-full" style={{ background: B }} animate={{ flexGrow: winsB }} transition={{ duration: 0.6, ease }} />
              </div>
              <div className="mt-3 flex justify-between font-display text-3xl font-bold leading-none tabular-nums">
                <span style={{ color: A }}>{winsA}</span>
                <span className="text-paper-2">{ties}</span>
                <span style={{ color: B }}>{winsB}</span>
              </div>
              <div className="label mt-1 flex justify-between text-[0.55rem] text-mute">
                <span>{a.name.split(" ")[0]} leads</span>
                <span>Level</span>
                <span>{b.name.split(" ")[0]} leads</span>
              </div>

              <p className="label mb-3 mt-8 text-[0.65rem] text-mute">Common ground</p>
              <ul className="space-y-2.5">
                {commonGround(a, b).map((line) => (
                  <li key={line} className="flex gap-3 text-paper-2">
                    <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-leaf" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <Dossier character={b} color={B} />
          </div>
        </div>
      </section>
    </>
  );
}

function commonGround(a: Character, b: Character) {
  const pa = profileOf(a);
  const pb = profileOf(b);
  const out: string[] = [];
  for (const [label, name] of pa.relations ?? []) if (name === b.name) out.push(`${b.name} is listed as ${a.name}'s ${label.toLowerCase()}.`);
  for (const [label, name] of pb.relations ?? []) if (name === a.name) out.push(`${a.name} is listed as ${b.name}'s ${label.toLowerCase()}.`);
  if (pa.village && pa.village === pb.village) out.push(`Both come from ${pa.village}.`);
  if (pa.clan && pa.clan === pb.clan) out.push(`Both belong to the ${pa.clan} clan.`);
  const mine = new Map(groupsOf(a).filter((x) => x.group.kind !== "clan").map((x) => [x.group.id, x.group.name]));
  const shared = groupsOf(b).filter((x) => mine.has(x.group.id)).map((x) => x.group.name);
  if (shared.length) out.push(`Both appear in ${shared.join(" and ")}.`);
  out.push(a.side === b.side ? `Both fight on the ${a.side === "hero" ? "Leaf" : "villain"} side.` : "They are on opposite sides.");
  return out;
}

function Dossier({ character, color }: { character: Character; color: string }) {
  const p = profileOf(character);
  const squads = groupsOf(character).filter((x) => x.group.kind !== "clan");
  return (
    <div className="border-t-4 bg-ink-2 p-6" style={{ borderColor: color }}>
      <Link to={`/characters/${character.slug}`} className="font-display text-4xl font-bold uppercase leading-none text-paper transition-colors hover:text-leaf">
        {character.name}
      </Link>
      {p.title && <p className="label mt-2 text-[0.65rem] text-mute">{p.title}</p>}
      <dl className="mt-6 grid grid-cols-2 gap-y-4">
        {[
          ["Village", p.village],
          ["Clan", p.clan],
          ["Side", character.side === "hero" ? "Hero" : "Villain"],
          ["Squads", squads.length ? String(squads.length) : undefined],
        ]
          .filter((r): r is [string, string] => Boolean(r[1]))
          .map(([k, v]) => (
            <div key={k}>
              <dt className="label text-[0.55rem] text-mute">{k}</dt>
              <dd className="font-display text-lg font-bold uppercase text-paper">{v}</dd>
            </div>
          ))}
      </dl>
      {p.abilities && (
        <>
          <p className="label mb-2 mt-6 text-[0.6rem] text-mute">Known for</p>
          <ul className="flex flex-wrap gap-1.5">
            {p.abilities.map((t) => (
              <li key={t} className="border border-line px-2.5 py-1 text-sm text-paper-2">
                {t}
              </li>
            ))}
          </ul>
        </>
      )}
      {squads.length > 0 && (
        <>
          <p className="label mb-2 mt-6 text-[0.6rem] text-mute">Part of</p>
          <ul className="space-y-1 text-paper-2">
            {squads.slice(0, 4).map((x) => (
              <li key={x.group.id}>
                <Link to={`/teams?g=${x.group.id}`} className="underline decoration-line underline-offset-4 transition-colors hover:text-leaf">
                  {x.group.name}
                </Link>
                <span className="label ml-2 text-[0.55rem] text-mute">{kindLabel[x.group.kind]}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Bar({ label, a, b }: { label: string; a: number; b: number }) {
  return (
    <li className="grid grid-cols-[1fr_5.5rem_1fr] items-center gap-3 md:grid-cols-[1fr_7rem_1fr]">
      <div className="flex items-center justify-end gap-3">
        <span className={clsx("font-display text-lg font-bold tabular-nums", a >= b ? "text-paper" : "text-mute")}>{a}</span>
        <div className="h-2.5 flex-1 bg-ink-3">
          <motion.div className="ml-auto h-full" style={{ background: A, opacity: a >= b ? 1 : 0.45 }} initial={false} animate={{ width: `${(a / 5) * 100}%` }} transition={{ duration: 0.8, ease }} />
        </div>
      </div>
      <span className="label text-center text-[0.6rem] text-paper-2 md:text-[0.65rem]">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-2.5 flex-1 bg-ink-3">
          <motion.div className="h-full" style={{ background: B, opacity: b >= a ? 1 : 0.45 }} initial={false} animate={{ width: `${(b / 5) * 100}%` }} transition={{ duration: 0.8, ease }} />
        </div>
        <span className={clsx("font-display text-lg font-bold tabular-nums", b >= a ? "text-paper" : "text-mute")}>{b}</span>
      </div>
    </li>
  );
}

function Fighter({ character, color, onPick, exclude, align }: { character: Character; color: string; onPick: (slug: string) => void; exclude: string; align: "left" | "right" }) {
  const profile = profileOf(character);
  return (
    <motion.div initial={{ opacity: 0, x: align === "left" ? -50 : 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease }} className="min-w-0">
      <Picker current={character} color={color} onPick={onPick} exclude={exclude} />
      <Link to={`/characters/${character.slug}`} className="group relative mt-3 block">
        <div className="panel-cut relative aspect-4/3 overflow-hidden bg-ink-2 md:aspect-3/4 lg:aspect-4/3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={character.slug} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <Portrait character={character} />
            </motion.div>
          </AnimatePresence>
          <div className="halftone pointer-events-none absolute inset-0 text-ink/20" />
        </div>
        <div className="absolute inset-x-0 bottom-0 border-t-2 bg-ink p-4" style={{ borderColor: color }}>
          <p className="truncate font-display text-3xl font-bold uppercase leading-tight text-paper">{character.name}</p>
          <p className="label mt-1 truncate text-[0.6rem] text-mute">{profile.title ?? (character.side === "hero" ? "Hero" : "Villain")}</p>
        </div>
      </Link>
    </motion.div>
  );
}

function Picker({ current, color, onPick, exclude }: { current: Character; color: string; onPick: (slug: string) => void; exclude: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const list = useMemo(() => {
    const q = normalize(query.trim());
    return characters.filter((c) => c.slug !== exclude && (!q || normalize(c.name).includes(q))).slice(0, 60);
  }, [query, exclude]);

  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => { setOpen((o) => !o); setQuery(""); }} aria-expanded={open} className="flex h-12 w-full items-center justify-between gap-3 border border-line bg-ink px-4 transition-colors hover:border-paper/40" style={{ borderLeftColor: color, borderLeftWidth: 4 }}>
        <span className="label truncate text-[0.7rem] text-paper">Change fighter</span>
        <ChevronDown className={clsx("size-4 text-mute transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 top-full z-40 mt-1 border border-line bg-ink-2 shadow-2xl shadow-black/60">
            <label className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-4 text-mute" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" className="h-12 w-full bg-transparent text-paper placeholder:text-mute focus-visible:outline-none" />
            </label>
            <ul className="max-h-72 overflow-y-auto py-1" data-lenis-prevent>
              {list.map((c) => (
                <li key={c.slug}>
                  <button type="button" onClick={() => { onPick(c.slug); setOpen(false); }} className={clsx("flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-ink-3", c.slug === current.slug && "bg-ink-3")}>
                    <span className="size-8 shrink-0 overflow-hidden rounded-full bg-ink-3">{c.image && <img src={c.image} alt="" loading="lazy" className="size-full object-cover object-top" />}</span>
                    <span className="truncate font-display text-lg font-semibold uppercase tracking-wide text-paper">{c.name}</span>
                  </button>
                </li>
              ))}
              {list.length === 0 && <li className="px-4 py-6 text-center text-mute">Nobody by that name.</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
