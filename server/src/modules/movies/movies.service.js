import axios from 'axios';
import { env } from '../../config/env.js';

const tmdb = axios.create({
  baseURL: env.tmdbBaseUrl,
  timeout: 10000,
  params:  { api_key: env.tmdbApiKey, language: 'en-US' },
});

function params(extra = {}) {
  return extra;
}

export async function fetchTrending(page = 1) {
  const { data } = await tmdb.get('/trending/all/week', { params: params({ page }) });
  return data;
}

export async function fetchPopular(page = 1) {
  const { data } = await tmdb.get('/movie/popular', { params: params({ page }) });
  return data;
}

export async function fetchTopRated(page = 1) {
  const { data } = await tmdb.get('/movie/top_rated', { params: params({ page }) });
  return data;
}

export async function fetchUpcoming(page = 1) {
  const { data } = await tmdb.get('/movie/upcoming', { params: params({ page }) });
  return data;
}

export async function fetchMovieById(id, mediaType = 'movie') {
  const { data } = await tmdb.get(`/${mediaType}/${id}`, {
    params: params({ append_to_response: 'videos,credits,similar,recommendations' }),
  });
  return data;
}

export async function fetchSimilar(id, mediaType = 'movie', page = 1) {
  const { data } = await tmdb.get(`/${mediaType}/${id}/similar`, { params: params({ page }) });
  return data;
}

export async function fetchRecommendations(id, mediaType = 'movie', page = 1) {
  const { data } = await tmdb.get(`/${mediaType}/${id}/recommendations`, { params: params({ page }) });
  return data;
}

export async function searchMulti(query, page = 1) {
  const { data } = await tmdb.get('/search/multi', {
    params: params({ query, include_adult: false, page }),
  });
  return data;
}

export async function fetchGenreMovies(genreId, page = 1) {
  const { data } = await tmdb.get('/discover/movie', {
    params: params({ with_genres: genreId, page }),
  });
  return data;
}
