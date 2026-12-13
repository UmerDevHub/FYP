import { zodResolver } from '@hookform/resolvers/zod';
import { ROLE } from '@v360/shared/constants';
import { testDriveSchema } from '@v360/shared/schemas';
import { CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { Notice } from '../../components/site/parts.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useRequestTestDrive } from './appointmentHooks.js';
import SlotPicker from './SlotPicker.jsx';

// Opens the test drive form. A visitor is asked to log in first, staff see no button.
export function TestDriveButton({ onOpen, className = '' }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user && user.role !== ROLE.CUSTOMER) return null;
  const content = (
    <>
      <CalendarClock aria-hidden="true" className="size-5 shrink-0" />
      Book a Test Drive
    </>
  );
  if (!user) {
    return (
      <Link to="/login" state={{ returnTo: location.pathname }} className={`site-btn ${className}`}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onOpen} className={`site-btn ${className}`}>
      {content}
    </button>
  );
}

// UC-11: a customer asks for a test drive from the page of a car.
export function TestDriveDialog({ car, isOpen, onClose }) {
  const [requested, setRequested] = useState(null);
  const requestTestDrive = useRequestTestDrive();
  const form = useForm({
    resolver: zodResolver(testDriveSchema),
    defaultValues: { vehicleId: car.id, date: '', slot: '' },
  });

  function handleClose() {
    requestTestDrive.reset();
    setRequested(null);
    onClose();
  }

  function sendForm(values) {
    requestTestDrive.mutate(values, {
      onSuccess: () => {
        setRequested(values);
        form.reset({ vehicleId: car.id, date: '', slot: '' });
      },
      onError: (error) => showServerFieldErrors(error, form.setError),
    });
  }

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Book a Test Drive">
      {requested ? (
        <div className="space-y-4">
          <Notice tone="pass">
            Test drive requested for {requested.date} at {requested.slot}. The branch will confirm
            it.
          </Notice>
          <Link to="/my-bookings" className="site-btn site-btn-accent w-full">
            See My Bookings
          </Link>
        </div>
      ) : (
        <form onSubmit={form.handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p>
            {car.make} {car.model} {car.year} at {car.branchName}, {car.branchCity}. The branch
            confirms your request.
          </p>
          <SlotPicker form={form} vehicleId={car.id} />
          {requestTestDrive.isError && !requestTestDrive.error.details && (
            <Notice>{requestTestDrive.error.message}</Notice>
          )}
          <button
            type="submit"
            disabled={requestTestDrive.isPending}
            className="site-btn site-btn-accent"
          >
            {requestTestDrive.isPending ? 'Sending…' : 'Request Test Drive'}
          </button>
        </form>
      )}
    </Dialog>
  );
}
