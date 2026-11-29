import { VEHICLE_STATUS } from '@v360/shared/constants';
import { useParams } from 'react-router';
import Table from '../../components/Table.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatAmount, formatDate } from '../../lib/format.js';
import CompleteRepairs from './CompleteRepairs.jsx';
import RepairForm from './RepairForm.jsx';
import { useRepairs } from './repairHooks.js';
import { useStaffVehicle } from './vehicleHooks.js';

// The total comes from the server as text. The browser never adds money.
function RepairTable({ items, total }) {
  if (items.length === 0) {
    return <p className="mt-4 text-muted">No repair costs yet.</p>;
  }
  return (
    <>
      <Table
        head={
          <>
            <th>Work</th>
            <th>Vendor</th>
            <th>Date</th>
            <th>Amount</th>
          </>
        }
      >
        {items.map((item) => (
          <tr key={item.id}>
            <td>{item.description}</td>
            <td>{item.vendor}</td>
            <td>{formatDate(item.incurredOn)}</td>
            <td>{formatAmount(item.amount)}</td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 px-3 text-card font-bold">Total: {formatAmount(total)}</p>
    </>
  );
}

// UC-27: the branch manager records repair costs and marks the work complete.
export default function RepairsPage() {
  const { vehicleId } = useParams();
  const vehicleQuery = useStaffVehicle(vehicleId);
  const repairsQuery = useRepairs(vehicleId);
  const error = vehicleQuery.error ?? repairsQuery.error;

  if (error) {
    return (
      <p role="alert" className="font-semibold text-fail">
        {error.message}
      </p>
    );
  }
  if (vehicleQuery.isPending || repairsQuery.isPending) {
    return <LoadingText>Loading the repairs.</LoadingText>;
  }

  const vehicle = vehicleQuery.data;
  const { items, total } = repairsQuery.data;
  const isInRepair = vehicle.status === VEHICLE_STATUS.RECONDITIONING;

  return (
    <div className="max-w-3xl">
      <h1 className="text-title">
        Repairs of the {vehicle.year} {vehicle.make} {vehicle.model}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PlateBadge registrationNumber={vehicle.registrationNo} />
        <VehicleStatusBadge status={vehicle.status} />
      </div>
      {isInRepair && <RepairForm vehicleId={vehicle.id} />}
      <section className="mt-8">
        <h2 className="text-section">Repair costs</h2>
        <RepairTable items={items} total={total} />
      </section>
      {isInRepair && <CompleteRepairs vehicleId={vehicle.id} hasItems={items.length > 0} />}
    </div>
  );
}
