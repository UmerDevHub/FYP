import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, fetchFile, uploadWithProgress } from '../../lib/api.js';

export function useDocuments(vehicleId) {
  return useQuery({
    queryKey: ['documents', vehicleId],
    queryFn: () => api(`/vehicles/${vehicleId}/documents`).then((answer) => answer.data),
  });
}

// The server answers with the new list of documents.
function useDocumentChange(vehicleId, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (answer) => queryClient.setQueryData(['documents', vehicleId], answer.data),
  });
}

export function useUploadDocument(vehicleId, docType) {
  return useDocumentChange(vehicleId, ({ file, onProgress }) => {
    const formData = new FormData();
    formData.append('docType', docType);
    formData.append('photo', file);
    return uploadWithProgress(`/vehicles/${vehicleId}/documents`, formData, onProgress);
  });
}

export function useMarkDocument(vehicleId) {
  return useDocumentChange(vehicleId, ({ id, isVerified }) =>
    api(`/vehicles/${vehicleId}/documents/${id}`, { method: 'PATCH', body: { isVerified } }),
  );
}

// A document is private, so it is asked for with the login and shown from the browser's memory.
export function useOpenDocument(vehicleId) {
  return useMutation({
    mutationFn: (documentId) => fetchFile(`/vehicles/${vehicleId}/documents/${documentId}/file`),
  });
}

export function useAcquisitionCost(vehicleId) {
  return useQuery({
    queryKey: ['repairs', vehicleId, 'cost'],
    queryFn: () => api(`/vehicles/${vehicleId}/repairs/cost`).then((answer) => answer.data),
  });
}
