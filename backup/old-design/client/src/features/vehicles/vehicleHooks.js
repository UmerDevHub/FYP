import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, uploadWithProgress } from '../../lib/api.js';

export function useStaffVehicles(status) {
  let path = '/vehicles/manage';
  if (status) {
    path = `/vehicles/manage?status=${status}`;
  }
  return useQuery({
    queryKey: ['vehicles', 'manage', status],
    queryFn: () => api(path).then((answer) => answer.data),
  });
}

// filterText is the filter part of the page address, for example "branchId=2&make=honda".
export function useStock(filterText) {
  return useQuery({
    queryKey: ['vehicles', 'stock', filterText],
    queryFn: () => api(`/vehicles/stock?${filterText}`).then((answer) => answer.data),
  });
}

export function useStaffVehicle(vehicleId) {
  return useQuery({
    queryKey: ['vehicles', 'manage', 'one', vehicleId],
    queryFn: () => api(`/vehicles/manage/${vehicleId}`).then((answer) => answer.data),
  });
}

export function useVehicleHistory(vehicleId) {
  return useQuery({
    queryKey: ['vehicles', 'history', vehicleId],
    queryFn: () => api(`/vehicles/${vehicleId}/history`).then((answer) => answer.data),
  });
}

// After any change, the car and the lists are loaded again.
function useVehicleChange(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vehicles'] }),
  });
}

export function useEditVehicle(vehicleId) {
  return useVehicleChange((form) => api(`/vehicles/${vehicleId}`, { method: 'PATCH', body: form }));
}

export function useChangePrice(vehicleId) {
  return useVehicleChange((form) =>
    api(`/vehicles/${vehicleId}/price`, { method: 'POST', body: form }),
  );
}

// UC-26: the manager confirms existing stock and sets its price.
export function useConfirmExistingStock(vehicleId) {
  return useVehicleChange((form) =>
    api(`/vehicles/${vehicleId}/confirm-existing-stock`, { method: 'POST', body: form }),
  );
}

export function useRemovePhoto(vehicleId) {
  return useVehicleChange((photoId) =>
    api(`/vehicles/${vehicleId}/photos/${photoId}`, { method: 'DELETE' }),
  );
}

export function useChooseCover(vehicleId) {
  return useVehicleChange((photoId) =>
    api(`/vehicles/${vehicleId}/photos/${photoId}/cover`, { method: 'PATCH' }),
  );
}

export function useUploadListingPhoto(vehicleId) {
  return useVehicleChange(({ file, onProgress }) => {
    const formData = new FormData();
    formData.append('photo', file);
    return uploadWithProgress(`/vehicles/${vehicleId}/photos`, formData, onProgress);
  });
}

// A deleted car must not be asked for again (it answers 404), so everything kept about cars is
// forgotten and the list loads fresh when it opens.
export function useDeleteVehicle(vehicleId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/vehicles/${vehicleId}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.removeQueries({ queryKey: ['vehicles'] }),
  });
}
