import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { EmptyState, Toast } from '../../components/feedback.jsx';
import { getVehicleStatusLabel, VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Select, Spinner } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDate, formatPrice } from '../../lib/format.js';
import { useStaffVehicles } from './vehicleHooks.js';

// The statuses a car can have in the 35%. Selling a car comes later.
const FILTER_STATUSES = [
  VEHICLE_STATUS.RECEIVED,
  VEHICLE_STATUS.UNDER_INSPECTION,
  VEHICLE_STATUS.RECONDITIONING,
  VEHICLE_STATUS.READY_FOR_SALE,
  VEHICLE_STATUS.REJECTED,
];

const STATUS_OPTIONS = [{ value: '', label: 'Every status' }];
for (const status of FILTER_STATUSES) {
  STATUS_OPTIONS.push({ value: status, label: getVehicleStatusLabel(status) });
}

const CELL = 'px-3 py-3 text-left';

const LINK = 'inline-flex min-h-target items-center font-semibold text-petrol underline';

function VehicleTable({ vehicles }) {
  const { user } = useAuth();
  const isManager = user.role === ROLE.BRANCH_MANAGER;

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-y border-line">
        <thead className="bg-petrol-tint">
          <tr>
            <th className={CELL}>Plate</th>
            <th className={CELL}>Car</th>
            <th className={CELL}>Status</th>
            <th className={CELL}>Selling price</th>
            <th className={CELL}>Received</th>
            {isManager && <th className={CELL}>Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td className={CELL}>
                <PlateBadge registrationNumber={vehicle.registrationNo} />
              </td>
              <td className={CELL}>
                <Link to={`/staff/vehicles/${vehicle.id}`} className={LINK}>
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </Link>
              </td>
              <td className={CELL}>
                <VehicleStatusBadge status={vehicle.status} />
              </td>
              <td className={CELL}>{formatPrice(vehicle.sellingPrice) || 'Not set'}</td>
              <td className={CELL}>{formatDate(vehicle.receivedAt)}</td>
              {isManager && (
                <td className={CELL}>
                  {vehicle.status === VEHICLE_STATUS.RECONDITIONING && (
                    <Link to={`/staff/vehicles/${vehicle.id}/repairs`} className={LINK}>
                      Repairs
                    </Link>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// FR-BM-06: the cars of the user's own branch. The chosen status stays in the address.
export default function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const vehicles = useStaffVehicles(status);
  // The repairs page sends a message here after the work is complete.
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message);

  let emptyMessage = 'No cars at your branch yet. Record an arrival to add the first one.';
  if (status) {
    emptyMessage = 'No cars have this status. Choose another status.';
  }

  function chooseStatus(event) {
    if (event.target.value) {
      setSearchParams({ status: event.target.value });
    } else {
      setSearchParams({});
    }
  }

  return (
    <div>
      <h1 className="text-title">Cars</h1>
      <div className="mt-4 max-w-md">
        <Select label="Status" options={STATUS_OPTIONS} value={status} onChange={chooseStatus} />
      </div>
      {vehicles.isPending && (
        <p className="mt-6 flex items-center gap-2 text-muted" role="status">
          <Spinner /> Loading the cars.
        </p>
      )}
      {vehicles.isError && (
        <p role="alert" className="mt-6 font-semibold text-fail">
          We could not load the cars. Reload the page to try again.
        </p>
      )}
      {vehicles.isSuccess && vehicles.data.length === 0 && <EmptyState message={emptyMessage} />}
      {vehicles.isSuccess && vehicles.data.length > 0 && <VehicleTable vehicles={vehicles.data} />}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
