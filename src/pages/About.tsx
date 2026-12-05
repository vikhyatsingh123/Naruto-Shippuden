import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, GitFork, GitPullRequest, Plus, Star, Users } from "lucide-react";
import clsx from "clsx";
import { repoUrl, socials } from "../data/site";
import { SocialIcon } from "../components/SocialIcon";
import { ScrollHeading } from "../components/ScrollHeading";
import { CountUp } from "../components/CountUp";
import { Contributors } from "../features/about/Contributors";
import { useContributors } from "../hooks/useContributors";
import { faq } from "../data/faq";
import { useTitle } from "../hooks/useTitle";

const ease = [0.7, 0, 0.2, 1] as const;

const story = [
  { year: "2020", title: "A repo for first pull requests", text: "Started by Vikhyat Singh as a Hacktoberfest project: a plain HTML and CSS Naruto page with one job, giving beginners a safe place to contribute." },
  { year: "Then", title: "Strangers kept adding characters", text: "People from all over opened their first pull request here. Most of the profiles on this site exist because one of them wrote it." },
  { year: "Now", title: "Rebuilt from scratch", text: "Same repo, new site: React, a router, proper animations, squads, ratings and a page per character. The old content came along." },
  { year: "Next", title: "A game", text: "There is a route waiting for it. It will be built separately, and it will probably involve a lot of Shadow Clone Jutsu." },
];

const steps = [
  { title: "Fork the repo", text: "Fork it on GitHub and clone your copy. Run npm install, then npm run dev." },
  { title: "Add your character", text: "Add an entry to src/data/characters.json and drop a portrait in public/images/characters." },
  { title: "Add the extras", text: "Optional: techniques and relations in profiles.ts, squads in teams.ts. Anything you skip is hidden, not broken." },
  { title: "Open a pull request", text: "Push your branch and open the PR. Small ones are welcome, a typo fix counts." },
];

const snippet = `{
  "slug": "rock-lee",
  "name": "Rock Lee",
  "side": "hero",
  "image": "/images/characters/rock-lee.webp",
  "bio": ["Taught by Might Guy, he cannot use ninjutsu…"]
}`;

const stack = [
  ["React 19", "UI"],
  ["TypeScript", "Types"],
  ["Vite", "Build"],
  ["Tailwind CSS 4", "Styles"],
  ["Motion", "Animation"],
  ["Lenis", "Smooth scroll"],
  ["React Router", "Routing"],
  ["Vercel", "Hosting"],
];

