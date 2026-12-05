import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import type { Character } from "../../data/characters";

export function Portrait({ character, className, eager }: { character: Character; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // Cached images can finish before React attaches onLoad.
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth) setLoaded(true);
  }, [character.slug]);

  if (!character.image || failed) {
    return (
      <div className={clsx("relative grid size-full place-items-center bg-ink-3", className)}>
        <div className="halftone absolute inset-0 text-paper/10" />
        <span className="relative font-kanji text-7xl text-paper/20">忍</span>
        <span className="label absolute bottom-3 left-3 text-[0.6rem] text-mute">No image on file</span>
      </div>
    );
  }

  return (
    <img
      ref={img}
      src={character.image}
      alt={`${character.name}, Naruto character`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={clsx("size-full object-cover object-top transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0", className)}
    />
  );
}
