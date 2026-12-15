import { Dialog } from '../feedback.jsx';
import { Button } from '../ui.jsx';

export function FormError({ error }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-control bg-fail/10 px-3.5 py-2.5 text-(length:--ws-text) font-medium text-fail"
    >
      {error.message}
    </p>
  );
}

export function FormActions({ children }) {
  return <div className="mt-1 flex flex-wrap justify-end gap-2">{children}</div>;
}

// Stays open with the reason when the server says no.
export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  isDanger = false,
  mutation,
  onConfirm,
  onClose,
}) {
  return (
    <Dialog isOpen onClose={onClose} title={title}>
      <div className="flex flex-col gap-4">
        <p>{text}</p>
        <FormError error={mutation.error} />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'accent'}
            isBusy={mutation.isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </FormActions>
      </div>
    </Dialog>
  );
}
