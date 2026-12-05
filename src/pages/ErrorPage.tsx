import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { motion } from "motion/react";
import { Home, RotateCcw } from "lucide-react";

// Shown when a page throws, or when a lazy chunk fails to load (usually right after a new deploy).
export function ErrorPage() {
  const error = useRouteError();
  const stale = error instanceof Error && /dynamically imported module|Failed to fetch|Importing a module script failed/i.test(error.message);
  const detail = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : "Unknown error";

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-ink px-5 text-center">
      <span aria-hidden className="pointer-events-none absolute select-none font-kanji text-[60vh] leading-none text-leaf/[0.07]">失</span>
      <motion.div className="relative max-w-xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <p className="label text-mute">{stale ? "A new version is out" : "Something broke"}</p>
        <h1 className="mt-4 font-brush text-[clamp(3rem,9vw,6.5rem)] leading-[0.95] text-paper">{stale ? "Reload to catch up." : "That jutsu backfired."}</h1>
        <p className="mt-5 text-lg text-paper-2">{stale ? "The site was updated while this tab was open. A reload fetches the latest files." : "The page hit an error it could not recover from. Reloading usually fixes it."}</p>
        {!stale && <p className="mt-3 break-words text-sm text-mute">{detail}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="label sweep inline-flex h-12 items-center gap-2 bg-leaf px-6 text-[0.75rem] text-ink hover:text-paper">
            <RotateCcw className="size-4" /> Reload
          </button>
          <Link to="/" reloadDocument className="label inline-flex h-12 items-center gap-2 border border-line px-5 text-[0.75rem] text-paper-2 transition-colors hover:border-paper/40 hover:text-paper">
            <Home className="size-4" /> Back home
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
