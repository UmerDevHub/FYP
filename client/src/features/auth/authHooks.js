import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

export function useLogIn() {
  return useMutation({ mutationFn: (form) => api('/auth/login', { method: 'POST', body: form }) });
}

export function useRegister() {
  return useMutation({
    mutationFn: (form) => api('/auth/register', { method: 'POST', body: form }),
  });
}

// Shows the server's message under the field. Returns true if a field got one.
export function showServerFieldErrors(error, setError) {
  const fieldMessages = Object.entries(error.details ?? {});
  for (const [field, messages] of fieldMessages) {
    setError(field, { message: messages[0] });
  }
  return fieldMessages.length > 0;
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (form) => api('/auth/forgot-password', { method: 'POST', body: form }),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (form) => api('/auth/reset-password', { method: 'POST', body: form }),
  });
}
