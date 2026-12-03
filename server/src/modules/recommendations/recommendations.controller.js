import * as moviesService from '../movies/movies.service.js';
import { mergeRecommendations, buildSeenIds } from './recommendations.service.js';
import Watchlist from '../../models/Watchlist.js';
import Rating from '../../models/Rating.js';
import ViewingHistory from '../../models/ViewingHistory.js';
import { successResponse } from '../../utils/apiResponse.js';

export async function getTrending(req, res, next) {
  try {
    const data = await moviesService.fetchTrending(1);
    successResponse(res, data);
  } catch (err) { next(err); }
}

/**
 * Rule-based personalized recommendations.
 * Strategy:
 *  1. Collect tmdbIds from watchlist, ratings, viewing history.
 *  2. Fetch TMDB recommendations for the top-rated/most-recent items.
 *  3. De-duplicate and exclude already-seen titles.
 *  4. Return up to 24 recommendations.
 */
export async function getPersonalized(req, res, next) {
  try {
    const userId = req.user.id;

    // Gather signals
    const [topRated, recentHistory, watchlistItems] = await Promise.all([
      Rating.find({ user: userId }).sort({ score: -1 }).limit(5),
      ViewingHistory.find({ user: userId }).sort({ viewedAt: -1 }).limit(5),
      Watchlist.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    // Build seed set — prefer highly-rated items
    const seeds = [
      ...topRated.map((r) => ({ tmdbId: r.tmdbId, mediaType: r.mediaType })),
      ...recentHistory.map((h) => ({ tmdbId: h.tmdbId, mediaType: h.mediaType })),
      ...watchlistItems.map((w) => ({ tmdbId: w.tmdbId, mediaType: w.mediaType })),
    ];

    // Collect all tmdbIds the user has interacted with (to exclude)
    const seenIds = buildSeenIds(topRated, recentHistory, watchlistItems);

    if (seeds.length === 0) {
      // Fall back to popular movies when no signals exist
      const data = await moviesService.fetchPopular(1);
      return successResponse(res, data);
    }

    // Fetch TMDB recommendations for each seed (up to 3 seeds to stay within limits)
    const uniqueSeeds = seeds.slice(0, 3);
    const fetchPromises = uniqueSeeds.map((seed) =>
      moviesService.fetchRecommendations(seed.tmdbId, seed.mediaType, 1).catch(() => ({ results: [] }))
    );
    const pages = await Promise.all(fetchPromises);

    // Merge, de-dupe, and exclude seen titles
    const recommendations = mergeRecommendations(pages, seenIds, 24);

    successResponse(res, { results: recommendations, total_results: recommendations.length });
  } catch (err) { next(err); }
}
