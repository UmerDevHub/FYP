import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, INSPECTION_STATUS } from '@v360/shared/constants';
import { CalendarClock, ClipboardList, FileText, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { AppointmentStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useMyAppointments } from './appointmentHooks.js';
import CancelAppointment from './CancelAppointment.jsx';

function describe(appointment) {
  if (appointment.type === APPOINTMENT_TYPE.TEST_DRIVE) {
    return `Test drive: ${appointment.vehicleYear} ${appointment.vehicleMake} ${appointment.vehicleModel}`;
  }
  return `Inspection of your ${appointment.carYear} ${appointment.carMake} ${appointment.carModel}`;
}

function AppointmentCard({ appointment }) {
  const isOpen =
    appointment.status === APPOINTMENT_STATUS.REQUESTED ||
    appointment.status === APPOINTMENT_STATUS.CONFIRMED;
  // FR-CUS-12: a customer cancels before the time. A started inspection keeps its booking.
  const canCancel =
    isOpen && !appointment.inspectionId && new Date(appointment.slotStart) > new Date();
  const isReportReady = appointment.inspectionStatus === INSPECTION_STATUS.APPROVED;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-heading text-[17px] font-bold text-petrol">
            {describe(appointment)}
          </h2>
          <AppointmentStatusBadge status={appointment.status} />
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
            {formatDateTime(appointment.slotStart)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            {appointment.branchName}
          </span>
        </p>
        {appointment.cancelReason && (
          <p className="mt-1.5 text-[13.5px] text-ink">Reason: {appointment.cancelReason}</p>
        )}
        {appointment.inspectionId && !isReportReady && (
          <p className="mt-1.5 text-[13.5px] text-muted">
            The inspection has started. The report appears here after the manager approves it.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {isReportReady && (
          <Link
            to={`/my-bookings/${appointment.id}/report`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-plate px-3.5 font-heading text-[13px] font-bold text-white hover:brightness-95"
          >
            <FileText aria-hidden="true" className="size-4" />
            Read the report
          </Link>
        )}
        {canCancel && <CancelAppointment appointment={appointment} needsReason={false} />}
      </div>
    </li>
  );
}

// FR-CUS-12: the test drives and the inspection bookings of the customer, also the finished ones.
export default function MyBookingsPage() {
  const bookings = useMyAppointments();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <title>My bookings | AK Motors</title>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
            My bookings
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            Your test drives and the inspections of your own car.
          </p>
        </div>
        <Link
          to="/book-inspection"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white hover:brightness-95"
        >
          <ClipboardList aria-hidden="true" className="size-4" />
          Book an inspection
        </Link>
      </div>

      <div className="mt-6">
        {bookings.isPending && <LoadingText>Loading your bookings.</LoadingText>}
        {bookings.isError && (
          <LoadError message={bookings.error.message} onRetry={bookings.refetch} />
        )}
        {bookings.isSuccess && bookings.data.length === 0 && (
          <EmptyState
            icon={CalendarClock}
            message="You have no bookings yet. Open a car and choose Book a test drive, or book an inspection of your own car."
          />
        )}
        {bookings.isSuccess && bookings.data.length > 0 && (
          <ul className="space-y-3">
            {bookings.data.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
