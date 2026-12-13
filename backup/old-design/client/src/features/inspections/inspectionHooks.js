import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, fetchFile, uploadWithProgress } from '../../lib/api.js';
import { saveFile } from '../../lib/saveFile.js';

function withStatus(path, status) {
  if (status) {
    return `${path}?status=${status}`;
  }
  return path;
}

export function useInspections(status) {
  return useQuery({
    queryKey: ['inspections', 'list', status],
    queryFn: () => api(withStatus('/inspections', status)).then((answer) => answer.data),
  });
}

// FR-INS-06: the PDF needs the login, so it is fetched first and then saved as a file.
export function useDownloadReport(inspectionId) {
  return useMutation({
    mutationFn: async () => {
      const file = await fetchFile(`/inspections/${inspectionId}/report/pdf`);
      saveFile(file, `inspection-${inspectionId}.pdf`);
    },
  });
}

export function useInspection(inspectionId) {
  return useQuery({
    queryKey: ['inspections', inspectionId],
    queryFn: () => api(`/inspections/${inspectionId}`).then((answer) => answer.data),
  });
}

export function useBranchVehicles(status) {
  return useQuery({
    queryKey: ['vehicles', 'manage', status],
    queryFn: () => api(withStatus('/vehicles/manage', status)).then((answer) => answer.data),
  });
}

// After any change, the inspection and the lists are loaded again.
function useInspectionChange(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });
}

// body is { vehicleId } for a car of the branch, or { appointmentId } for the own car of a customer.
export function useStartInspection() {
  return useInspectionChange((body) => api('/inspections', { method: 'POST', body }));
}

export function useSaveDraft(inspectionId) {
  return useInspectionChange((draft) =>
    api(`/inspections/${inspectionId}`, { method: 'PUT', body: draft }),
  );
}

export function useSubmitInspection(inspectionId) {
  return useInspectionChange(() => api(`/inspections/${inspectionId}/submit`, { method: 'POST' }));
}

// One photo with its caption. onProgress gets 0 to 100 while the file is sent.
export function useUploadPhoto(inspectionId) {
  return useInspectionChange(({ file, caption, onProgress }) => {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('caption', caption);
    return uploadWithProgress(`/inspections/${inspectionId}/photos`, formData, onProgress);
  });
}

// The manager's decision: 'approve', 'return' or 'reject'.
export function useDecideInspection(inspectionId, decision) {
  return useInspectionChange((form) =>
    api(`/inspections/${inspectionId}/${decision}`, { method: 'POST', body: form }),
  );
}
