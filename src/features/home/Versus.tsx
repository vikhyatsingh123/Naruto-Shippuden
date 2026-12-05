import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { getCharacter } from "../../data/characters";
import { Magnetic } from "../../components/Magnetic";
import { Portrait } from "../characters/Portrait";

const left = getCharacter("naruto-uzumaki");
const right = getCharacter("sasuke-uchiha");

export function Versus() {
  if (!left || !right) return null;

  return (
    <section className="relative overflow-hidden border-y border-line bg-ink-2">
      <div className="mx-auto grid max-w-360 items-center gap-12 px-5 py-24 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-10 md:py-36">
        <div>
          <p className="label mb-4 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-(--accent)" />
            Versus
          </p>
          <h2 className="font-brush text-5xl text-paper md:text-7xl">
            Who <span className="text-leaf">wins?</span>
          </h2>
          <p className="mt-5 max-w-md text-lg text-paper-2">Put any two characters side by side. Eight stats, one verdict, and an argument you will not settle.</p>
          <Magnetic className="mt-10 inline-flex">
            <Link to="/compare" className="label sweep group inline-flex h-14 items-center gap-3 bg-leaf px-8 text-[0.8rem] text-ink hover:text-paper">
              Start a match
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Magnetic>
        </div>

        <div className="relative grid grid-cols-2 gap-3 md:gap-5">
          {[left, right].map((c, i) => (
            <motion.div
              key={c.slug}
              className="panel-cut relative aspect-3/4 overflow-hidden bg-ink-3"
              initial={{ opacity: 0, x: i ? 80 : -80 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -80px 0px" }}
              transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <Portrait character={c} />
              <div className="absolute inset-x-0 bottom-0 border-t-2 bg-ink p-3" style={{ borderColor: i ? "#4f8fd6" : "var(--color-leaf)" }}>
                <p className="truncate font-display text-xl font-bold uppercase text-paper md:text-2xl">{c.name}</p>
              </div>
            </motion.div>
          ))}
          <motion.span
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-brush text-7xl text-paper drop-shadow-[0_4px_0_var(--color-ink)] md:text-8xl"
            initial={{ scale: 0, rotate: -30, opacity: 0 }}
            whileInView={{ scale: 1, rotate: -6, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.5 }}
          >
            VS
          </motion.span>
        </div>
      </div>
    </section>
  );
}
