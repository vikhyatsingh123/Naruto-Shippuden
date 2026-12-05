import { useEffect, useState } from "react";
import { repo } from "../data/site";

export type Contributor = {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
  type: string;
};

export type RepoStats = { stars: number; forks: number } | null;

type Data = { contributors: Contributor[]; repo: RepoStats };
export type ContributorsState = { status: "loading" } | { status: "error" } | ({ status: "ready" } & Data);

const CACHE_KEY = "contributors:v2";
const CACHE_TTL = 1000 * 60 * 60;

function readCache(): Data | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
    return cached && Date.now() - cached.at < CACHE_TTL ? cached.data : null;
  } catch {
    return null;
  }
}

async function fetchAll(signal: AbortSignal) {
  const all: Contributor[] = [];
  for (let page = 1; page < 20; page++) {
    const res = await fetch(`https://api.github.com/repos/${repo.owner}/${repo.name}/contributors?per_page=100&page=${page}`, { signal });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const batch: Contributor[] = await res.json();
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all.filter((c) => c.type !== "Bot");
}

async function fetchRepo(signal: AbortSignal): Promise<RepoStats> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo.owner}/${repo.name}`, { signal });
    if (!res.ok) return null;
    const json = await res.json();
    return { stars: json.stargazers_count, forks: json.forks_count };
  } catch {
    return null;
  }
}

export function useContributors() {
  const [state, setState] = useState<ContributorsState>(() => {
    const cached = readCache();
    return cached ? { status: "ready", ...cached } : { status: "loading" };
  });

  useEffect(() => {
    if (state.status === "ready") return;
    const controller = new AbortController();
    Promise.all([fetchAll(controller.signal), fetchRepo(controller.signal)])
      .then(([contributors, repoStats]) => {
        const data = { contributors, repo: repoStats };
        setState({ status: "ready", ...data });
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
        } catch {
          /* storage can be unavailable in private mode */
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") setState({ status: "error" });
      });
    return () => controller.abort();
  }, [state.status]);

  return state;
}
