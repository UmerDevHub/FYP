import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

export function useRepairs(vehicleId) {
  return useQuery({
    queryKey: ['repairs', vehicleId],
    queryFn: () => api(`/vehicles/${vehicleId}/repairs`).then((answer) => answer.data),
  });
}

export function useAddRepair(vehicleId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form) => api(`/vehicles/${vehicleId}/repairs`, { method: 'POST', body: form }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['repairs', vehicleId] }),
  });
}

// The car becomes Ready for sale, so the car lists are loaded again.
export function useCompleteRepairs(vehicleId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (confirmNoWork) =>
      api(`/vehicles/${vehicleId}/repairs/complete`, { method: 'POST', body: { confirmNoWork } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vehicles'] }),
  });
}
