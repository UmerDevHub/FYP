import { VEHICLE_STATUS } from '@v360/shared/constants';
import { useParams } from 'react-router';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Spinner } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatAmount, formatDate } from '../../lib/format.js';
import CompleteRepairs from './CompleteRepairs.jsx';
import RepairForm from './RepairForm.jsx';
import { useRepairs } from './repairHooks.js';
import { useStaffVehicle } from './vehicleHooks.js';

const CELL = 'px-3 py-3 text-left';

// The total comes from the server as text. The browser never adds money.
function RepairTable({ items, total }) {
  if (items.length === 0) {
    return <p className="mt-4 text-muted">No repair costs yet.</p>;
  }
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-y border-line">
        <thead className="bg-petrol-tint">
          <tr>
            <th className={CELL}>Work</th>
            <th className={CELL}>Vendor</th>
            <th className={CELL}>Date</th>
            <th className={CELL}>Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => (
            <tr key={item.id}>
              <td className={CELL}>{item.description}</td>
              <td className={CELL}>{item.vendor}</td>
              <td className={CELL}>{formatDate(item.incurredOn)}</td>
              <td className={CELL}>{formatAmount(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 px-3 text-card font-bold">Total: {formatAmount(total)}</p>
    </div>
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
    return (
      <p className="flex items-center gap-2 text-muted" role="status">
        <Spinner /> Loading the repairs.
      </p>
    );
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
