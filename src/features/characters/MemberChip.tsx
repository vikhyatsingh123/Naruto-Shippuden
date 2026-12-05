import { Link } from "react-router-dom";
import clsx from "clsx";
import { sideColor, type Character } from "../../data/characters";

export function Avatar({ character, name, className }: { character?: Character; name: string; className?: string }) {
  const color = character ? sideColor(character.side) : undefined;
  return (
    <span
      className={clsx("grid shrink-0 place-items-center overflow-hidden rounded-full bg-ink-3 ring-2 ring-offset-2 ring-offset-ink-2", !character && "ring-line", className)}
      style={color ? ({ "--tw-ring-color": color } as React.CSSProperties) : undefined}
    >
      {character?.image ? (
        <img src={character.image} alt="" loading="lazy" className="size-full object-cover object-top" />
      ) : (
        <span className="font-display text-sm font-bold text-mute">{name[0]}</span>
      )}
    </span>
  );
}

// Links to the character page when we have a file on them, otherwise it is plain text.
export function MemberChip({ name, role, character, current, mark }: { name: string; role?: string; character?: Character; current?: boolean; mark?: boolean }) {
  const body = (
    <>
      <Avatar character={character} name={name} className="size-11" />
      <span className="min-w-0">
        <span className={clsx("block truncate font-display text-base font-bold uppercase leading-tight tracking-wide transition-colors", character && !current && "group-hover:text-leaf")}>{name}</span>
        {role && <span className="label block truncate text-[0.6rem] text-mute">{role}</span>}
      </span>
    </>
  );

  const base = clsx("group flex items-center gap-3 border px-3 py-2.5", mark ? "border-leaf bg-leaf/10" : "border-line");
  if (!character || current) {
    return <div className={clsx(base, current ? "border-paper/40 bg-ink-3 text-paper" : "text-paper-2")}>{body}</div>;
  }
  return (
    <Link to={`/characters/${character.slug}`} className={clsx(base, "text-paper transition-colors hover:border-paper/40 hover:bg-ink-3")}>
      {body}
    </Link>
  );
}
