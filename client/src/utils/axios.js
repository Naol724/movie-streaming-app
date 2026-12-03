import axios from 'axios';

// Direct TMDB client — used only while backend proxy is not yet active.
// Phase 4d will replace all direct TMDB calls with backend API calls.
const tmdbClient = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  timeout: 10000,
});

export default tmdbClient;
