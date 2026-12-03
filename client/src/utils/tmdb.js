import axios from './axios';

// Temporary: key inlined during CRA→Vite transition. Moves to server in Phase 4.
const API_KEY = '199f6a4afd9b115e1b33afd1c1c83bd3';

function params(extra = {}) {
  return { api_key: API_KEY, language: 'en-US', ...extra };
}

export function mediaTypeOf(item) {
  if (!item) return 'movie';
  if (item.media_type === 'movie' || item.media_type === 'tv') return item.media_type;
  if (item.first_air_date && !item.release_date) return 'tv';
  if (item.name && !item.title) return 'tv';
  return 'movie';
}

export function titleOf(movie) {
  return movie?.title || movie?.name || movie?.original_name || 'Untitled';
}

export function yearOf(movie) {
  const date = movie?.release_date || movie?.first_air_date;
  if (!date) return '';
  const year = new Date(date).getFullYear();
  return Number.isNaN(year) ? '' : String(year);
}

export function posterUrl(path, size = 'w342') {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : '';
}

export function compactTitle(movie) {
  if (!movie?.id) return null;
  const media_type = mediaTypeOf(movie);
  return {
    id: movie.id,
    media_type,
    title: movie.title || null,
    name: movie.name || movie.original_name || null,
    poster_path: movie.poster_path || null,
    backdrop_path: movie.backdrop_path || null,
    overview: movie.overview || '',
    vote_average: movie.vote_average || 0,
    release_date: movie.release_date || null,
    first_air_date: movie.first_air_date || null,
  };
}

export function pickTrailer(videos) {
  const list = videos?.results || [];
  const youtube = list.filter((video) => video.site === 'YouTube' && video.key);
  const match =
    youtube.find((video) => video.type === 'Trailer' && video.official) ||
    youtube.find((video) => video.type === 'Trailer') ||
    youtube.find((video) => video.type === 'Teaser') ||
    youtube[0];
  return match?.key || '';
}

export async function searchMulti(query) {
  const { data } = await axios.get('/search/multi', {
    params: params({ query, include_adult: false, page: 1 }),
  });
  return (data.results || []).filter(
    (item) => item.media_type === 'movie' || item.media_type === 'tv'
  );
}

export async function getDetails(item) {
  const type = mediaTypeOf(item);
  try {
    const { data } = await axios.get(`/${type}/${item.id}`, {
      params: params({ append_to_response: 'videos' }),
    });
    return { ...item, ...data, media_type: data.first_air_date && !data.title ? 'tv' : type };
  } catch (error) {
    const fallback = type === 'movie' ? 'tv' : 'movie';
    const { data } = await axios.get(`/${fallback}/${item.id}`, {
      params: params({ append_to_response: 'videos' }),
    });
    return { ...item, ...data, media_type: fallback };
  }
}
