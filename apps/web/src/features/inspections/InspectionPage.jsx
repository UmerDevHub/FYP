import { INSPECTION_STATUS, ROLE } from '@v360/shared/constants';
import { useState } from 'react';
import { useParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import TextLink from '../../components/TextLink.jsx';
import { Toast } from '../../components/feedback.jsx';
import { InspectionStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDateTime } from '../../lib/format.js';
import { useInspection } from './inspectionHooks.js';
import InspectionForm from './InspectionForm.jsx';
import ReviewPanel from './ReviewPanel.jsx';

// FR-IN-01 to FR-IN-08: one inspection. The inspector edits it while it is a draft or returned;
// everyone else of the branch reads it.
export default function InspectionPage() {
  const { inspectionId } = useParams();
  const { user } = useAuth();
  const inspection = useInspection(inspectionId);
  // The message lives here, not in the form: the form starts again when the status changes.
  const [toastMessage, setToastMessage] = useState(null);

  if (inspection.isPending) {
    return <LoadingText>Loading the inspection.</LoadingText>;
  }
  if (inspection.isError) {
    return (
      <p role="alert" className="font-semibold text-fail">
        {inspection.error.message}
      </p>
    );
  }

  const data = inspection.data;
  const isOpen =
    data.status === INSPECTION_STATUS.DRAFT || data.status === INSPECTION_STATUS.RETURNED;
  const isEditable = isOpen && user.role === ROLE.SALES_STAFF && data.inspectorId === user.id;

  const isWaitingForReview =
    data.status === INSPECTION_STATUS.SUBMITTED && user.role === ROLE.BRANCH_MANAGER;

  // The manager reads the report on the left and decides on the right (slice S5).
  let columns = 'max-w-3xl';
  if (isWaitingForReview) {
    columns = 'lg:grid lg:grid-cols-[1fr_320px] lg:items-start lg:gap-8';
  }

  return (
    <div>
      <h1 className="text-title">
        Inspection of the {data.year} {data.make} {data.model}
      </h1>
      <p className="mt-2 flex flex-wrap items-center gap-3">
        <PlateBadge registrationNumber={data.registrationNo} />
        <InspectionStatusBadge status={data.status} />
        <span className="text-muted">By {data.inspectorName}</span>
        {data.submittedAt !== null && (
          <TextLink to={`/staff/inspections/${data.id}/report`}>Report to print</TextLink>
        )}
      </p>
      {data.status === INSPECTION_STATUS.RETURNED && (
        <p className="mt-4 border-l-4 border-warn bg-plate-tint p-4" role="status">
          <span className="font-semibold">The manager returned this inspection: </span>
          {data.reviewRemarks}
        </p>
      )}
      <div className={columns}>
        <div>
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
          <div className="lg:sticky lg:top-4">
            <ReviewPanel inspection={data} />
          </div>
        )}
      </div>
      {data.events.length > 0 && (
        <section className="mt-8">
          <h2 className="text-section">History</h2>
          <ul className="mt-2 text-small">
            {data.events.map((event) => (
              <li key={`${event.action}-${event.createdAt}`}>
                {formatDateTime(event.createdAt)}: {event.action} by {event.userName}
                {event.remarks && `. ${event.remarks}`}
              </li>
            ))}
          </ul>
        </section>
      )}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
