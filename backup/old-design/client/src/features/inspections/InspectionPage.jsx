import { INSPECTION_STATUS, ROLE } from '@v360/shared/constants';
import { Clock, History, Printer, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { InspectionStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useInspection } from './inspectionHooks.js';
import InspectionForm from './InspectionForm.jsx';
import OwnCarReviewPanel from './OwnCarReviewPanel.jsx';
import ReviewPanel from './ReviewPanel.jsx';

function InspectionSkeleton() {
  return (
    <div role="status" aria-label="Loading the inspection" className="flex flex-col gap-5">
      <span className="sr-only">Loading the inspection.</span>
      <div className="space-y-2">
        <div className="h-8 w-72 animate-pulse rounded-lg bg-line/60" />
        <div className="h-5 w-48 animate-pulse rounded-lg bg-line/40" />
      </div>
      <div className="h-24 animate-pulse rounded-2xl border border-line bg-white p-4" />
      <div className="h-64 animate-pulse rounded-2xl border border-line bg-white p-5" />
    </div>
  );
}

// FR-IN-01 to FR-IN-08: one inspection. The inspector edits it while it is a draft or returned;
// everyone else of the branch reads it.
export default function InspectionPage() {
  const { inspectionId } = useParams();
  const { user } = useAuth();
  const inspection = useInspection(inspectionId);
  // The message lives here, not in the form: the form starts again when the status changes.
  const [toastMessage, setToastMessage] = useState(null);

  if (inspection.isPending) {
    return <InspectionSkeleton />;
  }
  if (inspection.isError) {
    return <LoadError message={inspection.error.message} onRetry={inspection.refetch} />;
  }

  const data = inspection.data;
  const isOpen =
    data.status === INSPECTION_STATUS.DRAFT || data.status === INSPECTION_STATUS.RETURNED;
  const isEditable = isOpen && user.role === ROLE.SALES_STAFF && data.inspectorId === user.id;

  const isWaitingForReview =
    data.status === INSPECTION_STATUS.SUBMITTED && user.role === ROLE.BRANCH_MANAGER;

  // The manager reads the report on the left and decides on the right (slice S5).
  let columns = 'max-w-5xl';
  if (isWaitingForReview) {
    columns = 'mt-5 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start';
  }

  return (
    <div>
      <title>{`Inspection: ${data.year} ${data.make} ${data.model} | AK Motors`}</title>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
            Inspection of the {data.year} {data.make} {data.model}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <PlateBadge registrationNumber={data.registrationNo} />
            <InspectionStatusBadge status={data.status} />
            <span className="text-[13.5px] font-medium text-muted">By {data.inspectorName}</span>
            {data.submittedAt !== null && (
              <Link
                to={`/staff/inspections/${data.id}/report`}
                className="inline-flex min-h-6 items-center gap-1.5 text-[13.5px] font-semibold text-petrol hover:underline"
              >
                <Printer aria-hidden="true" className="size-4" />
                <span>Report to print</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {data.status === INSPECTION_STATUS.RETURNED && (
        <div
          className="mt-4 flex items-start gap-3 rounded-2xl border border-amber/60 bg-amber-tint p-4 text-[14px] text-ink"
          role="status"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warn" />
          <p>
            <span className="font-bold">The manager returned this inspection: </span>
            {data.reviewRemarks}
          </p>
        </div>
      )}

      <div className={columns}>
        <div className="min-w-0">
          {/* key: when the status changes (for example after submit), the form starts again from the
          server's data. While the status stays the same, the person's unsaved answers stay. */}
          <InspectionForm
            key={data.status}
            inspection={data}
            isEditable={isEditable}
            onMessage={setToastMessage}
          />
        </div>
        {isWaitingForReview && (
          <div className="lg:sticky lg:top-20">
            {data.appointmentId ? (
              <OwnCarReviewPanel inspection={data} />
            ) : (
              <ReviewPanel inspection={data} />
            )}
          </div>
        )}
      </div>

      {data.events.length > 0 && (
        <section className="mt-6 max-w-5xl rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
            <History aria-hidden="true" className="size-4 shrink-0 text-petrol" />
            <span>History</span>
          </h2>
          <ol className="mt-4 space-y-3 border-l-2 border-line pl-4">
            {data.events.map((event) => (
              <li key={`${event.action}-${event.createdAt}`} className="relative text-[13.5px]">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-white bg-petrol"
                />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-muted">
                    <Clock aria-hidden="true" className="size-3.5" />
                    <span>{formatDateTime(event.createdAt)}</span>
                  </span>
                  <span className="font-semibold text-ink">
                    {event.action} by {event.userName}
                  </span>
                </div>
                {event.remarks && <p className="mt-0.5 text-[13px] text-muted">{event.remarks}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
