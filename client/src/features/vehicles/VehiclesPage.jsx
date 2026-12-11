import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { CarFront, Search } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import Table from '../../components/Table.jsx';
import TextLink from '../../components/TextLink.jsx';
import LoadError from '../../components/LoadError.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { EmptyState, Toast } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Select } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDate, formatPrice } from '../../lib/format.js';
import { STATUS_OPTIONS } from './statusOptions.js';
import { useStaffVehicles } from './vehicleHooks.js';

const SKELETON_ROWS = [1, 2, 3, 4, 5];

function VehiclesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the cars"
      className="mt-6 overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the cars.</span>
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center gap-4 py-2">
            <div className="h-7 w-24 shrink-0 animate-pulse rounded-lg bg-paper" />
            <div className="h-4 flex-1 animate-pulse rounded-lg bg-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}

function VehicleTable({ vehicles }) {
  const { user } = useAuth();
  const isManager = user.role === ROLE.BRANCH_MANAGER;

  return (
    <Table
      head={
        <>
          <th>Plate</th>
          <th>Car</th>
          <th>Status</th>
          <th>Selling price</th>
          <th>Received</th>
          {isManager && <th>Action</th>}
        </>
      }
    >
      {vehicles.map((vehicle) => {
        const hasRepairs = vehicle.status === VEHICLE_STATUS.RECONDITIONING;
        return (
          <tr key={vehicle.id}>
            <td className="pr-32 md:pr-4">
              <PlateBadge registrationNumber={vehicle.registrationNo} />
            </td>
            <td className="mt-1 md:mt-0">
              <TextLink to={`/staff/vehicles/${vehicle.id}`}>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </TextLink>
            </td>
            <td className="absolute top-4 right-4 md:static">
              <VehicleStatusBadge status={vehicle.status} />
              {vehicle.isExistingStock && (
                <span className="ml-2 text-[12px] font-medium text-muted">Existing stock</span>
              )}
            </td>
            <td className="text-[13.5px] md:text-[14px]">
              <span className="text-[12px] font-medium text-muted md:hidden">Selling price: </span>
              <span className="font-medium text-ink">
                {formatPrice(vehicle.sellingPrice) || 'Not set'}
              </span>
            </td>
            <td className="text-[13.5px] text-muted md:text-[14px] md:text-ink">
              <span className="text-[12px] font-medium text-muted md:hidden">Received: </span>
              <span>{formatDate(vehicle.receivedAt)}</span>
            </td>
            {isManager && (
              <td
                className={
                  hasRepairs
                    ? 'mt-2.5 border-t border-line/70 pt-2.5 md:mt-0 md:border-t-0 md:pt-3.5'
                    : 'py-0 md:py-3.5'
                }
              >
                {hasRepairs ? (
                  <TextLink to={`/staff/vehicles/${vehicle.id}/repairs`}>Repairs</TextLink>
                ) : (
                  <span className="hidden text-muted md:inline">—</span>
                )}
              </td>
            )}
          </tr>
        );
      })}
    </Table>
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
      <title>Cars | AK Motors</title>
      <div>
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Cars
        </h1>
        <p className="mt-1 text-[14px] text-muted">The cars at your branch.</p>
      </div>
      <div className="mt-5 flex">
        <Select
          label="Status"
          hideLabel
          wrapperClassName="w-full sm:w-56"
          options={STATUS_OPTIONS}
          value={status}
          onChange={chooseStatus}
        />
      </div>
      {vehicles.isPending && <VehiclesSkeleton />}
      {vehicles.isError && (
        <LoadError message="We could not load the cars." onRetry={vehicles.refetch} />
      )}
      {vehicles.isSuccess && vehicles.data.length === 0 && (
        <EmptyState icon={status ? Search : CarFront} message={emptyMessage} />
      )}
      {vehicles.isSuccess && vehicles.data.length > 0 && <VehicleTable vehicles={vehicles.data} />}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
