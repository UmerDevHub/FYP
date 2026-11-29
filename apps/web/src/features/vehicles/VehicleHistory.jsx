import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Spinner } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useVehicleHistory } from './vehicleHooks.js';

// FR-AC-03 and UC-19: every status change, with who and when.
export default function VehicleHistory({ vehicleId }) {
  const history = useVehicleHistory(vehicleId);

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-section">History</h2>
      {history.isPending && (
        <p className="mt-4 flex items-center gap-2 text-muted" role="status">
          <Spinner /> Loading the history.
        </p>
      )}
      {history.isError && (
        <p role="alert" className="mt-4 font-semibold text-fail">
          We could not load the history. Reload the page to try again.
        </p>
      )}
      {history.isSuccess && history.data.length === 0 && (
        <p className="mt-4">No status changes yet.</p>
      )}
      {history.isSuccess && history.data.length > 0 && (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {history.data.map((change) => (
            <li key={change.id} className="flex flex-wrap items-center gap-3 py-3">
              <VehicleStatusBadge status={change.toStatus} />
              <span>
                {formatDateTime(change.createdAt)}, by {change.changedByName ?? 'the system'}
              </span>
              {change.note && <span className="text-muted">{change.note}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
