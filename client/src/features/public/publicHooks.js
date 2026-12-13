import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { writeFilters } from './carFilters.js';

// The old page stays on the screen until the new one arrives, so the list does not jump.
export function useCars(filters) {
  const query = writeFilters(filters).toString();
  return useQuery({
    queryKey: ['cars', query],
    queryFn: () => api(`/vehicles?${query}`),
    placeholderData: keepPreviousData,
  });
}

// How many cars there are per make, city and so on.
export function useCarFacets() {
  return useQuery({
    queryKey: ['cars', 'facets'],
    queryFn: () => api('/vehicles/facets').then((answer) => answer.data),
  });
}

// A wrong address or a car that is not for sale: asking again cannot help.
function shouldRetry(failureCount, error) {
  if (error.status === 400 || error.status === 404) return false;
  return failureCount < 2;
}

export function useCar(carId) {
  return useQuery({
    queryKey: ['cars', 'one', carId],
    queryFn: () => api(`/vehicles/${carId}`).then((answer) => answer.data),
    retry: shouldRetry,
  });
}

// The home page has no car id until the list arrives, so the report waits for it.
export function useCarReport(carId) {
  return useQuery({
    queryKey: ['cars', 'report', carId],
    queryFn: () => api(`/vehicles/${carId}/inspection-report`).then((answer) => answer.data),
    retry: shouldRetry,
    enabled: carId !== undefined,
  });
}
