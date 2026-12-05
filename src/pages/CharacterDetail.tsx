import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Download, Link2, Shuffle, Swords } from "lucide-react";
import { characters, formatNumber, getCharacter, sideColor } from "../data/characters";
import { findByName, groupsOf, kindLabel, profileOf } from "../data/groups";
import { HeartButton } from "../features/characters/HeartButton";
import { Portrait } from "../features/characters/Portrait";
import { downloadCard } from "../features/characters/cardImage";
import { similarTo } from "../data/similar";
import { pushRecent } from "../hooks/useRecent";
import { MemberChip } from "../features/characters/MemberChip";
import { Radar } from "../features/characters/Radar";
import { useMeta } from "../hooks/useTitle";
import { characterMeta } from "../seo/meta";
import { NotFound } from "./NotFound";

const ease = [0.7, 0, 0.2, 1] as const;

export function CharacterDetail() {
  const { slug } = useParams();
  const character = getCharacter(slug);
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const { scrollY } = useScroll();
  const shift = useTransform(scrollY, [0, 700], [0, -44]);
  useMeta(character ? characterMeta(character) : undefined);

  const i = character ? characters.indexOf(character) : -1;
  const prev = characters[(i - 1 + characters.length) % characters.length];
  const next = characters[(i + 1) % characters.length];

  useEffect(() => {
    if (!character) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(el.tagName)) return;
      if (e.key === "ArrowLeft") navigate(`/characters/${prev.slug}`);
      if (e.key === "ArrowRight") navigate(`/characters/${next.slug}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [character, navigate, prev, next]);

  useEffect(() => setCopied(false), [slug]);
  useEffect(() => {
    if (slug) pushRecent(slug);
  }, [slug]);

  if (!character) return <NotFound />;

  const profile = profileOf(character);
  const similar = similarTo(character);
  const memberships = groupsOf(character);
  const squads = memberships.filter((m) => m.group.kind !== "clan");
  const clan = memberships.find((m) => m.group.kind === "clan");
  const sameSide = characters.filter((c) => c.side === character.side && c.slug !== character.slug);
  const start = sameSide.findIndex((c) => c.number > character.number);
  const related = [...sameSide.slice(Math.max(start, 0)), ...sameSide].slice(0, 4);
  const bio = character.bio.length ? character.bio : ["We don't have notes on this one yet. If you know their story, open a pull request."];

  const facts: [string, string | undefined][] = [
    ["Role", profile.title],
    ["Village", profile.village],
    ["Clan", profile.clan],
    ["Allegiance", character.side === "hero" ? "Hero" : "Villain"],
    ["Squads", squads.length ? String(squads.length) : undefined],
    ["File", formatNumber(character.number)],
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard is blocked outside secure contexts */
    }
  };

  const random = () => {
    const pick = characters[Math.floor(Math.random() * characters.length)];
    navigate(`/characters/${pick.slug === character.slug ? next.slug : pick.slug}`);
  };

  return (
    <article style={{ "--side": sideColor(character.side) } as React.CSSProperties}>
      <div className="mx-auto grid max-w-360 gap-10 px-5 pb-20 pt-28 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:px-10 md:pt-36">
        <div className="md:sticky md:top-28 md:self-start">
          <motion.div
            className="panel-cut relative aspect-3/4 overflow-hidden bg-ink-2"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
          >
            <motion.div className="absolute inset-[-8%]" style={{ y: shift }} initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease, delay: 0.2 }}>
              <Portrait character={character} eager />
            </motion.div>
          </motion.div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="label flex items-center gap-2 text-(--side)">
              <span className="size-2 rotate-45 bg-(--side)" />
              {character.side}
            </span>
            <div className="flex gap-2">
              <ActionButton onClick={copy} label={copied ? "Link copied" : "Copy link"}>
                {copied ? <Check className="size-4 text-leaf" /> : <Link2 className="size-4" />}
              </ActionButton>
              <HeartButton slug={character.slug} name={character.name} className="size-10 border border-line text-paper-2 hover:border-(--side) hover:text-paper" />
              <Link to={`/compare?a=${character.slug}`} aria-label="Compare with another character" title="Compare" className="grid size-10 place-items-center border border-line text-paper-2 transition-colors hover:border-(--side) hover:text-paper">
                <Swords className="size-4" />
              </Link>
              <ActionButton onClick={() => downloadCard(character)} label="Save card as image">
                <Download className="size-4" />
              </ActionButton>
              <ActionButton onClick={random} label="Random character">
                <Shuffle className="size-4" />
              </ActionButton>
            </div>
          </div>
        </div>

        <div className="relative min-w-0">
          <Link to="/characters" className="label group mb-10 inline-flex items-center gap-2 text-mute hover:text-paper">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            All characters
          </Link>

          {profile.title && (
            <motion.p className="label mb-4 text-(--side)" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
              {profile.title}
            </motion.p>
          )}
          <motion.h1
            className="font-brush text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.95] text-paper"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.3 }}
          >
            {character.name}
          </motion.h1>
          <motion.span className="mt-6 block h-0.75 w-24 origin-left bg-(--side)" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: 0.55 }} />

          <div className="mt-10 max-w-[62ch] space-y-5 text-lg leading-[1.75] text-paper-2">
            {bio.map((p, n) => (
              <motion.p
                key={n}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 + n * 0.08 }}
                className={n === 0 ? "text-paper first-letter:float-left first-letter:mr-3 first-letter:font-brush first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-(--side)" : undefined}
              >
                {p}
              </motion.p>
            ))}
          </div>

          <Section title="Dossier">
            <dl className="grid grid-cols-2 border-l border-t border-line md:grid-cols-3">
              {facts
                .filter((f): f is [string, string] => Boolean(f[1]))
                .map(([label, value]) => (
                  <div key={label} className="border-b border-r border-line px-4 py-4">
                    <dt className="label text-[0.65rem] text-mute">{label}</dt>
                    <dd className="mt-1.5 font-display text-xl font-bold uppercase leading-tight text-paper">{value}</dd>
                  </div>
                ))}
            </dl>
          </Section>

          {squads.map(({ group, member }) => (
            <Section key={group.id} title={kindLabel[group.kind]} aside={member.role}>
              <div className="border border-line bg-ink-2 p-5 md:p-7">
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-3xl font-bold uppercase leading-none text-paper md:text-4xl">
                      <Link to={`/teams?g=${group.id}`} className="transition-colors hover:text-(--side)">
                        {group.name}
                      </Link>
                    </h3>
                    {group.village && <p className="label mt-2 text-[0.65rem] text-mute">{group.village}</p>}
                  </div>
                  {group.number && <span className="font-brush text-6xl leading-none text-(--side) md:text-7xl">{group.number}</span>}
                </div>
                <p className="mt-4 max-w-[56ch] leading-relaxed text-paper-2">{group.blurb}</p>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {group.members.map((m) => (
                    <li key={m.name}>
                      <MemberChip name={m.name} role={m.role} character={findByName(m.name)} current={m.name === character.name} />
                    </li>
                  ))}
                </ul>
              </div>
            </Section>
          ))}

          {profile.abilities && (
            <Section title="Signature techniques">
              <ul className="flex flex-wrap gap-2">
                {profile.abilities.map((a, n) => (
                  <motion.li
                    key={a}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: n * 0.06 }}
                  >
                    <Link to={`/jutsu?q=${encodeURIComponent(a)}`} title="See who else uses this" className="block border border-line px-3.5 py-2 font-display text-lg font-semibold uppercase tracking-wide text-paper transition-colors hover:border-(--side) hover:text-(--side)">
                      {a}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </Section>
          )}

          {profile.stats && (
            <Section title="Power profile" aside="Our rating, out of 5">
              <Radar stats={profile.stats} />
            </Section>
          )}

          {profile.relations && (
            <Section title="Connections">
              <ul className="grid gap-2 sm:grid-cols-2">
                {profile.relations.map(([label, name]) => (
                  <li key={label + name}>
                    <MemberChip name={name} role={label} character={findByName(name)} />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {similar.length > 0 && (
            <Section title="Fights like" aside="Closest ratings">
              <ul className="grid gap-2 sm:grid-cols-2">
                {similar.map((s) => (
                  <li key={s.character.slug}>
                    <MemberChip name={s.character.name} role={`${s.match}% similar`} character={s.character} />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {clan && (
            <p className="mt-10 text-sm text-mute">
              Part of the{" "}
              <Link to={`/teams?g=${clan.group.id}`} className="text-paper underline decoration-(--side) underline-offset-4">
                {clan.group.name}
              </Link>
              . See all {clan.group.members.length} members.
            </p>
          )}

          <nav className="mt-16 grid grid-cols-2 border-y border-line" aria-label="Browse characters">
            <Link to={`/characters/${prev.slug}`} className="group flex flex-col gap-1 border-r border-line py-6 pr-4">
              <span className="label flex items-center gap-2 text-mute">
                <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" /> Previous
              </span>
              <span className="font-display text-xl font-bold uppercase text-paper transition-colors group-hover:text-(--side) md:text-2xl">{prev.name}</span>
            </Link>
            <Link to={`/characters/${next.slug}`} className="group flex flex-col items-end gap-1 py-6 pl-4 text-right">
              <span className="label flex items-center gap-2 text-mute">
                Next <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="font-display text-xl font-bold uppercase text-paper transition-colors group-hover:text-(--side) md:text-2xl">{next.name}</span>
            </Link>
          </nav>
          <p className="label mt-3 hidden text-[0.6rem] text-mute md:block">Tip: use the arrow keys to move between files</p>
        </div>
      </div>

      <section className="mx-auto max-w-360 px-5 pb-28 md:px-10">
        <h2 className="label mb-6 text-mute">More {character.side === "hero" ? "heroes" : "villains"}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {related.map((c, n) => (
            <motion.div key={c.slug} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: n * 0.07, duration: 0.6 }}>
              <Link to={`/characters/${c.slug}`} className="group block">
                <div className="aspect-4/5 overflow-hidden bg-ink-2">
                  <Portrait character={c} className="transition-transform duration-700 group-hover:scale-105" />
                </div>
                <p className="mt-3 font-display text-lg font-bold uppercase text-paper transition-colors group-hover:text-(--side)">{c.name}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </article>
  );
}

function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <motion.section className="mt-14" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -60px 0px" }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}>
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h2 className="label flex items-center gap-3 text-paper">
          <span className="size-1.5 rotate-45 bg-(--side)" />
          {title}
        </h2>
        {aside && <span className="label text-[0.65rem] text-mute">{aside}</span>}
      </div>
      {children}
    </motion.section>
  );
}

function ActionButton({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-10 place-items-center border border-line text-paper-2 transition-colors hover:border-(--side) hover:text-paper">
      {children}
    </button>
  );
}
