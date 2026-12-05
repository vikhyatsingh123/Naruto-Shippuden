import { cloneElement } from "react";
import { useLocation, useNavigation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { LeafMark } from "./LeafMark";
import { ClickBurst } from "./ClickBurst";
import { ScrollTop } from "./ScrollTop";
import { Shortcuts } from "./Shortcuts";
import { scrollToTop, useLenis } from "../hooks/useLenis";

export function Layout() {
  useLenis();
  const location = useLocation();
  const outlet = useOutlet();
  const loading = useNavigation().state === "loading";

  return (
    <>
      <a href="#main" className="fixed left-4 top-4 z-[110] -translate-y-20 bg-leaf px-4 py-2 font-display text-sm font-bold uppercase tracking-wider text-ink focus:translate-y-0">
        Skip to content
      </a>
      <Navbar />
      <AnimatePresence>
        {loading && (
          <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-1 origin-left bg-paper" initial={{ scaleX: 0 }} animate={{ scaleX: 0.85 }} exit={{ scaleX: 1, opacity: 0 }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }} />
        )}
      </AnimatePresence>
      <ClickBurst />
      <Shortcuts />
      <ScrollTop />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
        <motion.div key={location.pathname} className="relative">
          <Curtain />
          <main id="main">{outlet && cloneElement(outlet, { key: location.pathname })}</main>
          <Footer />
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Curtain() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-ink-3"
      initial={{ clipPath: "inset(0 0 0 0)" }}
      animate={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.6, ease: [0.7, 0, 0.2, 1], delay: 0.1 } }}
      exit={{ clipPath: ["inset(100% 0 0 0)", "inset(0 0 0 0)"], transition: { duration: 0.5, ease: [0.7, 0, 0.2, 1] } }}
    >
      <LeafMark className="size-14 text-leaf" />
    </motion.div>
  );
}
