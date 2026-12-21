import { socialLinks } from "../../data/portfolio.data";

/* ------------------------------------------------------------------ *
 * Live GitHub data. Nothing here is hardcoded: every number comes from
 * a response, and anything that fails is simply left out by the UI.
 *  - Contribution calendar: github-contributions-api.jogruber.de (CORS),
 *    because GitHub's own calendar API needs a token.
 *  - Repositories and stars: the public GitHub REST API. Unauthenticated
 *    calls are limited to 60 an hour, so results are cached in
 *    sessionStorage (and in memory) for the visit.
 * ------------------------------------------------------------------ */

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResponse {
  total: Record<string, number>;
  contributions: ContributionDay[];
}

export interface ProfileStats {
  publicRepos: number | null;
  stars: number | null;
  /** Public repositories that are the user's own work (not forks) */
  originals: number | null;
}

export const GITHUB_URL = socialLinks.find((link) => link.name === "GitHub")?.url ?? "https://github.com";
export const USERNAME = GITHUB_URL.replace(/\/+$/, "").split("/").pop() ?? "";

const CACHE_PREFIX = "gh-cache:v2:";
const CACHE_TTL = 60 * 60 * 1000; // one hour

const readCache = <T,>(key: string): T | null => {
  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as { at: number; value: T };
    if (Date.now() - entry.at > CACHE_TTL) return null;
    return entry.value;
  } catch {
    return null;
  }
};

const writeCache = (key: string, value: unknown) => {
  try {
    window.sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    /* storage full or disabled: the in-memory cache still works */
  }
};

const memory = new Map<string, Promise<unknown>>();

/** Fetch JSON once per visit: memory, then sessionStorage, then network. Failures are not cached. */
const cachedJson = <T,>(key: string, url: string, validate: (data: unknown) => T): Promise<T> => {
  const inMemory = memory.get(key) as Promise<T> | undefined;
  if (inMemory) return inMemory;
  const stored = readCache<T>(key);
  if (stored !== null) {
    const resolved = Promise.resolve(stored);
    memory.set(key, resolved);
    return resolved;
  }
  const request = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      return response.json();
    })
    .then((data) => {
      const value = validate(data);
      writeCache(key, value);
      return value;
    });
  request.catch(() => memory.delete(key));
  memory.set(key, request);
  return request;
};

const validateContributions = (data: unknown): ContributionsResponse => {
  const value = data as ContributionsResponse;
  if (!value || !Array.isArray(value.contributions) || !value.total) throw new Error("Unexpected contributions response");
  // Keep only what the UI uses
  return {
    total: value.total,
    contributions: value.contributions.map(({ date, count, level }) => ({ date, count, level })),
  };
};

/** "last" = the last 12 months; "all" = every year (used for the year list and per-year calendars). */
export const fetchContributions = (range: "last" | "all") =>
  cachedJson(`contrib-${USERNAME}-${range}`, `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=${range}`, validateContributions);

const fetchPublicRepos = () =>
  cachedJson(`user-${USERNAME}`, `https://api.github.com/users/${USERNAME}`, (data) => {
    const repos = (data as { public_repos?: unknown })?.public_repos;
    if (typeof repos !== "number") throw new Error("Unexpected user response");
    return repos;
  });

const fetchRepoSummary = () =>
  cachedJson(`repos-${USERNAME}`, `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner`, (data) => {
    if (!Array.isArray(data)) throw new Error("Unexpected repos response");
    const repos = data as { stargazers_count?: number; fork?: boolean }[];
    return {
      stars: repos.reduce((sum, repo) => sum + (repo.stargazers_count ?? 0), 0),
      originals: repos.filter((repo) => !repo.fork).length,
    };
  });

/** Profile numbers; each one is null when its request failed. */
export const fetchProfileStats = async (): Promise<ProfileStats> => {
  const [repos, summary] = await Promise.allSettled([fetchPublicRepos(), fetchRepoSummary()]);
  return {
    publicRepos: repos.status === "fulfilled" ? repos.value : null,
    stars: summary.status === "fulfilled" ? summary.value.stars : null,
    originals: summary.status === "fulfilled" ? summary.value.originals : null,
  };
};
