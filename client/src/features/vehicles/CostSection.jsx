import { ACQUISITION_TYPE } from '@v360/shared/constants';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import Section from '../../components/staff/Section.jsx';
import { formatAmount } from '../../lib/format.js';
import { useAcquisitionCost } from './documentHooks.js';

function CostRow({ label, value, isTotal }) {
  return (
    <div
      className={`flex min-h-11 items-center justify-between gap-6 px-5 ${
        isTotal ? 'font-semibold text-petrol' : ''
      }`}
    >
      <dt className={isTotal ? '' : 'text-muted'}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

export default function CostSection({ vehicleId }) {
  const query = useAcquisitionCost(vehicleId);
  const cost = query.data;
  // The server answers 404 for a vehicle that is not approved yet.
  const hasNoCost = query.isError && query.error.status === 404;

  return (
    <Section title="Cost" text="What this vehicle cost the branch" isFlush>
      {query.isPending && <TableSkeleton label="Loading the cost." />}
      {hasNoCost && (
        <TableEmpty message="There is no cost yet. It appears when the inspection is approved." />
      )}
      {query.isError && !hasNoCost && (
        <TableError message={query.error.message} onRetry={query.refetch} />
      )}
      {cost && (
        <dl className="ws-rows">
          {cost.type === ACQUISITION_TYPE.PURCHASE ? (
            <CostRow label="Purchase price" value={formatAmount(cost.purchasePrice)} />
          ) : (
            <CostRow label="Consignment commission" value={`${Number(cost.commissionPercent)}%`} />
          )}
          <CostRow label="Repairs" value={formatAmount(cost.repairTotal)} />
          <CostRow label="Total cost" value={formatAmount(cost.acquisitionCost)} isTotal />
        </dl>
      )}
    </Section>
  );
}
