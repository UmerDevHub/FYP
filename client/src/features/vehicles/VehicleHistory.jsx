import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { stepLook } from '../../components/staff/eventLooks.js';
import IconTile from '../../components/staff/IconTile.jsx';
import Section from '../../components/staff/Section.jsx';
import { getVehicleStatusLabel } from '../../components/statusBadges.jsx';
import { formatDateTime, formatPrice } from '../../lib/format.js';
import { useVehicleHistory } from './vehicleHooks.js';

function describe(change) {
  if (change.type === 'status') return `Status: ${getVehicleStatusLabel(change.toStatus)}`;
  if (change.type === 'inspection') return `Inspection ${change.action}`;
  if (change.oldPrice === null) return `Price set to ${formatPrice(change.newPrice)}`;
  return `Price changed from ${formatPrice(change.oldPrice)} to ${formatPrice(change.newPrice)}`;
}

function stepOf(change) {
  if (change.type === 'status') return change.toStatus;
  return change.type === 'inspection' ? change.action : 'price';
}

export default function VehicleHistory({ vehicleId }) {
  const history = useVehicleHistory(vehicleId);
  const changes = history.data?.changes ?? [];

  return (
    <Section title="History" text="Status changes, inspections and prices, oldest first" isFlush>
      {history.isPending && <TableSkeleton label="Loading the history." />}
      {history.isError && <TableError message={history.error.message} onRetry={history.refetch} />}
      {history.isSuccess && changes.length === 0 && (
        <TableEmpty message="Nothing has happened to this vehicle yet." />
      )}
      {changes.length > 0 && (
        <ol className="ws-rows">
          {changes.map((change) => (
            <li
              key={change.key}
              className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 px-5 py-3 md:grid-cols-[auto_14rem_1fr]"
            >
              <IconTile {...stepLook(stepOf(change))} className="row-span-2 size-8 md:row-span-1" />
              <span className="text-muted tabular-nums">{formatDateTime(change.createdAt)}</span>
              <div className="min-w-0">
                <p className="font-medium text-petrol">{describe(change)}</p>
                <p className="text-(length:--ws-note) break-words text-muted">
                  By {change.changedByName ?? 'the system'}
                  {change.note && `. ${change.note}`}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
