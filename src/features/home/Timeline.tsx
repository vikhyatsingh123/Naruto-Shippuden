import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useSpring } from "motion/react";
import { findByName } from "../../data/groups";
import { ParallaxImage } from "../../components/ParallaxImage";
import { ScrollHeading } from "../../components/ScrollHeading";

const events = [
  { era: "Long ago", title: "The Age of the Sage", text: "Kaguya eats the fruit of the God Tree and becomes the first to wield chakra. Her son Hagoromo seals her away and splits the Ten-Tails into nine beasts.", people: ["Kaguya Otsutsuki", "Hagoromo Otsutsuki"] },
  { era: "Founding", title: "A village between two rivals", text: "Hashirama Senju and Madara Uchiha end their clans' war and found Konoha. The friendship does not last. It ends at the Valley of the End.", people: ["Hashirama Senju", "Madara Uchiha"] },
  { era: "Twelve years before", title: "The Nine-Tails attacks", text: "A masked man releases Kurama on the village. Minato and Kushina seal the beast into their newborn son and give their lives doing it.", people: ["Minato Namikaze", "Kushina Uzumaki", "Naruto Uzumaki"] },
  { era: "Part I", title: "Team 7", text: "A loud orphan, a prodigy and a girl who reads too many books get a lazy teacher. Then come the Chūnin Exams, an invasion and a defector.", people: ["Naruto Uzumaki", "Sasuke Uchiha", "Kakashi Hatake"] },
  { era: "Shippuden", title: "The hunt for the nine", text: "Akatsuki starts collecting jinchūriki. Itachi's secret comes out, a teacher falls, and Pain flattens the village.", people: ["Itachi Uchiha", "Jiraiya", "Pain"] },
  { era: "The war", title: "The Fourth Great Ninja War", text: "Five nations stand under one banner against Obito and a resurrected Madara. The real enemy turns out to be older than both.", people: ["Obito Uchiha", "Madara Uchiha", "Kaguya Otsutsuki"] },
  { era: "Next generation", title: "Peace, and new problems", text: "Naruto becomes Hokage. His son and Sasuke's daughter are the next ones to carry the weight of the name.", people: ["Boruto Uzumaki", "Sarada Uchiha", "Kawaki Uzumaki"] },
];

export function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="relative mx-auto max-w-360 px-5 py-28 md:px-10 md:py-40">
      <ParallaxImage src="/images/hero/rivals.webp" className="right-0 top-10 h-[28rem] w-full opacity-[0.2] grayscale [mask-image:radial-gradient(ellipse_at_72%_45%,black_20%,transparent_70%)] md:w-3/5" range={60} />
      <div className="mb-16 max-w-2xl">
        <p className="label mb-4 flex items-center gap-3 text-mute">
          <span className="h-px w-10 bg-(--accent)" />
          The story so far
        </p>
        <ScrollHeading>One thousand years in seven steps.</ScrollHeading>
      </div>

      <ol ref={ref} className="relative">
        <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-line md:left-1/3" />
        <motion.span aria-hidden className="absolute left-0 top-0 h-full w-px origin-top bg-leaf md:left-1/3" style={{ scaleY: line }} />

        {events.map((e) => (
          <motion.li
            key={e.title}
            className="relative pb-16 pl-8 last:pb-0 md:grid md:grid-cols-[1fr_2fr] md:pl-0"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -80px 0px" }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <span aria-hidden className="absolute -left-[5px] top-2 size-2.5 rotate-45 bg-leaf md:left-[calc(33.333%-5px)]" />
            <p className="label mb-2 text-leaf md:mb-0 md:pr-12 md:pt-1 md:text-right">{e.era}</p>
            <div className="md:pl-12">
              <h3 className="font-display text-3xl font-bold uppercase leading-tight text-paper md:text-5xl">{e.title}</h3>
              <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-paper-2">{e.text}</p>
              <p className="mt-5 flex flex-wrap gap-2">
                {e.people.map((n) => {
                  const c = findByName(n);
                  return c ? (
                    <Link key={n} to={`/characters/${c.slug}`} className="label border border-line px-3 py-1.5 text-[0.65rem] text-paper-2 transition-colors hover:border-leaf hover:text-leaf">
                      {n}
                    </Link>
                  ) : null;
                })}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
