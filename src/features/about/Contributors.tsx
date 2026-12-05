import { useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, GitCommitHorizontal, GitFork, Search, Star, Users } from "lucide-react";
import clsx from "clsx";
import { CountUp } from "../../components/CountUp";
import { repoUrl } from "../../data/site";
import { useFisheye } from "../../hooks/useFisheye";
import { useWave } from "../../hooks/useWave";
import type { Contributor, ContributorsState, RepoStats } from "../../hooks/useContributors";
import { ScrollHeading } from "../../components/ScrollHeading";

const ease = [0.2, 0.7, 0.2, 1] as const;

type Rank = { key: string; title: string; kanji: string; rule: string; blurb: string; test: (c: Contributor, i: number) => boolean };

const ranks: Rank[] = [
  { key: "hokage", title: "Hokage", kanji: "火", rule: "Most commits", blurb: "The one who started it and kept the lights on.", test: (_, i) => i === 0 },
  { key: "jonin", title: "Jōnin", kanji: "上", rule: "10 or more commits", blurb: "Came back more than once and left the codebase better.", test: (c, i) => i > 0 && c.contributions >= 10 },
  { key: "chunin", title: "Chūnin", kanji: "中", rule: "5 to 9 commits", blurb: "Regulars. They know where everything lives.", test: (c) => c.contributions >= 5 && c.contributions < 10 },
  { key: "genin", title: "Genin", kanji: "下", rule: "2 to 4 commits", blurb: "Past the first pull request and still going.", test: (c) => c.contributions >= 2 && c.contributions < 5 },
  { key: "academy", title: "Academy", kanji: "学", rule: "1 commit", blurb: "Everyone starts here. Every one of them shipped something.", test: (c) => c.contributions < 2 },
];

export function Contributors({ state }: { state: ContributorsState }) {
  return (
    <section className="relative overflow-x-clip border-t border-line bg-ink-2">
      <span aria-hidden className="pointer-events-none absolute -right-8 top-10 select-none font-kanji text-[22rem] leading-none text-paper/3">
        木
      </span>

      <div className="relative mx-auto max-w-360 px-5 py-24 md:px-10 md:py-32">
        <p className="label mb-3 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-leaf" />
          Shadow clones
        </p>
        <ScrollHeading>The people behind it</ScrollHeading>
        <p className="mt-5 max-w-xl text-lg text-paper-2">Every character page, typo fix and design tweak here came from a pull request. Ranked the way ninja are: by what they have done.</p>

        {state.status === "loading" && <Skeleton />}

        {state.status === "error" && (
          <p className="mt-12 text-paper-2">
            GitHub didn't answer this time (it rate-limits anonymous requests).{" "}
            <a href={`${repoUrl}/graphs/contributors`} target="_blank" rel="noreferrer" className="text-leaf underline underline-offset-4">
              See everyone on GitHub
            </a>
            .
          </p>
        )}

        {state.status === "ready" && <Ready contributors={state.contributors} repo={state.repo} />}
      </div>
    </section>
  );
}

