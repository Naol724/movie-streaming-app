/**
 * Pure recommendation logic — no I/O, fully unit-testable.
 */

/**
 * Merge recommendation pages, de-duplicate by TMDB id, and exclude
 * titles the user has already interacted with.
 *
 * @param {Array<{results: Array}>} pages     TMDB recommendation pages
 * @param {Set<number>}                seenIds IDs to exclude (rated/watched/listed)
 * @param {number}                     limit   Max items to return
 * @returns {Array} merged, de-duplicated recommendations
 */
export function mergeRecommendations(pages, seenIds, limit = 24) {
  const seen   = new Set();
  const output = [];

  for (const page of pages) {
    for (const item of (page?.results || [])) {
      if (output.length >= limit) return output;
      if (!item?.id) continue;
      if (seen.has(item.id)) continue;
      if (seenIds?.has?.(item.id)) continue;

      seen.add(item.id);
      output.push(item);
    }
  }
  return output;
}

/**
 * Build the exclusion set (tmdbIds) from user signals.
 *
 * @param {Array<{tmdbId:number}>} topRated
 * @param {Array<{tmdbId:number}>} recentHistory
 * @param {Array<{tmdbId:number}>} watchlist
 * @returns {Set<number>}
 */
export function buildSeenIds(topRated, recentHistory, watchlist) {
  return new Set([
    ...(topRated      || []).map((r) => r.tmdbId),
    ...(recentHistory || []).map((h) => h.tmdbId),
    ...(watchlist     || []).map((w) => w.tmdbId),
  ].filter((id) => Number.isFinite(id)));
}
