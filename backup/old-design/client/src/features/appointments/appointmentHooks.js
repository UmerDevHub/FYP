import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, fetchFile } from '../../lib/api.js';
import { saveFile } from '../../lib/saveFile.js';

// The slots of one day for one car (test drive) or one branch (inspection). Only asks when the
// date and the car or branch are known.
export function useFreeSlots(date, { vehicleId, branchId }) {
  const query = vehicleId ? `vehicleId=${vehicleId}` : `branchId=${branchId}`;
  return useQuery({
    queryKey: ['appointments', 'slots', date, vehicleId, branchId],
    queryFn: () => api(`/appointments/slots?date=${date}&${query}`).then((answer) => answer.data),
    enabled: Boolean(date) && Boolean(vehicleId || branchId),
  });
}

export function useMyAppointments() {
  return useQuery({
    queryKey: ['appointments', 'mine'],
    queryFn: () => api('/appointments/mine').then((answer) => answer.data),
  });
}

// status and type are optional, for example { status: 'requested' }.
export function useBranchAppointments(filters = {}) {
  const text = new URLSearchParams(filters).toString();
  return useQuery({
    queryKey: ['appointments', 'branch', text],
    queryFn: () => api(`/appointments?${text}`).then((answer) => answer.data),
  });
}

// After any change, every list of appointments is loaded again.
function useAppointmentChange(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appointments'] }),
  });
}

export function useRequestTestDrive() {
  return useAppointmentChange((form) =>
    api('/appointments/test-drives', { method: 'POST', body: form }),
  );
}

export function useRequestInspection() {
  return useAppointmentChange((form) =>
    api('/appointments/inspections', { method: 'POST', body: form }),
  );
}

export function useCancelAppointment(appointmentId) {
  return useAppointmentChange((form) =>
    api(`/appointments/${appointmentId}/cancel`, { method: 'POST', body: form }),
  );
}

export function useConfirmAppointment() {
  return useAppointmentChange((appointmentId) =>
    api(`/appointments/${appointmentId}/confirm`, { method: 'POST' }),
  );
}

export function useCompleteAppointment() {
  return useAppointmentChange((appointmentId) =>
    api(`/appointments/${appointmentId}/complete`, { method: 'POST' }),
  );
}

export function useCreateWalkIn() {
  return useAppointmentChange((form) =>
    api('/appointments/walk-in', { method: 'POST', body: form }),
  );
}

// FR-CUS-10: the released report of the own car.
export function useOwnCarReport(appointmentId) {
  return useQuery({
    queryKey: ['appointments', 'report', appointmentId],
    queryFn: () => api(`/appointments/${appointmentId}/inspection-report`).then((a) => a.data),
  });
}

export function useDownloadOwnCarReport(appointmentId) {
  return useMutation({
    mutationFn: async () => {
      const file = await fetchFile(`/appointments/${appointmentId}/inspection-report/pdf`);
      saveFile(file, `inspection-booking-${appointmentId}.pdf`);
    },
  });
}
