import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, INSPECTION_STATUS } from '@v360/shared/constants';
import { CalendarClock, ClipboardCheck, KeyRound, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyBox } from '../../components/site/parts.jsx';
import { AppointmentStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime } from '../../lib/format.js';
import { AccountHeading } from '../account/MyAccountShell.jsx';
import { useMyAppointments } from './appointmentHooks.js';
import CancelAppointment from './CancelAppointment.jsx';

function describe(appointment) {
  if (appointment.type === APPOINTMENT_TYPE.TEST_DRIVE) {
    return `Test Drive: ${appointment.vehicleMake} ${appointment.vehicleModel} ${appointment.vehicleYear}`;
  }
  return `Inspection: ${appointment.carMake} ${appointment.carModel} ${appointment.carYear}`;
}

function BookingRow({ appointment }) {
  const isOpen =
    appointment.status === APPOINTMENT_STATUS.REQUESTED ||
    appointment.status === APPOINTMENT_STATUS.CONFIRMED;
  // FR-CUS-12: a customer cancels before the time. A started inspection keeps its booking.
  const canCancel =
    isOpen && !appointment.inspectionId && new Date(appointment.slotStart) > new Date();
  const isReportReady = appointment.inspectionStatus === INSPECTION_STATUS.APPROVED;
  const Icon = appointment.type === APPOINTMENT_TYPE.TEST_DRIVE ? KeyRound : ClipboardCheck;

  return (
    <li className="site-box flex items-center gap-5 px-5 py-5 max-sm:flex-col max-sm:items-stretch max-sm:gap-3 max-sm:px-4">
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-plate-tint text-plate max-sm:hidden"
      >
        <Icon className="size-7" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-heading text-[16px] leading-[22px]">{describe(appointment)}</h2>
          <AppointmentStatusBadge status={appointment.status} />
        </div>
        <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden="true" className="size-4 shrink-0 text-muted" />
            {formatDateTime(appointment.slotStart)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-muted" />
            {appointment.branchName}
          </span>
        </p>
        {appointment.cancelReason && <p className="mt-1.5">Reason: {appointment.cancelReason}</p>}
        {appointment.inspectionId && !isReportReady && (
          <p className="mt-1.5 text-muted">
            The inspection has started. The report appears here after the manager approves it.
          </p>
        )}
      </div>
      {(isReportReady || canCancel) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isReportReady && (
            <Link
              to={`/my-bookings/${appointment.id}/report`}
              className="site-btn site-btn-accent min-h-9 px-3.5 text-[14px] max-sm:w-full"
            >
              View Inspection Report
            </Link>
          )}
          {canCancel && <CancelAppointment appointment={appointment} needsReason={false} />}
        </div>
      )}
    </li>
  );
}

// FR-CUS-12: the test drives and the inspection bookings of the customer, also the finished ones.
export default function MyBookingsPage() {
  const bookings = useMyAppointments();

  return (
    <>
      <title>My bookings | AK Motors</title>
      <AccountHeading title="My Bookings">
        <Link to="/book-inspection" className="site-btn site-btn-accent min-h-9 text-[14px]">
          Schedule Inspection
        </Link>
      </AccountHeading>

      {bookings.isPending && <LoadingText>Loading your bookings.</LoadingText>}
      {bookings.isError && (
        <EmptyBox message="We could not load your bookings.">
          <button
            type="button"
            onClick={() => bookings.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        </EmptyBox>
      )}
      {bookings.data?.length === 0 && <EmptyBox message="No bookings found." />}
      {bookings.data?.length > 0 && (
        <ul className="space-y-5 max-sm:space-y-3">
          {bookings.data.map((appointment) => (
            <BookingRow key={appointment.id} appointment={appointment} />
          ))}
        </ul>
      )}
    </>
  );
}