export function About() {
  useTitle("About");
  const state = useContributors();
  const ready = state.status === "ready" ? state : null;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-360 items-center gap-14 px-5 pb-24 pt-32 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 md:px-10 md:pt-44">
          <div>
            <p className="label mb-4 flex items-center gap-3 text-mute">
              <span className="h-px w-10 bg-leaf" />
              About
            </p>
            <motion.h1 className="font-brush text-[clamp(3rem,8vw,7rem)] leading-[0.92] text-paper" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.15 }}>
              A first pull request,
              <br />
              <span className="text-leaf">believe it.</span>
            </motion.h1>

            <motion.div className="mt-10 max-w-[58ch] space-y-5 text-lg leading-relaxed text-paper-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }}>
              <p>
                This site was started by <span className="text-paper">Vikhyat Singh</span>, then an Electronics and Communication Engineering student at NIT Patna, as a starter repository for Hacktoberfest 2020.
              </p>
              <p>The idea was simple: give first-time contributors a friendly place to open their first pull request. Add a character, fix a typo, write a better bio. Most of the profiles on this site exist because someone did exactly that.</p>
            </motion.div>

            <motion.div className="mt-10 flex flex-wrap items-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <a href={repoUrl} target="_blank" rel="noreferrer" className="label sweep group inline-flex h-12 items-center gap-3 bg-leaf px-6 text-[0.8rem] text-ink hover:text-paper">
                <GitPullRequest className="size-4" />
                Contribute on GitHub
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a href="#contributors" className="label sweep inline-flex h-12 items-center border border-line px-6 text-[0.8rem] text-paper-2 [--sweep-bg:var(--color-paper)] hover:text-ink">
                Meet the contributors
              </a>
            </motion.div>
          </div>

          <motion.div className="relative mx-auto aspect-square w-full max-w-md" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
            <div className="absolute inset-[6%] rounded-full bg-leaf">
              <div className="halftone absolute inset-0 rounded-full text-ink/15" />
            </div>
            <span aria-hidden className="absolute inset-0 grid place-items-center font-kanji text-[18rem] leading-none text-ink/15">忍</span>
            <img src="/images/hero/naruto-figure.webp" alt="" className="absolute bottom-0 left-1/2 h-[112%] max-w-none -translate-x-1/2 object-contain object-bottom" />
            {[
              { icon: Users, label: "contributors", value: ready?.contributors.length, pos: "left-0 top-[14%]" },
              { icon: Star, label: "stars", value: ready?.repo?.stars, pos: "right-0 top-[40%]" },
              { icon: GitFork, label: "forks", value: ready?.repo?.forks, pos: "bottom-[8%] left-[4%]" },
            ].map((c, i) =>
              c.value ? (
                <motion.div key={c.label} className={clsx("absolute flex items-center gap-3 border border-line bg-ink px-4 py-3", c.pos)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.15 }}>
                  <c.icon className="size-4 text-leaf" />
                  <span className="font-display text-3xl font-bold leading-none tabular-nums">
                    <CountUp value={c.value} delay={1} />
                  </span>
                  <span className="label text-[0.6rem] text-mute">{c.label}</span>
                </motion.div>
              ) : null,
            )}
          </motion.div>
        </div>
      </section>

      <Block label="How it grew" title="From one repo to this.">
        <ol className="grid border-l border-t border-line md:grid-cols-4">
          {story.map((s, i) => (
            <motion.li key={s.year} className="relative border-b border-r border-line p-6 md:p-8" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}>
              <p className="font-brush text-6xl leading-none text-leaf">{s.year}</p>
              <h3 className="mt-5 font-display text-2xl font-bold uppercase leading-tight text-paper">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-paper-2">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </Block>

      <Block label="Join in" title="Add your name to the list." tone="bg-ink-2">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <ol className="space-y-0 border-t border-line">
            {steps.map((s, i) => (
              <motion.li key={s.title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-line py-6 md:grid-cols-[5rem_1fr]" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}>
                <span className="font-brush text-5xl leading-none text-leaf md:text-6xl">{i + 1}</span>
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase text-paper">{s.title}</h3>
                  <p className="mt-1.5 max-w-[48ch] leading-relaxed text-paper-2">{s.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
          <Code code={snippet} />
        </div>
      </Block>

      <Block label="Under the hood" title="What it's built with.">
        <ul className="grid grid-cols-2 border-l border-t border-line md:grid-cols-4">
          {stack.map(([name, role], i) => (
            <motion.li key={name} className="group border-b border-r border-line p-5 transition-colors hover:bg-ink-2 md:p-7" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <p className="label text-[0.6rem] text-mute">{role}</p>
              <p className="mt-2 font-display text-2xl font-bold uppercase text-paper transition-colors group-hover:text-leaf md:text-3xl">{name}</p>
            </motion.li>
          ))}
        </ul>
      </Block>

      <div id="contributors" className="scroll-mt-20">
        <Contributors state={state} />
      </div>

      <Block label="Questions" title="Good to know.">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="max-w-sm text-lg text-paper-2">Can't find your answer? Ask on GitHub or find us on the networks below.</p>
            <ul className="mt-8 border-t border-line">
              {socials.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border-b border-line py-4">
                    <span className="grid size-10 place-items-center border border-line transition-colors group-hover:border-leaf group-hover:bg-leaf group-hover:text-ink">
                      <SocialIcon name={s.name} className="size-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-xl font-bold uppercase text-paper">{s.label}</span>
                      <span className="text-sm text-mute">{s.handle}</span>
                    </span>
                    <ArrowUpRight className="size-5 text-mute transition-[color,transform] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-leaf" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Faq />
        </div>
      </Block>
    </>
  );
}

function Block({ label, title, tone, children }: { label: string; title: string; tone?: string; children: ReactNode }) {
  return (
    <section className={clsx("border-t border-line", tone)}>
      <div className="mx-auto max-w-360 px-5 py-24 md:px-10 md:py-32">
        <p className="label mb-3 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-leaf" />
          {label}
        </p>
        <ScrollHeading className="mb-12">{title}</ScrollHeading>
        {children}
      </div>
    </section>
  );
}

function Code({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard can be blocked */
    }
  };
  return (
    <div className="self-start border border-line bg-ink">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="label text-[0.65rem] text-mute">characters.json</span>
        <button type="button" onClick={copy} className="label flex items-center gap-2 text-[0.65rem] text-paper-2 transition-colors hover:text-leaf">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[0.85rem] leading-relaxed text-paper-2">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="border-t border-line">
      {faq.map(([q, a], i) => (
        <li key={q} className="border-b border-line">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="group flex w-full items-center justify-between gap-6 py-6 text-left">
            <span className={clsx("font-display text-2xl font-bold uppercase leading-tight transition-colors md:text-3xl", open === i ? "text-leaf" : "text-paper group-hover:text-paper-2")}>{q}</span>
            <Plus className={clsx("size-5 shrink-0 transition-transform duration-300", open === i && "rotate-45")} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                <p className="max-w-[56ch] pb-7 text-lg leading-relaxed text-paper-2">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}
