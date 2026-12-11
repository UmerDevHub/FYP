import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, ROLE } from '@v360/shared/constants';
import { AlertCircle, CarFront } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useBranchAppointments } from '../appointments/appointmentHooks.js';
import { useStartInspection } from './inspectionHooks.js';

// FR-INS-01: confirmed bookings of the own car of a customer that wait for an inspector.
export default function OwnCarsWaiting() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const bookings = useBranchAppointments({
    status: APPOINTMENT_STATUS.CONFIRMED,
    type: APPOINTMENT_TYPE.INSPECTION,
  });
  const startInspection = useStartInspection();

  if (bookings.isPending || bookings.isError) return null;
  const waiting = bookings.data.filter((booking) => !booking.inspectionId);
  if (waiting.length === 0) return null;

  function start(appointmentId) {
    startInspection.mutate(
      { appointmentId },
      { onSuccess: (answer) => navigate(`/staff/inspections/${answer.data.id}`) },
    );
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
        <CarFront aria-hidden="true" className="size-5 shrink-0 text-petrol" />
        <h2 className="font-heading text-[16px] font-bold text-petrol">
          Customer cars booked for an inspection ({waiting.length})
        </h2>
      </div>
      {startInspection.isError && (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail sm:mx-5"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{startInspection.error.message}</span>
        </div>
      )}
      <ul className="divide-y divide-line">
        {waiting.map((booking) => (
          <li
            key={booking.id}
            className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-heading text-[15px] font-bold text-petrol">
                {booking.carYear} {booking.carMake} {booking.carModel} ({booking.carRegistrationNo})
              </span>
              <span className="text-[13.5px] text-muted">
                {booking.contactName}, {formatDateTime(booking.slotStart)}
              </span>
            </div>
            {user.role === ROLE.SALES_STAFF && (
              <Button
                variant="accent"
                isBusy={startInspection.isPending}
                onClick={() => start(booking.id)}
                className="min-h-[36px] w-full px-3.5 text-[13px] sm:w-auto"
              >
                Start inspection
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
