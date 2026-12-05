import { useSyncExternalStore } from "react";

const KEY = "saved-characters";
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

let saved = read();

function write(next: string[]) {
  saved = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: the list still works until the tab closes */
  }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, () => saved);
  return {
    saved: list,
    has: (slug: string) => list.includes(slug),
    toggle: (slug: string) => write(saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug]),
  };
}
