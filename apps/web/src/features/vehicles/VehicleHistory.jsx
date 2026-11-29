import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime, formatPrice } from '../../lib/format.js';
import { useVehicleHistory } from './vehicleHooks.js';

// What happened, in words: a new status, a step of an inspection, or a new price.
function ChangeText({ change }) {
  if (change.type === 'status') {
    return <VehicleStatusBadge status={change.toStatus} />;
  }
  if (change.type === 'inspection') {
    return <span className="font-semibold">Inspection {change.action}</span>;
  }
  if (change.oldPrice === null) {
    return <span className="font-semibold">Price {formatPrice(change.newPrice)}</span>;
  }
  return (
    <span className="font-semibold">
      Price {formatPrice(change.oldPrice)} to {formatPrice(change.newPrice)}
    </span>
  );
}

function ChangeList({ changes }) {
  if (changes.length === 0) {
    return <p className="mt-4">Nothing has happened to this car yet.</p>;
  }
  return (
    <ol className="mt-4 divide-y divide-line border-y border-line">
      {changes.map((change) => (
        <li key={change.key} className="flex flex-wrap items-center gap-3 py-3">
          <ChangeText change={change} />
          <span>
            {formatDateTime(change.createdAt)}, by {change.changedByName ?? 'the system'}
          </span>
          {change.note && <span className="text-muted">{change.note}</span>}
        </li>
      ))}
    </ol>
  );
}

// FR-AC-03, FR-IV-06 and UC-19: status changes, inspections and prices, in time order.
export default function VehicleHistory({ vehicleId }) {
  const history = useVehicleHistory(vehicleId);

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-section">History</h2>
      {history.isPending && <LoadingText>Loading the history.</LoadingText>}
      {history.isError && <LoadError message={history.error.message} onRetry={history.refetch} />}
      {history.isSuccess && <ChangeList changes={history.data.changes} />}
    </section>
  );
}
