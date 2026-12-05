import { motion } from "motion/react";
import { ArrowUpRight, GitPullRequest } from "lucide-react";
import { Link } from "react-router-dom";
import { Magnetic } from "../../components/Magnetic";
import { ParallaxImage } from "../../components/ParallaxImage";
import { repoUrl } from "../../data/site";

export function Join() {
  return (
    <section className="relative overflow-hidden bg-leaf text-ink">
      <ParallaxImage src="/images/hero/sasuke-bg.webp" className="inset-y-0 right-0 w-full opacity-35 mix-blend-multiply grayscale [mask-image:radial-gradient(ellipse_at_72%_50%,black_20%,transparent_70%)] md:w-3/5" range={50} />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-6 select-none font-kanji text-[26rem] leading-none text-ink/10">忍</span>
      <div className="halftone pointer-events-none absolute inset-0 text-ink/10" />
      <div className="relative mx-auto max-w-360 px-5 py-24 md:px-10 md:py-36">
        <motion.h2 className="max-w-4xl font-brush text-[clamp(3rem,8vw,7.5rem)] leading-[0.95]" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
          Know someone we missed?
        </motion.h2>
        <p className="mt-6 max-w-xl text-xl leading-snug">Every file here started as somebody's pull request. Add a character, fix a bio, or tell us we got a rating wrong.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Magnetic>
          <a href={repoUrl} target="_blank" rel="noreferrer" className="label sweep group inline-flex h-14 items-center gap-3 bg-ink px-8 text-[0.8rem] text-paper [--sweep-bg:var(--color-paper)] hover:text-ink">
            <GitPullRequest className="size-5" />
            Open a pull request
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          </Magnetic>
          <Magnetic>
            <Link to="/contact" className="label sweep inline-flex h-14 items-center border-2 border-ink px-8 text-[0.8rem] hover:text-paper">
              Or send a message
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
