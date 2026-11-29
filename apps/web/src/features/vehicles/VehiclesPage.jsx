import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import Table from '../../components/Table.jsx';
import TextLink from '../../components/TextLink.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { EmptyState, Toast } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Select } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDate, formatPrice } from '../../lib/format.js';
import { STATUS_OPTIONS } from './statusOptions.js';
import { useStaffVehicles } from './vehicleHooks.js';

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
      {vehicles.map((vehicle) => (
        <tr key={vehicle.id}>
          <td>
            <PlateBadge registrationNumber={vehicle.registrationNo} />
          </td>
          <td>
            <TextLink to={`/staff/vehicles/${vehicle.id}`}>
              {vehicle.year} {vehicle.make} {vehicle.model}
            </TextLink>
          </td>
          <td>
            <VehicleStatusBadge status={vehicle.status} />
          </td>
          <td>{formatPrice(vehicle.sellingPrice) || 'Not set'}</td>
          <td>{formatDate(vehicle.receivedAt)}</td>
          {isManager && (
            <td>
              {vehicle.status === VEHICLE_STATUS.RECONDITIONING && (
                <TextLink to={`/staff/vehicles/${vehicle.id}/repairs`}>Repairs</TextLink>
              )}
            </td>
          )}
        </tr>
      ))}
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
      <h1 className="text-title">Cars</h1>
      <div className="mt-4 max-w-md">
        <Select label="Status" options={STATUS_OPTIONS} value={status} onChange={chooseStatus} />
      </div>
      {vehicles.isPending && <LoadingText>Loading the cars.</LoadingText>}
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
