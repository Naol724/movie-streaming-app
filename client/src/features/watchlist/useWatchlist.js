import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { watchlistApi } from '../../services/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

const QUERY_KEY = ['watchlist'];

/**
 * Hook — server-backed watchlist when authenticated.
 * Falls back to AppContext.myList when backend is unavailable.
 */
export function useWatchlist() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: QUERY_KEY,
    queryFn:  async () => {
      const { data: res } = await watchlistApi.get();
      return res.data || [];
    },
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
  });

  const addMutation = useMutation({
    mutationFn: (item) => watchlistApi.add(item),
    onSuccess:  () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });

  const removeMutation = useMutation({
    mutationFn: (tmdbId) => watchlistApi.remove(tmdbId),
    onSuccess:  () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ tmdbId, status }) => watchlistApi.update(tmdbId, status),
    onSuccess:  () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });

  return {
    items:    data || [],
    isLoading,
    error,
    add:      addMutation.mutateAsync,
    remove:   removeMutation.mutateAsync,
    update:   updateMutation.mutateAsync,
    isAdding: addMutation.isPending,
  };
}
