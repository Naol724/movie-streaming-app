import { useQuery } from '@tanstack/react-query';
import { moviesApi } from '../../services/api.js';

/** Trending movies — cached 5 min */
export function useTrending(page = 1) {
  return useQuery({
    queryKey: ['movies', 'trending', page],
    queryFn:  async () => {
      const { data: res } = await moviesApi.trending(page);
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Popular movies — cached 5 min */
export function usePopular(page = 1) {
  return useQuery({
    queryKey: ['movies', 'popular', page],
    queryFn:  async () => {
      const { data: res } = await moviesApi.popular(page);
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Movie / TV detail — cached 10 min */
export function useMovieDetail(id, type = 'movie') {
  return useQuery({
    queryKey: ['movie', id, type],
    queryFn:  async () => {
      const { data: res } = await moviesApi.detail(id, type);
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
    enabled:   !!id,
  });
}

/** Similar titles */
export function useSimilar(id, type = 'movie') {
  return useQuery({
    queryKey: ['movie', id, type, 'similar'],
    queryFn:  async () => {
      const { data: res } = await moviesApi.similar(id, type);
      return res.data?.results || [];
    },
    staleTime: 10 * 60 * 1000,
    enabled:   !!id,
  });
}
