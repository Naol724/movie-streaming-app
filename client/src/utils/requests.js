// TMDB request endpoints — temporary until backend proxy is active (Phase 4d).
// API key is read from the existing root .env as a build-time fallback.
// In production all TMDB calls will route through /api/v1/movies on the server.

// Vite exposes env vars prefixed with VITE_. The TMDB key lives server-side
// after Phase 4, but for the transition period we fall back to the root .env key.
// (The root .env still has REACT_APP_API_KEY — Vite won't read REACT_APP_ vars,
//  so we keep the key in utils/tmdb.js directly for now.)
const API_KEY = '199f6a4afd9b115e1b33afd1c1c83bd3';

const requests = {
  fetchTrending:         `/trending/all/week?api_key=${API_KEY}&language=en-US`,
  fetchNetflixOriginals: `/discover/tv?api_key=${API_KEY}&with_networks=213`,
  fetchTopRatedMovies:   `/movie/top_rated?api_key=${API_KEY}&language=en-US`,
  fetchPopularMovies:    `/movie/popular?api_key=${API_KEY}&language=en-US`,
  fetchUpcomingMovies:   `/movie/upcoming?api_key=${API_KEY}&language=en-US`,
  fetchActionMovies:     `/discover/movie?api_key=${API_KEY}&with_genres=28`,
  fetchComedyMovies:     `/discover/movie?api_key=${API_KEY}&with_genres=35`,
  fetchHorrorMovies:     `/discover/movie?api_key=${API_KEY}&with_genres=27`,
  fetchRomanceMovies:    `/discover/movie?api_key=${API_KEY}&with_genres=10749`,
  fetchDocumentaries:    `/discover/movie?api_key=${API_KEY}&with_genres=99`,
  fetchSciFiMovies:      `/discover/movie?api_key=${API_KEY}&with_genres=878`,
  fetchTvShows:          `/tv/popular?api_key=${API_KEY}&language=en-US&page=1`,
  fetchTopRatedTv:       `/tv/top_rated?api_key=${API_KEY}&language=en-US`,
};

export default requests;
