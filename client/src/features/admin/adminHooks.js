import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

// filterText is the filter part of the page address, for example "role=admin&page=2".
export function useUsers(filterText) {
  return useQuery({
    queryKey: ['users', filterText],
    queryFn: () => api(`/users?${filterText}`),
    placeholderData: keepPreviousData,
  });
}

export function useActivity(filterText) {
  return useQuery({
    queryKey: ['activity', filterText],
    queryFn: () => api(`/activity-logs?${filterText}`),
    placeholderData: keepPreviousData,
  });
}

export function useActivityWords() {
  return useQuery({
    queryKey: ['activity', 'words'],
    queryFn: () => api('/activity-logs/words').then((answer) => answer.data),
  });
}

export function useAllBranches() {
  return useQuery({
    queryKey: ['branches', 'all'],
    queryFn: () => api('/branches/all').then((answer) => answer.data),
  });
}

export function useChecklist() {
  return useQuery({
    queryKey: ['checklist'],
    queryFn: () => api('/checklist-items').then((answer) => answer.data),
  });
}

// Every admin change is the same: send it, then load that list again.
function useAdminChange(listName, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [listName] }),
  });
}

// path is '/users', '/branches' or '/checklist-items'. With an id the row is changed, without it
// a new one is made.
export function useSaveRow(listName, path, id) {
  return useAdminChange(listName, (form) => {
    if (id) return api(`${path}/${id}`, { method: 'PATCH', body: form });
    return api(path, { method: 'POST', body: form });
  });
}

export function useSetActive(listName, path) {
  return useAdminChange(listName, ({ id, isActive }) =>
    api(`${path}/${id}/active`, { method: 'PATCH', body: { isActive } }),
  );
}

export function useMoveCheck() {
  return useAdminChange('checklist', ({ id, direction }) =>
    api(`/checklist-items/${id}/move`, { method: 'POST', body: { direction } }),
  );
}
