import { APPOINTMENT_STATUS, APPOINTMENT_TYPE, ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { CalendarCheckIcon, PackageIcon } from '@phosphor-icons/react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import Section from '../../components/staff/Section.jsx';
import { formatDateTime } from '../../lib/format.js';
import { shortDate } from '../../lib/shortFormat.js';
import { useBranchAppointments } from '../appointments/appointmentHooks.js';
import { vehicleName } from '../vehicles/stock.js';
import { useBranchVehicles, useStartInspection } from './inspectionHooks.js';

// rows: [{ key, name, detail, body }]; body is what the server needs to start the inspection.
function WaitingSection({ title, text, Icon, rows }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const startInspection = useStartInspection();
  if (rows.length === 0) return null;

  function start(body) {
    startInspection.mutate(body, {
      onSuccess: (answer) => navigate(`/staff/inspections/${answer.data.id}`),
    });
  }

  return (
    <Section title={`${title} (${rows.length})`} text={text} Icon={Icon} tone="warn" isFlush>
      {startInspection.isError && (
        <p
          role="alert"
          className="border-b border-line px-5 py-2.5 text-(length:--ws-note) text-fail"
        >
          {startInspection.error.message}
        </p>
      )}
      <ul className="ws-rows">
        {rows.map((row) => (
          <li key={row.key} className="flex min-h-13 items-center justify-between gap-4 px-5 py-2">
            <div className="min-w-0">
              <p className="font-medium text-petrol">{row.name}</p>
              <p className="text-(length:--ws-note) text-muted">{row.detail}</p>
            </div>
            {user.role === ROLE.SALES_STAFF && (
              <button
                type="button"
                aria-label={`Start the inspection of ${row.name}`}
                disabled={startInspection.isPending}
                onClick={() => start(row.body)}
                className="ws-button"
              >
                {startInspection.variables === row.body && startInspection.isPending
                  ? 'Starting…'
                  : 'Start inspection'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function describeWaiting(vehicle) {
  let detail = `${vehicle.registrationNo}, received ${shortDate(vehicle.receivedAt)}`;
  if (vehicle.isExistingStock) {
    detail += ', existing stock';
  }
  return detail;
}

export default function WaitingCars() {
  const received = useBranchVehicles(VEHICLE_STATUS.RECEIVED);
  const bookings = useBranchAppointments({
    status: APPOINTMENT_STATUS.CONFIRMED,
    type: APPOINTMENT_TYPE.INSPECTION,
  });

  // Existing stock is here too: it can be inspected, or the manager can confirm it without a report.
  let vehicles = [];
  if (received.data) {
    vehicles = received.data;
  }
  const ownCars = (bookings.data ?? []).filter((booking) => !booking.inspectionId);
  if (vehicles.length + ownCars.length === 0) return null;

  return (
    <div className="mb-5 flex flex-col gap-5">
      <WaitingSection
        title="Vehicles waiting for an inspection"
        Icon={PackageIcon}
        text="Received at your branch, not inspected yet"
        rows={vehicles.map((vehicle) => ({
          key: vehicle.id,
          name: vehicleName(vehicle),
          detail: describeWaiting(vehicle),
          body: { vehicleId: vehicle.id },
        }))}
      />
      <WaitingSection
        title="Customers’ own cars"
        Icon={CalendarCheckIcon}
        text="Booked and confirmed for an inspection"
        rows={ownCars.map((booking) => ({
          key: booking.id,
          name: `${booking.carYear} ${booking.carMake} ${booking.carModel}`,
          detail: `${booking.carRegistrationNo}, ${booking.contactName}, ${formatDateTime(booking.slotStart)}`,
          body: { appointmentId: booking.id },
        }))}
      />
    </div>
  );
}
