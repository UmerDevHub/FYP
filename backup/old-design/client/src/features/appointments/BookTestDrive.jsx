import { zodResolver } from '@hookform/resolvers/zod';
import { ROLE } from '@v360/shared/constants';
import { testDriveSchema } from '@v360/shared/schemas';
import { AlertCircle, CalendarClock, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useRequestTestDrive } from './appointmentHooks.js';
import SlotPicker from './SlotPicker.jsx';

const BUTTON_CLASSES =
  'inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 text-[15px] font-semibold text-petrol transition-colors hover:border-petrol/30 hover:bg-petrol-tint/60 print:hidden';

// UC-11: a customer asks for a test drive from the page of a car. A visitor is asked to log in.
export default function BookTestDrive({ car }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [requested, setRequested] = useState(null);
  const requestTestDrive = useRequestTestDrive();
  const form = useForm({
    resolver: zodResolver(testDriveSchema),
    defaultValues: { vehicleId: car.id, date: '', slot: '' },
  });

  if (user && user.role !== ROLE.CUSTOMER) return null;
  if (!user) {
    return (
      <Link to="/login" className={`mt-3 ${BUTTON_CLASSES}`}>
        <CalendarClock aria-hidden="true" className="size-4" />
        Log in to book a test drive
      </Link>
    );
  }

  function closeDialog() {
    requestTestDrive.reset();
    setIsOpen(false);
  }

  function sendForm(values) {
    requestTestDrive.mutate(values, {
      onSuccess: () => {
        setRequested(values);
        setIsOpen(false);
        form.reset({ vehicleId: car.id, date: '', slot: '' });
      },
      onError: (error) => showServerFieldErrors(error, form.setError),
    });
  }

  return (
    <>
      {requested && (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-pass/30 bg-pass/10 px-3.5 py-2.5 text-[13.5px] font-semibold text-pass"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            Test drive requested for {requested.date} at {requested.slot}. We will confirm it. See{' '}
            <Link to="/my-bookings" className="underline">
              My bookings
            </Link>
            .
          </span>
        </p>
      )}
      <button type="button" onClick={() => setIsOpen(true)} className={`mt-3 ${BUTTON_CLASSES}`}>
        <CalendarClock aria-hidden="true" className="size-4" />
        Book a test drive
      </button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Book a test drive">
        <form onSubmit={form.handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p className="text-[14px] text-ink">
            {car.year} {car.make} {car.model} at {car.branchName}. The branch confirms your request.
          </p>
          <SlotPicker form={form} vehicleId={car.id} />
          {requestTestDrive.isError && !requestTestDrive.error.details && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{requestTestDrive.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="accent"
              isBusy={requestTestDrive.isPending}
              className="flex-1 sm:flex-none"
            >
              {requestTestDrive.isPending ? 'Sending…' : 'Request test drive'}
            </Button>
            <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
              Go back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
