import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, ROLE } from '@v360/shared/constants';
import { CalendarClock, Check, CheckCheck, Phone } from 'lucide-react';
import { NavLink, useSearchParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { AppointmentStatusBadge } from '../../components/statusBadges.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import {
  useBranchAppointments,
  useCompleteAppointment,
  useConfirmAppointment,
} from './appointmentHooks.js';
import CancelAppointment from './CancelAppointment.jsx';
import WalkInDialog from './WalkInDialog.jsx';
import { TAB_LIST, tabClass } from '../../components/tabs.js';

const TABS = [
  { status: APPOINTMENT_STATUS.REQUESTED, label: 'Requested' },
  { status: APPOINTMENT_STATUS.CONFIRMED, label: 'Confirmed' },
  { status: '', label: 'All' },
];

function describe(appointment) {
  if (appointment.type === APPOINTMENT_TYPE.TEST_DRIVE) {
    return `Test drive: ${appointment.vehicleYear} ${appointment.vehicleMake} ${appointment.vehicleModel} (${appointment.vehiclePlate})`;
  }
  return `Inspection: ${appointment.carYear} ${appointment.carMake} ${appointment.carModel} (${appointment.carRegistrationNo})`;
}

function AppointmentRow({ appointment, canAct }) {
  const confirm = useConfirmAppointment();
  const complete = useCompleteAppointment();
  const isRequested = appointment.status === APPOINTMENT_STATUS.REQUESTED;
  const isConfirmed = appointment.status === APPOINTMENT_STATUS.CONFIRMED;
  const error = confirm.error ?? complete.error;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-heading text-[15.5px] font-bold text-petrol">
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
            <Phone aria-hidden="true" className="size-4 shrink-0" />
            {appointment.contactName}, {appointment.contactPhone}
          </span>
        </p>
        {appointment.cancelReason && (
          <p className="mt-1 text-[13px] text-ink">Reason: {appointment.cancelReason}</p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-[13px] font-semibold text-fail">
            {error.message}
          </p>
        )}
      </div>
      {canAct && (isRequested || isConfirmed) && (
        <div className="flex flex-wrap items-center gap-2">
          {isRequested && (
            <Button
              variant="accent"
              isBusy={confirm.isPending}
              onClick={() => confirm.mutate(appointment.id)}
              className="min-h-[36px] px-3.5 text-[13px]"
            >
              <Check aria-hidden="true" className="size-4 shrink-0" />
              <span>Confirm</span>
            </Button>
          )}
          {isConfirmed && (
            <Button
              variant="primary"
              isBusy={complete.isPending}
              onClick={() => complete.mutate(appointment.id)}
              className="min-h-[36px] px-3.5 text-[13px]"
            >
              <CheckCheck aria-hidden="true" className="size-4 shrink-0" />
              <span>Mark completed</span>
            </Button>
          )}
          {!appointment.inspectionId && <CancelAppointment appointment={appointment} needsReason />}
        </div>
      )}
    </li>
  );
}

// FR-SS-05 and UC-18: the test drives and the inspection bookings of the branch. Sales staff act;
// the manager reads.
export default function StaffAppointmentsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') ?? APPOINTMENT_STATUS.REQUESTED;
  const appointments = useBranchAppointments(status ? { status } : {});
  const canAct = user.role === ROLE.SALES_STAFF;

  return (
    <div>
      <title>Appointments | AK Motors</title>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
            Appointments
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            Test drives and own-car inspections of your branch.
          </p>
        </div>
        {canAct && <WalkInDialog />}
      </div>

      <nav aria-label="Appointment status" className={`mt-5 ${TAB_LIST}`}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.label}
            to={`/staff/appointments?status=${tab.status}`}
            aria-current={tab.status === status ? 'page' : undefined}
            className={tabClass(tab.status === status)}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5">
        {appointments.isPending && <LoadingText>Loading the appointments.</LoadingText>}
        {appointments.isError && (
          <LoadError message={appointments.error.message} onRetry={appointments.refetch} />
        )}
        {appointments.isSuccess && appointments.data.length === 0 && (
          <EmptyState icon={CalendarClock} message="No appointments here." />
        )}
        {appointments.isSuccess && appointments.data.length > 0 && (
          <ul className="space-y-3">
            {appointments.data.map((appointment) => (
              <AppointmentRow key={appointment.id} appointment={appointment} canAct={canAct} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
