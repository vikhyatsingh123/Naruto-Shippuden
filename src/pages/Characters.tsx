import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { characters, getCharacter, initial, type Character } from "../data/characters";
import { totalOf } from "../data/groups";
import { CharactersHeader } from "../features/characters/CharactersHeader";
import { FilterBar, type Sort, type SideFilter, type View } from "../features/characters/FilterBar";
import { CharacterCard } from "../features/characters/CharacterCard";
import { CharacterIndex } from "../features/characters/CharacterIndex";
import { TierBoard } from "../features/characters/TierBoard";
import { QuickView } from "../features/characters/QuickView";
import { useFavorites } from "../hooks/useFavorites";
import { pushRecent, useRecent } from "../hooks/useRecent";
import { useMeta } from "../hooks/useTitle";
import { characterMeta, routeMeta } from "../seo/meta";

const normalize = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Characters() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const pushed = useRef(false);
  const [openedFrom, setOpenedFrom] = useState<string | null>(null);

  const side = (["hero", "villain"].includes(params.get("side") ?? "") ? params.get("side") : "all") as SideFilter;
  const view: View = params.get("view") === "list" ? "list" : params.get("view") === "tiers" ? "tiers" : "grid";
  const sort: Sort = params.get("sort") === "power" ? "power" : "az";
  const query = params.get("q") ?? "";
  const letter = params.get("letter") ?? "";
  const savedOnly = params.get("saved") === "1";
  const favorites = useFavorites();
  const deferred = useDeferredValue(query);
  const open = getCharacter(params.get("c") ?? undefined);
  const recentSlugs = useRecent();
  useEffect(() => {
    if (open) pushRecent(open.slug);
  }, [open]);
  useMeta(open ? characterMeta(open) : routeMeta["/characters"]);

  const bySide = useMemo(() => characters.filter((c) => side === "all" || c.side === side), [side]);
  const letters = useMemo(() => new Set(bySide.map(initial)), [bySide]);
  const list = useMemo(() => {
    const q = normalize(deferred.trim());
    const out = bySide.filter((c) => (!letter || initial(c) === letter) && (!q || normalize(c.name).includes(q)) && (!savedOnly || favorites.saved.includes(c.slug)));
    return sort === "power" ? [...out].sort((a, b) => totalOf(b) - totalOf(a) || a.name.localeCompare(b.name)) : out;
  }, [bySide, letter, deferred, savedOnly, favorites.saved, sort]);

  const counts = useMemo(() => {
    const q = normalize(deferred.trim());
    const match = (c: Character) => (!letter || initial(c) === letter) && (!q || normalize(c.name).includes(q));
    return {
      all: characters.filter(match).length,
      hero: characters.filter((c) => c.side === "hero" && match(c)).length,
      villain: characters.filter((c) => c.side === "villain" && match(c)).length,
    };
  }, [letter, deferred]);

  const update = useCallback(
    (entries: Record<string, string>, push = false) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(entries)) {
            if (value && value !== "all" && !(key === "view" && value === "grid") && !(key === "sort" && value === "az")) next.set(key, value);
            else next.delete(key);
          }
          return next;
        },
        { replace: !push, preventScrollReset: true },
      );
    },
    [setParams],
  );

  const openCharacter = (c: Character) => {
    setOpenedFrom(c.slug);
    pushed.current = true;
    update({ c: c.slug }, true);
  };

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      navigate(-1);
    } else update({ c: "" });
  }, [navigate, update]);

  const pool = open && list.includes(open) ? list : characters;
  const index = open ? pool.indexOf(open) : -1;

  const step = useCallback(
    (dir: 1 | -1) => {
      if (index < 0) return;
      update({ c: pool[(index + dir + pool.length) % pool.length].slug });
    },
    [index, pool, update],
  );

  return (
    <>
      <CharactersHeader />

      <FilterBar
        side={side}
        query={query}
        letter={letter}
        view={view}
        sort={sort}
        saved={savedOnly}
        savedCount={favorites.saved.length}
        counts={counts}
        letters={letters}
        shown={list.length}
        total={characters.length}
        onChange={(key, value) => update({ [key]: value })}
        onReset={() => update({ side: "", q: "", letter: "", saved: "", sort: "" })}
      />

      <section className="mx-auto min-h-[60vh] max-w-360 px-5 pb-32 pt-10 md:px-10 md:pt-14">
        {recentSlugs.length > 0 && !query && !letter && !savedOnly && side === "all" && (
          <div className="mb-10">
            <p className="label mb-3 text-[0.65rem] text-mute">Pick up where you left off</p>
            <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
              {recentSlugs.map((slug) => getCharacter(slug)).filter((c): c is Character => Boolean(c)).slice(0, 8).map((c) => (
                <li key={c.slug} className="shrink-0">
                  <button type="button" onClick={() => openCharacter(c)} className="group flex items-center gap-3 border border-line py-1.5 pl-1.5 pr-4 transition-colors hover:border-leaf">
                    <span className="size-10 overflow-hidden rounded-full bg-ink-3">{c.image && <img src={c.image} alt="" className="size-full object-cover object-top" />}</span>
                    <span className="font-display text-base font-semibold uppercase tracking-wide text-paper-2 transition-colors group-hover:text-paper">{c.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {view === "grid" ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
                <AnimatePresence mode="popLayout">
                  {list.map((c, i) => (
                    <CharacterCard key={c.slug} character={c} delay={(i % 5) * 0.06} onOpen={openCharacter} />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : view === "tiers" ? (
            <motion.div key="tiers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <TierBoard list={list} onOpen={openCharacter} />
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <CharacterIndex list={list} onOpen={openCharacter} />
            </motion.div>
          )}
        </AnimatePresence>

        {list.length === 0 && (
          <motion.div className="py-24 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-kanji text-8xl text-paper/10">無</p>
            <p className="mt-4 font-brush text-4xl text-paper">{savedOnly ? "Nothing saved yet." : "Nobody here."}</p>
            <p className="mt-3 text-mute">{savedOnly ? "Open a character and tap the heart to keep them here." : "Maybe they used a transformation jutsu. Try another name or letter."}</p>
          </motion.div>
        )}
      </section>

      <QuickView character={open} openedFrom={openedFrom} position={{ index: Math.max(index, 0), total: pool.length }} onClose={close} onStep={step} />
    </>
  );
}
