/**
 * Typo-tolerant match used by the command palette. Returns a rank where lower
 * is a tighter match, or null when the needle does not match at all.
 *
 * Ranking: a direct substring hit scores by its offset (earlier is better); a
 * scattered subsequence hit is pushed above every substring hit and ordered by
 * how far apart the characters fell.
 */
export function fuzzyScore(haystack: string, needle: string): number | null {
  if (!needle) return 0;
  const h = haystack.toLowerCase();
  const n = needle.toLowerCase();

  const direct = h.indexOf(n);
  if (direct !== -1) return direct;

  let at = 0;
  let spread = 0;
  for (const char of n) {
    const found = h.indexOf(char, at);
    if (found === -1) return null;
    spread += found - at;
    at = found + 1;
  }
  return 1000 + spread;
}
