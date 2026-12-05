import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { nav, repoUrl, socials } from "../data/site";
import { SocialIcon } from "./SocialIcon";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pb-10 pt-20 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-brush text-4xl leading-tight text-paper md:text-5xl">
            Never go back
            <br />
            on your word.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-mute">
            A fan project, started for Hacktoberfest 2020 and kept alive by everyone who sent a pull request since.
          </p>
        </div>

        <div>
          <p className="label mb-5 text-mute">Pages</p>
          <ul className="space-y-2.5">
            {nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-paper-2 transition-colors hover:text-(--accent)">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="label mb-5 text-mute">Elsewhere</p>
          <ul className="space-y-2.5">
            <li>
              <a href={repoUrl} target="_blank" rel="noreferrer" className="text-paper-2 transition-colors hover:text-(--accent)">
                Source on GitHub
              </a>
            </li>
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-paper-2 transition-colors hover:text-(--accent)">
                  <SocialIcon name={s.name} className="size-3.5" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden className="flex select-none justify-between overflow-hidden px-4 pt-[0.06em] font-display text-[27vw] font-bold uppercase leading-[0.8] md:px-8">
        {[..."Naruto"].map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block cursor-default text-transparent transition-colors duration-300 [-webkit-text-stroke:2px_rgb(237_228_211/0.3)] hover:text-leaf hover:[-webkit-text-stroke-color:var(--color-leaf)]"
            initial={{ y: "105%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: i * 0.07 }}
          >
            {ch}
          </motion.span>
        ))}
      </div>

      <div className="mx-auto flex max-w-360 flex-col gap-2 border-t border-line px-5 py-6 text-xs text-mute md:flex-row md:justify-between md:px-10">
        <p>
          Designed and built by{" "}
          <a href="https://github.com/vikhyatsingh123" target="_blank" rel="noreferrer" className="text-paper-2 underline-offset-4 hover:underline">
            Vikhyat Singh
          </a>{" "}
          and contributors.
        </p>
        <p className="flex flex-wrap items-center gap-x-4">
          <button type="button" onClick={() => window.dispatchEvent(new Event("open-shortcuts"))} className="transition-colors hover:text-paper">
            Keyboard shortcuts <kbd className="ml-1 border border-line px-1.5">?</kbd>
          </button>
          <span>Naruto © Masashi Kishimoto / Shueisha. Unofficial fan site.</span>
        </p>
      </div>
    </footer>
  );
}
