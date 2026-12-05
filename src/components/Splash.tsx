import { motion } from "motion/react";
import { LeafMark } from "./LeafMark";

// Shown while the first route's code is still downloading.
export function Splash() {
  return (
    <div className="fixed inset-0 z-[130] grid place-items-center bg-ink" role="status" aria-label="Loading">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}>
        <LeafMark className="size-14 text-leaf" />
      </motion.div>
    </div>
  );
}
