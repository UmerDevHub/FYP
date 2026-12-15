import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

export function useUsers(filterText) {
  return useQuery({
    queryKey: ['users', filterText],
    queryFn: () => api(`/users?${filterText}`),
    placeholderData: keepPreviousData,
  });
}

// How many accounts a role has ('' is every role). Undefined until it is known.
export function useUserCount(role) {
  return useQuery({
    queryKey: ['users', 'count', role],
    queryFn: () => api(`/users?role=${role}&limit=1`).then((answer) => answer.meta.total),
  }).data;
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
