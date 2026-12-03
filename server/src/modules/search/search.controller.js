import * as moviesService from '../movies/movies.service.js';
import { successResponse } from '../../utils/apiResponse.js';

export async function searchContent(req, res, next) {
  try {
    const { query, page = 1 } = req.query;
    if (!query?.trim()) {
      return successResponse(res, { results: [], total_results: 0, page: 1, total_pages: 0 });
    }
    const data = await moviesService.searchMulti(query.trim(), parseInt(page));
    successResponse(res, data);
  } catch (err) { next(err); }
}
