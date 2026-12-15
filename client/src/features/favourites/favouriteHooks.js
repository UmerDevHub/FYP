import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

const FAVOURITES_KEY = ['favourites'];

export function useFavourites(isCustomer) {
  return useQuery({
    queryKey: FAVOURITES_KEY,
    queryFn: () => api('/favourites').then((answer) => answer.data),
    enabled: isCustomer,
  });
}

export function useSetFavourite(carId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (isSaved) => {
      let method = 'DELETE';
      if (isSaved) {
        method = 'PUT';
      }
      return api(`/favourites/${carId}`, { method });
    },
    onSuccess: (answer) => queryClient.setQueryData(FAVOURITES_KEY, answer.data),
  });
}
