import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

// The id in the address is text, the id of a loaded vehicle is a number. The key is always text, so
// a new repair also refreshes the list and the cost.
export const repairsKey = (vehicleId) => ['repairs', String(vehicleId)];

export function useRepairs(vehicleId) {
  return useQuery({
    queryKey: repairsKey(vehicleId),
    queryFn: () => api(`/vehicles/${vehicleId}/repairs`).then((answer) => answer.data),
  });
}

export function useAddRepair(vehicleId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form) => api(`/vehicles/${vehicleId}/repairs`, { method: 'POST', body: form }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: repairsKey(vehicleId) }),
  });
}

export function useCompleteRepairs(vehicleId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (confirmNoWork) =>
      api(`/vehicles/${vehicleId}/repairs/complete`, { method: 'POST', body: { confirmNoWork } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vehicles'] }),
  });
}
