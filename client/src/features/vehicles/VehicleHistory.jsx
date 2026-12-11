import { CheckCircle2, ClipboardCheck, Clock, History, Tag } from 'lucide-react';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import Timeline, { TimelineItem } from '../../components/Timeline.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime, formatPrice } from '../../lib/format.js';
import { useVehicleHistory } from './vehicleHooks.js';

function getChangeLook(change, isLatest) {
  let Icon = Tag;
  let dotClass = 'border-amber/60 bg-amber-tint text-warn';
  if (change.type === 'status') {
    Icon = CheckCircle2;
    dotClass = 'border-petrol/25 bg-petrol-tint text-petrol';
  } else if (change.type === 'inspection') {
    Icon = ClipboardCheck;
    dotClass = 'border-info/25 bg-sky-50 text-info';
  }
  if (isLatest) {
    dotClass = 'border-plate bg-plate text-ink shadow-2xs';
  }
  return { Icon, dotClass };
}

// What happened, in words: a new status, a step of an inspection, or a new price.
function ChangeText({ change }) {
  if (change.type === 'status') {
    return <VehicleStatusBadge status={change.toStatus} />;
  }
  if (change.type === 'inspection') {
    return <span className="font-semibold text-petrol">Inspection {change.action}</span>;
  }
  if (change.oldPrice === null) {
    return <span className="font-semibold text-petrol">Price {formatPrice(change.newPrice)}</span>;
  }
  return (
    <span className="font-semibold text-petrol">
      Price {formatPrice(change.oldPrice)} to {formatPrice(change.newPrice)}
    </span>
  );
}

function ChangeList({ changes }) {
  if (changes.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-paper/45 px-4 py-10 text-center">
        <Clock aria-hidden="true" className="size-9 text-muted/50" />
        <p className="text-[14.5px] font-semibold text-muted">
          Nothing has happened to this car yet.
        </p>
      </div>
    );
  }
  return (
    <Timeline>
      {changes.map((change, index) => {
        const isLast = index === changes.length - 1;
        const { Icon, dotClass } = getChangeLook(change, isLast);
        return (
          <TimelineItem key={change.key} icon={Icon} dotClass={dotClass} isLast={isLast}>
            <div className="flex flex-wrap items-center gap-2">
              <ChangeText change={change} />
              {isLast && (
                <span className="rounded-full border border-amber/60 bg-amber-tint px-2 py-0.5 text-[12px] font-bold text-warn">
                  Latest
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
              <Clock aria-hidden="true" className="size-3.5 shrink-0" />
              <span>
                {formatDateTime(change.createdAt)}, by {change.changedByName ?? 'the system'}
              </span>
            </p>
            {change.note && <p className="mt-1 text-[13px] text-ink">{change.note}</p>}
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}

// FR-AC-03, FR-IV-06 and UC-19: status changes, inspections and prices, in time order.
export default function VehicleHistory({ vehicleId }) {
  const history = useVehicleHistory(vehicleId);

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
        <History aria-hidden="true" className="size-4 shrink-0 text-petrol" />
        <span>History</span>
      </h2>
      {history.isPending && <LoadingText>Loading the history.</LoadingText>}
      {history.isError && <LoadError message={history.error.message} onRetry={history.refetch} />}
      {history.isSuccess && <ChangeList changes={history.data.changes} />}
    </section>
  );
}
