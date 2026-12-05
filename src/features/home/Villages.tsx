import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import clsx from "clsx";
import { characters, getCharacter } from "../../data/characters";
import { profileOf } from "../../data/groups";
import { ScrollHeading } from "../../components/ScrollHeading";

const nations = [
  { village: "Konohagakure", short: "Leaf", kanji: "火", land: "Land of Fire", kage: "Hokage", color: "#e8590c", line: "Founded by two clans that stopped fighting. Home of the loudest ninja alive." },
  { village: "Sunagakure", short: "Sand", kanji: "風", land: "Land of Wind", kage: "Kazekage", color: "#b9a13a", line: "A desert village with puppets, poison and a very good defense budget." },
  { village: "Kirigakure", short: "Mist", kanji: "水", land: "Land of Water", kage: "Mizukage", color: "#4f8fd6", line: "Once nicknamed the Bloody Mist. Now trying to live that down." },
  { village: "Kumogakure", short: "Cloud", kanji: "雷", land: "Land of Lightning", kage: "Raikage", color: "#8f7be0", line: "Fast, strong, and fond of punching problems until they leave." },
  { village: "Iwagakure", short: "Stone", kanji: "土", land: "Land of Earth", kage: "Tsuchikage", color: "#a8744a", line: "Hard rock, harder pride. Specialists in blowing things up." },
].map((n) => {
  const leader: Record<string, string> = { Konohagakure: "kakashi-hatake", Sunagakure: "gaara", Kirigakure: "mei-terumi", Kumogakure: "third-raikage", Iwagakure: "onoki" };
  const art = getCharacter(leader[n.village])?.image;
  const people = characters.filter((c) => profileOf(c).village === n.village);
  return { ...n, art, count: people.length, faces: people.filter((c) => c.image).slice(0, 4) };
});

export function Villages() {
  const [active, setActive] = useState(0);

  return (
    <section className="mx-auto max-w-360 px-5 py-28 md:px-10 md:py-40">
      <div className="mb-12 max-w-2xl">
        <p className="label mb-4 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-(--accent)" />
          The five great nations
        </p>
        <ScrollHeading>Pick a village.</ScrollHeading>
        <p className="mt-5 text-lg text-paper-2">Each hidden village answers to one kage and one element. Hover to see who calls it home.</p>
      </div>

      <div className="flex flex-col md:h-[34rem] md:flex-row">
        {nations.map((n, i) => {
          const on = active === i;
          return (
            <motion.article
              key={n.village}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              tabIndex={0}
              style={{ "--tone": n.color } as React.CSSProperties}
              className={clsx(
                "relative flex min-h-28 flex-col justify-between overflow-hidden border border-line p-5 transition-[flex-grow,background-color,color] duration-700 ease-snap md:min-h-0 md:p-7",
                on ? "bg-(--tone) text-ink md:flex-[3.2]" : "bg-ink-2 text-paper md:flex-1",
              )}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -60px 0px" }}
              transition={{ duration: 0.7, delay: i * 0.08 }}
            >
              {n.art && (
                <img
                  src={n.art}
                  alt=""
                  loading="lazy"
                  className={clsx("pointer-events-none absolute inset-0 size-full object-cover object-top transition-[opacity,scale,filter] duration-1000 ease-snap", on ? "scale-100 opacity-35 mix-blend-luminosity" : "scale-110 opacity-[0.12] grayscale")}
                />
              )}
              <span aria-hidden className={clsx("pointer-events-none absolute -bottom-[0.2em] -right-[0.05em] select-none font-kanji text-[16rem] leading-none transition-opacity duration-500", on ? "opacity-15" : "opacity-5")}>
                {n.kanji}
              </span>

              <div className="relative flex items-start justify-between">
                <p className="label text-[0.65rem] opacity-70">{n.land}</p>
                <span className="font-kanji text-4xl leading-none">{n.kanji}</span>
              </div>

              <div className="relative mt-10 md:mt-0">
                <h3 className="font-display text-4xl font-bold uppercase leading-none md:text-5xl">{n.short}</h3>
                <p className="label mt-2 text-[0.65rem] opacity-70">
                  {n.village} · {n.kage}
                </p>
                <div className={clsx("grid transition-[grid-template-rows,opacity] duration-700 ease-snap", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 max-md:grid-rows-[1fr] max-md:opacity-100")}>
                  <div className="overflow-hidden">
                    <p className="mt-4 max-w-sm text-base leading-relaxed">{n.line}</p>
                    <div className="mt-5 flex items-center gap-4">
                      <ul className="flex -space-x-2.5">
                        {n.faces.map((c) => (
                          <li key={c.slug}>
                            <Link to={`/characters/${c.slug}`} aria-label={c.name} title={c.name} className="block size-11 overflow-hidden rounded-full bg-ink-3 outline-2 outline-(--tone) transition-transform hover:z-10 hover:-translate-y-1">
                              <img src={c.image!} alt="" loading="lazy" className="size-full object-cover object-top" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <span className="label text-[0.65rem]">{n.count} on file</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
