import { useSyncExternalStore } from "react";

const KEY = "recent-characters";
const MAX = 10;
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

let recent = read();

export function pushRecent(slug: string) {
  if (recent[0] === slug) return;
  recent = [slug, ...recent.filter((s) => s !== slug)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(recent));
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useRecent = () => useSyncExternalStore(subscribe, () => recent);
