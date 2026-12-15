import { zodResolver } from '@hookform/resolvers/zod';
import { cancelAppointmentSchema } from '@v360/shared/schemas';
import { AlertCircle, Ban } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Textarea } from '../../components/ui.jsx';
import { useCancelAppointment } from './appointmentHooks.js';

// A customer cancels without a reason. Sales staff must write one, which the customer reads.
// buttonClassName: a plain button with that look, for a staff table row.
export default function CancelAppointment({ appointment, needsReason, buttonClassName }) {
  const [isOpen, setIsOpen] = useState(false);
  const cancelAppointment = useCancelAppointment(appointment.id);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(cancelAppointmentSchema), defaultValues: { reason: '' } });

  function closeDialog() {
    cancelAppointment.reset();
    reset();
    setIsOpen(false);
  }

  function sendForm(form) {
    if (needsReason && !form.reason) {
      setError('reason', { message: 'Write the reason for the cancellation.' });
      return;
    }
    cancelAppointment.mutate(form, { onSuccess: closeDialog });
  }

  return (
    <>
      {buttonClassName ? (
        <button
          type="button"
          aria-label={`Cancel the appointment of ${appointment.contactName}`}
          onClick={() => setIsOpen(true)}
          className={buttonClassName}
        >
          Cancel
        </button>
      ) : (
        <Button
          variant="secondary"
          onClick={() => setIsOpen(true)}
          className="min-h-[36px] border-fail/35 px-3.5 text-[13px] text-fail hover:bg-fail/10"
        >
          <Ban aria-hidden="true" className="size-4 shrink-0" />
          <span>Cancel</span>
        </Button>
      )}
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Cancel this appointment?">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          {needsReason ? (
            <Textarea
              label="Reason"
              hint="The customer reads this."
              error={errors.reason?.message}
              {...register('reason')}
            />
          ) : (
            <p className="text-[14px] text-ink">The slot becomes free for other customers.</p>
          )}
          {cancelAppointment.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{cancelAppointment.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="danger" isBusy={cancelAppointment.isPending}>
              Cancel appointment
            </Button>
            <Button variant="secondary" onClick={closeDialog}>
              Go back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
