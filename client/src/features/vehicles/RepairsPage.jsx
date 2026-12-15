import { VEHICLE_STATUS } from '@v360/shared/constants';
import { useParams } from 'react-router';
import DataTable, {
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import PageHeader, { Facts } from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { formatAmount, formatDate } from '../../lib/format.js';
import CompleteRepairs from './CompleteRepairs.jsx';
import RepairForm from './RepairForm.jsx';
import { useRepairs } from './repairHooks.js';
import { vehicleName } from './stock.js';
import { useStaffVehicle } from './vehicleHooks.js';

const COLUMNS = [
  {
    key: 'work',
    label: 'Work',
    isMain: true,
    render: (item) => <span className="text-petrol">{item.description}</span>,
  },
  { key: 'vendor', label: 'Vendor', render: (item) => item.vendor },
  { key: 'date', label: 'Date', render: (item) => formatDate(item.incurredOn) },
  { key: 'amount', label: 'Amount', isNumber: true, render: (item) => formatAmount(item.amount) },
];

export default function RepairsPage() {
  const { vehicleId } = useParams();
  const vehicleQuery = useStaffVehicle(vehicleId);
  const repairsQuery = useRepairs(vehicleId);
  const back = { to: `/staff/vehicles/${vehicleId}`, label: 'Vehicle' };
  const failed = [vehicleQuery, repairsQuery].find((query) => query.isError);

  if (failed || vehicleQuery.isPending || repairsQuery.isPending) {
    return (
      <div>
        <title>Repairs | AK Motors</title>
        <PageHeader title="Repairs" back={back} />
        <div className="ws-card">
          {failed ? (
            <TableError message={failed.error.message} onRetry={failed.refetch} />
          ) : (
            <TableSkeleton label="Loading the repairs." />
          )}
        </div>
      </div>
    );
  }

  const vehicle = vehicleQuery.data;
  const { items, total } = repairsQuery.data;
  const isInRepair = vehicle.status === VEHICLE_STATUS.RECONDITIONING;

  return (
    <div>
      <title>{`Repairs: ${vehicleName(vehicle)} | AK Motors`}</title>
      <PageHeader
        title={`Repairs of the ${vehicleName(vehicle)}`}
        back={back}
        actions={
          isInRepair && <CompleteRepairs vehicleId={vehicle.id} hasItems={items.length > 0} />
        }
      >
        <Facts>
          <span>{vehicle.registrationNo}</span>
          <VehicleStatusBadge status={vehicle.status} />
        </Facts>
      </PageHeader>
      <div className={`grid items-start gap-5 ${isInRepair ? 'lg:grid-cols-[3fr_2fr]' : ''}`}>
        <Section
          title="Repair costs"
          text={
            isInRepair
              ? 'Mark the work complete when everything is done. The vehicle is then for sale.'
              : 'The work is complete.'
          }
          isFlush
        >
          {items.length === 0 && <TableEmpty message="No repair costs yet." />}
          {/* The total comes from the server as text. The browser never adds money. */}
          {items.length > 0 && (
            <DataTable
              caption="Repair costs"
              columns={COLUMNS}
              rows={items}
              totals={{ work: 'Total', amount: formatAmount(total) }}
            />
          )}
        </Section>
        {isInRepair && <RepairForm vehicleId={vehicle.id} />}
      </div>
    </div>
  );
}
