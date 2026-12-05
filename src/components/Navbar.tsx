import { Suspense, lazy, useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import clsx from "clsx";
import { LeafMark } from "./LeafMark";
import { SoundToggle } from "./SoundToggle";
import { useCommandPalette } from "../hooks/useCommandPalette";
import { nav, type NavItem } from "../data/site";
import { lockScroll } from "../hooks/useLenis";

const CommandPalette = lazy(() => import("./CommandPalette").then((m) => ({ default: m.CommandPalette })));

export function Navbar() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const palette = useCommandPalette();
  const items = nav.reduce<(NavItem | "explore")[]>((acc, n) => {
    if (!n.group) acc.push(n);
    else if (!acc.includes("explore")) acc.push("explore");
    return acc;
  }, []);
  const exploreActive = nav.some((n) => n.group && pathname.startsWith(n.to));
  const progress = useSpring(useTransform(scrollY, (y) => y / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)), { stiffness: 200, damping: 30, mass: 0.4 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 400 && y > prev && !open);
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--nav-offset", hidden ? "0px" : "var(--nav-h)");
  }, [hidden]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  return (
    <>
      <motion.header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300",
          solid && !open ? "border-b border-line bg-ink/90 backdrop-blur-sm" : "border-b border-transparent",
        )}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.7, 0, 0.2, 1] }}
      >
        <div className="mx-auto flex h-16 max-w-360 items-center justify-between px-5 md:h-20 md:px-10">
          <Link to="/" className="relative z-10 flex items-center gap-3" aria-label="Naruto Shippuden home">
            <LeafMark className="size-8 text-(--accent) transition-colors duration-700" />
            <span className="hidden font-display text-lg font-bold uppercase tracking-[0.18em] sm:inline md:hidden xl:inline">Shippuden</span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex lg:gap-8 xl:gap-9" aria-label="Main">
            {items.map((item) =>
              item === "explore" ? (
                <Explore key="explore" active={exploreActive} />
              ) : (
                <NavLink key={item.to} to={item.to} end={item.to === "/"} className="relative py-2">
                  {({ isActive }) => (
                    <>
                      <span className={clsx("label text-[0.8rem] transition-colors", isActive ? "text-paper" : "text-paper-2 hover:text-paper")}>{item.label}</span>
                      {isActive && <motion.span layoutId="nav-active" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-(--accent)" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    </>
                  )}
                </NavLink>
              ),
            )}
          </nav>

          <div className="relative z-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => palette.setOpen(true)}
              className="label hidden h-10 items-center gap-2.5 border border-line px-3 text-[0.65rem] text-paper-2 transition-colors hover:border-paper/40 hover:text-paper xl:flex"
              aria-label="Search the site"
            >
              <Search className="size-3.5" />
              Search
              <kbd className="text-mute">⌘K</kbd>
            </button>
            <button type="button" onClick={() => palette.setOpen(true)} className="grid size-10 place-items-center xl:hidden" aria-label="Search the site">
              <Search className="size-5" />
            </button>
            <SoundToggle />
            <button
              type="button"
              className="flex size-10 flex-col items-center justify-center gap-[6px] md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <motion.span className="h-0.5 w-6 bg-paper" animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
              <motion.span className="h-0.5 w-6 bg-paper" animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
            </button>
          </div>
        </div>
      </motion.header>

      <motion.span aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5 origin-left bg-(--accent)" style={{ scaleX: progress }} />

      {palette.open && (
        <Suspense fallback={null}>
          <CommandPalette open={palette.open} onClose={() => palette.setOpen(false)} />
        </Suspense>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-end bg-ink-2 px-6 pb-12 pt-24 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
          >
            <span aria-hidden className="pointer-events-none absolute right-4 top-20 font-kanji text-[11rem] leading-none text-paper/5">
              忍
            </span>
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1, transition: { delay: 0.15 + i * 0.05 } }}
                  className="border-b border-line"
                >
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      clsx("flex items-baseline justify-between py-3 font-display text-4xl font-bold uppercase", isActive ? "text-(--accent)" : "text-paper")
                    }
                  >
                    {item.label}
                    <span className="label text-mute">0{i + 1}</span>
                  </NavLink>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Explore({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const links = nav.filter((n) => n.group);

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)} className="relative flex items-center gap-1.5 py-2">
        <span className={clsx("label text-[0.8rem] transition-colors", active || open ? "text-paper" : "text-paper-2 hover:text-paper")}>Explore</span>
        <ChevronDown className={clsx("size-3.5 text-mute transition-transform duration-300", open && "rotate-180")} />
        {active && <motion.span layoutId="nav-active" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-(--accent)" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
            <ul className="w-72 border border-line bg-ink-2 shadow-2xl shadow-black/60">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} role="menuitem" className={({ isActive }) => clsx("group flex flex-col gap-0.5 border-b border-line px-5 py-3.5 last:border-b-0 transition-colors hover:bg-ink-3", isActive && "bg-ink-3")}>
                    <span className="font-display text-xl font-bold uppercase tracking-wide text-paper transition-colors group-hover:text-leaf">{l.label}</span>
                    <span className="text-sm text-mute">{l.hint}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