function Ready({ contributors, repo }: { contributors: Contributor[]; repo: RepoStats }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const total = contributors.reduce((sum, c) => sum + c.contributions, 0);
  const grouped = useMemo(() => {
    const taken = new Set<string>();
    return ranks.map((rank) => {
      const members = contributors.filter((c, i) => {
        if (taken.has(c.login) || !rank.test(c, i)) return false;
        taken.add(c.login);
        return true;
      });
      return { rank, members };
    });
  }, [contributors]);

  const matches = q ? contributors.filter((c) => c.login.toLowerCase().includes(q)).length : contributors.length;

  return (
    <>
      <dl className="mt-14 grid grid-cols-2 border-l border-t border-line md:grid-cols-4">
        <Stat icon={Users} label="Contributors" value={contributors.length} />
        <Stat icon={GitCommitHorizontal} label="Contributions" value={total} />
        {repo && <Stat icon={Star} label="Stars" value={repo.stars} />}
        {repo && <Stat icon={GitFork} label="Forks" value={repo.forks} />}
      </dl>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex h-3 min-w-60 flex-1 overflow-hidden" aria-hidden>
          {grouped.map(({ rank, members }, i) => (
            <motion.span
              key={rank.key}
              title={`${rank.title}: ${members.length}`}
              className={clsx("h-full border-r-2 border-ink-2 last:border-r-0", ["bg-leaf", "bg-leaf/80", "bg-paper", "bg-paper-2/60", "bg-line"][i])}
              style={{ flexGrow: Math.max(members.length, 1), flexBasis: 0 }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease, delay: i * 0.08 }}
            />
          ))}
        </div>
        <label className="flex h-11 items-center gap-2.5 border border-line px-3 focus-within:border-leaf">
          <Search className="size-4 text-mute" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a username" aria-label="Find a contributor" className="w-48 bg-transparent text-sm text-paper placeholder:text-mute focus-visible:outline-none" />
          {q && <span className="label text-[0.6rem] text-mute">{matches} found</span>}
        </label>
      </div>

      <div className="mt-6 space-y-20 md:space-y-28">
        {grouped.map(({ rank, members }) =>
          members.length ? <RankBand key={rank.key} rank={rank} members={members} query={q} /> : null,
        )}
      </div>
    </>
  );
}

