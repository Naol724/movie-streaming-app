/**
 * VYORA API Service
 *
 * Centralised Axios client that calls the backend (/api/v1/*).
 * During development Vite proxies /api → http://localhost:5000.
 * In production the full VITE_API_BASE_URL is used.
 *
 * Direct TMDB calls in utils/axios.js and utils/tmdb.js still work as a
 * fallback while the backend proxy is available. All new feature code
 * (auth, watchlist, favorites, reviews, ratings) goes through this client.
 */
import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api/v1' : 'https://vyora-api.onrender.com/api/v1');

export const apiClient = axios.create({
  baseURL:         BASE_URL,
  timeout:         15000,
  withCredentials: true, // send/receive HTTP-only cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor ────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle 401 / token refresh ─────────────────────
let isRefreshing = false;
let pendingRequests = [];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // If 401 and we haven't retried yet, attempt a token refresh
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes('/auth/refresh') &&
      !original.url?.includes('/auth/login')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject, config: original });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        await apiClient.post('/auth/refresh');
        // Drain pending queue
        pendingRequests.forEach(({ resolve, config }) => resolve(apiClient(config)));
        pendingRequests = [];
        return apiClient(original);
      } catch {
        pendingRequests.forEach(({ reject: rej }) => rej(error));
        pendingRequests = [];
        // Dispatch a custom event so AuthContext can redirect to login
        window.dispatchEvent(new Event('vyora:auth:expired'));
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register:       (data) => apiClient.post('/auth/register', data),
  login:          (data) => apiClient.post('/auth/login', data),
  logout:         ()     => apiClient.post('/auth/logout'),
  me:             ()     => apiClient.get('/auth/me'),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
  refresh:        ()     => apiClient.post('/auth/refresh'),
};

// ── Movies (via backend TMDB proxy) ──────────────────────────────────────────
export const moviesApi = {
  trending:        (page = 1) => apiClient.get('/movies/trending',   { params: { page } }),
  popular:         (page = 1) => apiClient.get('/movies/popular',    { params: { page } }),
  topRated:        (page = 1) => apiClient.get('/movies/top-rated',  { params: { page } }),
  upcoming:        (page = 1) => apiClient.get('/movies/upcoming',   { params: { page } }),
  detail:          (id, type) => apiClient.get(`/movies/${id}`,       { params: { type } }),
  similar:         (id, type, page = 1) => apiClient.get(`/movies/${id}/similar`, { params: { type, page } }),
  recommendations: (id, type, page = 1) => apiClient.get(`/movies/${id}/recommendations`, { params: { type, page } }),
};

// ── Search ────────────────────────────────────────────────────────────────────
export const searchApi = {
  query: (q, page = 1) => apiClient.get('/search', { params: { query: q, page } }),
};

// ── Watchlist ─────────────────────────────────────────────────────────────────
export const watchlistApi = {
  get:    (page = 1) => apiClient.get('/watchlist', { params: { page } }),
  add:    (data)     => apiClient.post('/watchlist', data),
  remove: (tmdbId)   => apiClient.delete(`/watchlist/${tmdbId}`),
  check:  (tmdbId)   => apiClient.get(`/watchlist/check/${tmdbId}`),
  update: (tmdbId, status) => apiClient.patch(`/watchlist/${tmdbId}`, { status }),
};

// ── Favorites ─────────────────────────────────────────────────────────────────
export const favoritesApi = {
  get:    (page = 1) => apiClient.get('/favorites', { params: { page } }),
  add:    (data)     => apiClient.post('/favorites', data),
  remove: (tmdbId)   => apiClient.delete(`/favorites/${tmdbId}`),
  check:  (tmdbId)   => apiClient.get(`/favorites/check/${tmdbId}`),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsApi = {
  getForMovie: (tmdbId, mediaType, page = 1) =>
    apiClient.get('/reviews', { params: { tmdbId, mediaType, page } }),
  create: (data)      => apiClient.post('/reviews', data),
  update: (id, data)  => apiClient.patch(`/reviews/${id}`, data),
  delete: (id)        => apiClient.delete(`/reviews/${id}`),
};

// ── Ratings ───────────────────────────────────────────────────────────────────
export const ratingsApi = {
  stats:  (tmdbId, mediaType) => apiClient.get(`/ratings/stats/${tmdbId}`, { params: { mediaType } }),
  mine:   (tmdbId, mediaType) => apiClient.get('/ratings/me', { params: { tmdbId, mediaType } }),
  set:    (data)              => apiClient.post('/ratings', data),
  remove: (tmdbId)            => apiClient.delete(`/ratings/${tmdbId}`),
};

// ── User / Profile ────────────────────────────────────────────────────────────
export const usersApi = {
  me:           ()     => apiClient.get('/users/me'),
  update:       (data) => apiClient.patch('/users/me', data),
  history:      (page = 1) => apiClient.get('/users/me/history', { params: { page } }),
  clearHistory: ()     => apiClient.delete('/users/me/history'),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  get:       (page = 1) => apiClient.get('/notifications', { params: { page } }),
  markRead:  (id)       => apiClient.patch(`/notifications/${id}/read`),
  markAll:   ()         => apiClient.patch('/notifications/read-all'),
  delete:    (id)       => apiClient.delete(`/notifications/${id}`),
};

// ── Recommendations ───────────────────────────────────────────────────────────
export const recommendationsApi = {
  trending:      () => apiClient.get('/recommendations/trending'),
  personalized:  () => apiClient.get('/recommendations/personalized'),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  analytics:      ()            => apiClient.get('/admin/analytics'),
  users:          (params)      => apiClient.get('/admin/users', { params }),
  updateUser:     (id, data)    => apiClient.patch(`/admin/users/${id}`, data),
  deleteUser:     (id)          => apiClient.delete(`/admin/users/${id}`),
  reviews:        (params)      => apiClient.get('/admin/reviews', { params }),
  moderateReview: (id, status)  => apiClient.patch(`/admin/reviews/${id}`, { status }),
  reports:        (params)      => apiClient.get('/admin/reports', { params }),
  updateReport:   (id, status)  => apiClient.patch(`/admin/reports/${id}`, { status }),
};
