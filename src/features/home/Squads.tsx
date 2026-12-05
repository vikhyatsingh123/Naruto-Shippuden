import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { findByName, groups } from "../../data/groups";
import { Avatar } from "../characters/MemberChip";
import { ScrollHeading } from "../../components/ScrollHeading";

const ids = ["team-7", "team-8", "team-10", "team-guy", "team-minato", "sannin", "akatsuki", "taka"];
const picks = ids.map((id) => groups.find((g) => g.id === id)).filter((g): g is NonNullable<typeof g> => Boolean(g));

export function Squads() {
  return (
    <section className="py-28 md:py-40">
      <div className="mx-auto mb-10 flex max-w-360 flex-wrap items-end justify-between gap-6 px-5 md:px-10">
        <div>
          <p className="label mb-4 flex items-center gap-3 text-mute">
            <span className="h-px w-10 bg-(--accent)" />
            Squads
          </p>
          <ScrollHeading>Nobody wins alone.</ScrollHeading>
        </div>
        <Link to="/teams" className="label group inline-flex items-center gap-2 text-paper-2 hover:text-(--accent)">
          All squads and clans
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:gap-6 md:px-10 [scrollbar-width:none]">
        {picks.map((g, i) => {
          const faces = g.members.map((m) => ({ ...m, character: findByName(m.name) })).filter((m) => m.character?.image).slice(0, 5);
          const red = g.kind === "organization";
          const art = faces[0]?.character?.image;
          return (
            <motion.li
              key={g.id}
              className="w-[78vw] shrink-0 snap-start sm:w-88"
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px 0px -40px" }}
              transition={{ duration: 0.7, delay: i * 0.06 }}
            >
              <Link
                to={`/teams?g=${g.id}`}
                className={`group relative flex h-96 flex-col justify-between overflow-hidden border border-line bg-ink-2 p-6 transition-colors duration-500 ${red ? "hover:bg-blood" : "hover:bg-leaf"} hover:text-ink`}
              >
                {art && (
                  <img src={art} alt="" loading="lazy" className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 object-cover object-top opacity-25 grayscale transition-[opacity,scale,filter] duration-700 [mask-image:linear-gradient(to_left,black,transparent)] group-hover:scale-105 group-hover:opacity-40 group-hover:mix-blend-luminosity group-hover:grayscale-0" />
                )}
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 select-none font-brush text-[11rem] leading-none text-paper/6 transition-colors group-hover:text-ink/15">
                  {g.number ?? g.name[0]}
                </span>
                <p className="label relative text-[0.65rem] opacity-70">{g.village ?? "Everywhere"}</p>
                <div className="relative">
                  <h3 className="font-display text-4xl font-bold uppercase leading-none">{g.name}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed opacity-80">{g.blurb}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="flex -space-x-3">
                      {faces.map((m) => (
                        <Avatar key={m.name} character={m.character} name={m.name} className="size-10 ring-0 ring-offset-0 outline-2 outline-ink-2 transition-[outline-color] group-hover:outline-transparent" />
                      ))}
                    </span>
                    <span className="label text-[0.65rem]">{g.members.length} members</span>
                  </div>
                </div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