function RankBand({ rank, members, query }: { rank: Rank; members: Contributor[]; query: string }) {
  const dim = (c: Contributor) => (query && !c.login.toLowerCase().includes(query) ? "opacity-15" : "");
  const head = (
    <header className="sticky top-(--nav-offset) z-20 -mx-5 mb-8 flex items-center gap-4 border-b border-line bg-ink-2/95 px-5 py-4 backdrop-blur-sm transition-[top] duration-300 md:-mx-10 md:gap-8 md:px-10 md:py-5">
      <span className="font-kanji text-5xl leading-none text-leaf md:text-6xl">{rank.kanji}</span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-3xl font-bold uppercase leading-none text-paper md:text-5xl">{rank.title}</h3>
        <p className="label mt-1.5 text-[0.6rem] text-mute md:text-[0.65rem]">
          {rank.rule}
          <span className="hidden text-paper-2 md:inline"> · {rank.blurb}</span>
        </p>
      </div>
      <p className="font-display text-4xl font-bold leading-none tabular-nums text-paper/25 md:text-6xl">
        <CountUp value={members.length} />
      </p>
    </header>
  );

  const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "0px 0px -40px 0px" } as const };

  if (rank.key === "hokage") {
    return (
      <div>
        {head}
        <Hokage c={members[0]} dimmed={dim(members[0])} />
      </div>
    );
  }

  if (rank.key === "jonin" || rank.key === "chunin") {
    const big = rank.key === "jonin";
    return (
      <div>
        {head}
        <ul className={clsx("grid gap-3", big ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}>
          {members.map((c, n) => (
            <motion.li key={c.login} {...reveal} transition={{ duration: 0.5, ease, delay: (n % 4) * 0.05 }} className={clsx("transition-opacity", dim(c))}>
              <a href={c.html_url} target="_blank" rel="noreferrer" className="group relative flex items-center gap-4 overflow-hidden border border-line bg-ink p-3 transition-colors hover:border-leaf/70">
                <img src={`${c.avatar_url}&s=${big ? 192 : 128}`} alt="" loading="lazy" className={clsx("shrink-0 object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0", big ? "size-20" : "size-14")} />
                <span className="min-w-0 flex-1">
                  <span className={clsx("block truncate font-display font-bold uppercase leading-tight text-paper", big ? "text-2xl" : "text-lg")}>{c.login}</span>
                  <span className="label text-[0.6rem] text-mute">{c.contributions} commits</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-mute opacity-0 transition-[opacity,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-leaf group-hover:opacity-100" />
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      {head}
      <AvatarGrid members={members} compact={rank.key === "academy"} dim={dim} />
    </div>
  );
}

function AvatarGrid({ members, compact, dim }: { members: Contributor[]; compact: boolean; dim: (c: Contributor) => string }) {
  const ref = useRef<HTMLUListElement>(null);
  useWave(ref);
  useFisheye(ref, "li > a", compact ? 90 : 130, compact ? 1.5 : 0.7);

  return (
    <ul
      ref={ref}
      className={clsx("wave relative grid", compact ? "grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5 md:grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2 md:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]")}
    >
      {members.map((c) => (
        <li key={c.login} className="group relative">
          <a
            href={c.html_url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${c.login}, ${c.contributions} ${c.contributions === 1 ? "commit" : "commits"}`}
            className={clsx("relative block bg-ink-2 transition-[transform,opacity] duration-150 ease-out", dim(c))}
          >
            <span className="block aspect-square overflow-hidden bg-ink-3">
              <img src={`${c.avatar_url}&s=${compact ? 96 : 160}`} alt="" loading="lazy" className="size-full object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0" />
            </span>
            {!compact && <span className="mt-1.5 block truncate text-center text-[0.7rem] text-paper-2 transition-colors group-hover:text-paper">{c.login}</span>}
          </a>
          <span className={clsx("label pointer-events-none absolute left-1/2 z-40 -translate-x-1/2 translate-y-1 whitespace-nowrap bg-paper px-2.5 py-1.5 text-[0.65rem] text-ink opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100", compact ? "-top-20" : "-top-16")}>
            {c.login} · {c.contributions}
            <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-paper" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Hokage({ c, dimmed }: { c: Contributor; dimmed: string }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const shiftX = useSpring(useTransform(px, [0, 1], [10, -10]), spring);
  const shiftY = useSpring(useTransform(py, [0, 1], [8, -8]), spring);

  return (
    <div style={{ perspective: 1200 }}>
      <motion.a
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease }}
        href={c.html_url}
        target="_blank"
        rel="noreferrer"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const box = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - box.left) / box.width);
          py.set((e.clientY - box.top) / box.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX, rotateY }}
        className={clsx("group panel-cut relative grid gap-6 bg-ink-3 p-5 md:grid-cols-[18rem_1fr] md:items-center md:gap-12 md:p-8", dimmed)}
      >
        <div className="relative aspect-square overflow-hidden bg-ink-2">
          <div className="halftone absolute inset-0 z-10 text-ink/25 transition-opacity duration-500 group-hover:opacity-0" />
          <motion.img src={`${c.avatar_url}&s=480`} alt="" className="absolute inset-[-8%] size-[116%] max-w-none object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0" style={{ x: shiftX, y: shiftY }} />
        </div>
        <div className="min-w-0">
          <p className="label text-[0.65rem] text-leaf">Top contributor</p>
          <p className="mt-2 break-words font-display text-5xl font-bold uppercase leading-none text-paper md:text-7xl">{c.login}</p>
          <p className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-7xl font-bold leading-none tabular-nums text-leaf md:text-9xl">
              <CountUp value={c.contributions} />
            </span>
            <span className="label text-mute">commits</span>
          </p>
          <span className="label mt-6 inline-flex items-center gap-2 text-paper-2 transition-colors group-hover:text-leaf">
            View on GitHub <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </motion.a>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="border-b border-r border-line p-5 md:p-7">
      <dt className="label flex items-center gap-2 text-[0.65rem] text-mute">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-2 font-display text-5xl font-bold leading-none tabular-nums text-paper md:text-6xl">
        <CountUp value={value} />
      </dd>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mt-14 space-y-6" aria-busy>
      <div className="h-28 animate-pulse bg-ink-3" />
      <div className="h-64 animate-pulse bg-ink-3" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse bg-ink-3" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
    </div>
  );
}
