import { useCallback, useState } from "react";

const read = (key: string) => {
  try {
    return Number(localStorage.getItem(`best:${key}`)) || 0;
  } catch {
    return 0;
  }
};

// Remembers a personal best per game in this browser only.
export function useBest(game: string) {
  const [best, setBest] = useState(() => read(game));

  const submit = useCallback(
    (score: number) => {
      const beaten = score > read(game);
      if (beaten) {
        setBest(score);
        try {
          localStorage.setItem(`best:${game}`, String(score));
        } catch {
          /* private mode */
        }
      }
      return beaten;
    },
    [game],
  );

  return { best, submit };
}
