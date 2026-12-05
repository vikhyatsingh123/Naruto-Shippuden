import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import clsx from "clsx";
import { useFavorites } from "../../hooks/useFavorites";

export function HeartButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const on = has(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from saved` : `Save ${name}`}
      title={on ? "Saved" : "Save to your list"}
      className={clsx("relative grid place-items-center transition-colors", className)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={String(on)}
          initial={{ scale: 0.4, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
        >
          <Heart className={clsx("size-4", on && "fill-leaf text-leaf")} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
