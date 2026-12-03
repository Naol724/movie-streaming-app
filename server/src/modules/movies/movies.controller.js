import * as moviesService from './movies.service.js';
import { successResponse } from '../../utils/apiResponse.js';

export async function getTrending(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const data = await moviesService.fetchTrending(page);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getPopular(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const data = await moviesService.fetchPopular(page);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getTopRated(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const data = await moviesService.fetchTopRated(page);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getUpcoming(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const data = await moviesService.fetchUpcoming(page);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getMovieById(req, res, next) {
  try {
    const { id } = req.params;
    const mediaType = req.query.type || 'movie';
    const data = await moviesService.fetchMovieById(id, mediaType);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getSimilar(req, res, next) {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const mediaType = req.query.type || 'movie';
    const data = await moviesService.fetchSimilar(id, mediaType, page);
    successResponse(res, data);
  } catch (err) { next(err); }
}

export async function getRecommended(req, res, next) {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const mediaType = req.query.type || 'movie';
    const data = await moviesService.fetchRecommendations(id, mediaType, page);
    successResponse(res, data);
  } catch (err) { next(err); }
}
