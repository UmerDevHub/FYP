import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, ROLE } from '@v360/shared/constants';
import { useState } from 'react';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { MainCell } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import StatusList, { ALL_VIEW } from '../../components/staff/StatusList.jsx';
import { AppointmentStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime } from '../../lib/format.js';
import {
  useBranchAppointments,
  useCompleteAppointment,
  useConfirmAppointment,
} from './appointmentHooks.js';
import CancelAppointment from './CancelAppointment.jsx';
import WalkInDialog from './WalkInDialog.jsx';

const { REQUESTED, CONFIRMED, COMPLETED, CANCELLED } = APPOINTMENT_STATUS;

const VIEWS = [
  { id: REQUESTED, label: 'Requested', statuses: [REQUESTED] },
  { id: CONFIRMED, label: 'Confirmed', statuses: [CONFIRMED] },
  { id: COMPLETED, label: 'Completed', statuses: [COMPLETED] },
  { id: CANCELLED, label: 'Cancelled', statuses: [CANCELLED] },
  ALL_VIEW,
];

const isTestDrive = (item) => item.type === APPOINTMENT_TYPE.TEST_DRIVE;
const kindOf = (item) => (isTestDrive(item) ? 'Test drive' : 'Inspection');

function carOf(item) {
  if (isTestDrive(item)) {
    return {
      name: `${item.vehicleYear} ${item.vehicleMake} ${item.vehicleModel}`,
      plate: item.vehiclePlate,
    };
  }
  return {
    name: `${item.carYear} ${item.carMake} ${item.carModel}`,
    plate: item.carRegistrationNo,
  };
}

const SEARCH = {
  label: 'Search appointments',
  placeholder: 'Car, registration or customer',
  read: (item) =>
    `${kindOf(item)} ${carOf(item).name} ${carOf(item).plate} ${item.contactName} ${item.contactPhone}`,
};

const SORT_BY = {
  when: (item) => item.slotStart,
  kind: kindOf,
  car: (item) => carOf(item).name,
  customer: (item) => item.contactName,
  status: (item) => item.status,
};

const COLUMNS = [
  {
    key: 'when',
    label: 'Time',
    isMain: true,
    canSort: true,
    render: (item) => (
      <span className="font-medium text-petrol">{formatDateTime(item.slotStart)}</span>
    ),
  },
  { key: 'kind', label: 'Kind', canSort: true, render: kindOf },
  {
    key: 'car',
    label: 'Car',
    canSort: true,
    render: (item) => <MainCell detail={carOf(item).plate}>{carOf(item).name}</MainCell>,
  },
  {
    key: 'customer',
    label: 'Customer',
    canSort: true,
    render: (item) => <MainCell detail={item.contactPhone}>{item.contactName}</MainCell>,
  },
  {
    key: 'status',
    label: 'Status',
    canSort: true,
    render: (item) => (
      <>
        <AppointmentStatusBadge status={item.status} isStaff />
        {item.cancelReason && (
          <span className="block max-w-xs text-(length:--ws-note) text-muted">
            Reason: {item.cancelReason}
          </span>
        )}
      </>
    ),
  },
];

const isOpen = (item) => item.status === REQUESTED || item.status === CONFIRMED;

export default function StaffAppointmentsPage() {
  const { user } = useAuth();
  const appointments = useBranchAppointments();
  const confirm = useConfirmAppointment();
  const complete = useCompleteAppointment();
  const [message, setMessage] = useState(null);
  const canAct = user.role === ROLE.SALES_STAFF;
  const isBusy = confirm.isPending || complete.isPending;

  function renderActions(item) {
    if (!isOpen(item)) return null;
    const isRequested = item.status === REQUESTED;
    const step = isRequested ? confirm : complete;
    const label = isRequested ? 'Confirm' : 'Mark completed';
    const done = isRequested
      ? 'Appointment confirmed. The customer is told.'
      : 'Appointment marked completed.';
    const isThisOne = step.variables === item.id;
    return (
      <>
        <span className="inline-flex gap-2">
          <button
            type="button"
            aria-label={`${label}: ${item.contactName}, ${formatDateTime(item.slotStart)}`}
            disabled={isBusy}
            onClick={() => step.mutate(item.id, { onSuccess: () => setMessage(done) })}
            className="ws-button"
          >
            {step.isPending && isThisOne ? 'Saving…' : label}
          </button>
          {!item.inspectionId && (
            <CancelAppointment appointment={item} needsReason buttonClassName="ws-button" />
          )}
        </span>
        {step.isError && isThisOne && (
          <span
            role="alert"
            className="mt-1 block text-(length:--ws-note) whitespace-normal text-fail"
          >
            {step.error.message}
          </span>
        )}
      </>
    );
  }

  const actions = {
    key: 'actions',
    label: 'Actions',
    isActions: true,
    isBlank: (item) => !isOpen(item),
    render: renderActions,
  };

  return (
    <div>
      <title>Appointments | AK Motors</title>
      <PageHeader
        title="Appointments"
        text="Test drives, and inspections of customers’ own cars, at your branch."
        actions={canAct && <WalkInDialog onSaved={() => setMessage('Appointment saved.')} />}
      />
      <StatusList
        query={appointments}
        views={VIEWS}
        defaultView={REQUESTED}
        search={SEARCH}
        columns={canAct ? [...COLUMNS, actions] : COLUMNS}
        sortBy={SORT_BY}
        defaultSort={{ key: 'when', isDown: false }}
        noun={['appointment', 'appointments']}
        caption="Appointments of your branch"
        emptyMessages={{ [REQUESTED]: 'No appointment is waiting to be confirmed.' }}
      />
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
