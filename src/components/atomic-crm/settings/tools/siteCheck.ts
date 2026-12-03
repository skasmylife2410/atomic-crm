const TIMEOUT_MS = 10_000;
// Answers slower than this are flagged: visitors start leaving.
export const SLOW_MS = 3_000;

export type SiteCheckResult =
  { state: "checking" } | { state: "up"; ms: number } | { state: "down" };

/**
 * Whether the site answers at all. The browser hides the answer of another
 * site (no-cors), so this tells "reachable" from "not reachable", not the
 * page's content or HTTP status.
 */
export const checkSite = async (url: string): Promise<SiteCheckResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = performance.now();
  try {
    await fetch(url, {
      mode: "no-cors",
      cache: "no-store",
      credentials: "omit",
      signal: controller.signal,
    });
    return { state: "up", ms: Math.round(performance.now() - started) };
  } catch {
    return { state: "down" };
  } finally {
    clearTimeout(timer);
  }
};
