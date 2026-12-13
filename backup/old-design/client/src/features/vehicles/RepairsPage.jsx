import { VEHICLE_STATUS } from '@v360/shared/constants';
import { ArrowLeft, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import Table from '../../components/Table.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatAmount, formatDate } from '../../lib/format.js';
import CompleteRepairs from './CompleteRepairs.jsx';
import RepairForm from './RepairForm.jsx';
import { useRepairs } from './repairHooks.js';
import { useStaffVehicle } from './vehicleHooks.js';

function RepairsSkeleton() {
  return (
    <div role="status" aria-label="Loading the repairs" className="max-w-5xl space-y-5">
      <span className="sr-only">Loading the repairs.</span>
      <div className="space-y-2">
        <div className="h-8 w-72 animate-pulse rounded-lg bg-line/60" />
        <div className="h-7 w-48 animate-pulse rounded-lg bg-line/40" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-white p-5" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-white p-5" />
      </div>
    </div>
  );
}

// The total comes from the server as text. The browser never adds money.
function RepairTable({ items, total }) {
  if (items.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-paper/45 px-4 py-12 text-center">
        <Wrench aria-hidden="true" className="size-10 text-muted/45" />
        <p className="text-[14.5px] font-semibold text-muted">No repair costs yet.</p>
      </div>
    );
  }
  return (
    <>
      <Table
        head={
          <>
            <th>Work</th>
            <th>Vendor</th>
            <th>Date</th>
            <th className="text-right">Amount</th>
          </>
        }
      >
        {items.map((item) => (
          <tr key={item.id}>
            <td className="font-semibold text-petrol md:font-medium md:text-ink">
              {item.description}
            </td>
            <td className="text-[13.5px] text-muted md:text-[14px] md:text-ink">{item.vendor}</td>
            <td className="text-[13.5px] text-muted md:text-[14px] md:text-ink">
              {formatDate(item.incurredOn)}
            </td>
            <td className="font-semibold text-ink md:text-right">{formatAmount(item.amount)}</td>
          </tr>
        ))}
      </Table>
      <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-plate-tint px-4 py-3 text-petrol">
        <span className="font-heading text-[15px] font-bold">Total repair cost</span>
        <span className="font-heading text-[20px] font-extrabold">{formatAmount(total)}</span>
      </div>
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
      <LoadError
        message={error.message}
        onRetry={() => {
          vehicleQuery.refetch();
          repairsQuery.refetch();
        }}
      />
    );
  }
  if (vehicleQuery.isPending || repairsQuery.isPending) {
    return <RepairsSkeleton />;
  }

  const vehicle = vehicleQuery.data;
  const { items, total } = repairsQuery.data;
  const isInRepair = vehicle.status === VEHICLE_STATUS.RECONDITIONING;

  return (
    <div>
      <title>{`Repairs: ${vehicle.year} ${vehicle.make} ${vehicle.model} | AK Motors`}</title>
      <Link
        to="/staff/vehicles"
        className="inline-flex min-h-target items-center gap-1.5 text-[13.5px] font-semibold text-petrol hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>Back to cars</span>
      </Link>

      <div className="mt-1">
        <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
          Repairs of the {vehicle.year} {vehicle.make} {vehicle.model}
        </h1>
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <PlateBadge registrationNumber={vehicle.registrationNo} />
          <VehicleStatusBadge status={vehicle.status} />
        </div>
      </div>

      <div className={`mt-6 grid items-start gap-5 ${isInRepair ? 'lg:grid-cols-[3fr_2fr]' : ''}`}>
        <section className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
            Repair costs
          </h2>
          <RepairTable items={items} total={total} />
        </section>
        {isInRepair && <RepairForm vehicleId={vehicle.id} />}
      </div>

      {isInRepair && <CompleteRepairs vehicleId={vehicle.id} hasItems={items.length > 0} />}
    </div>
  );
}
