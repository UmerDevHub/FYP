import { INSPECTION_STATUS, ROLE } from '@v360/shared/constants';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { stepLook } from '../../components/staff/eventLooks.js';
import IconTile from '../../components/staff/IconTile.jsx';
import PageHeader, { Facts } from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import { InspectionStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime } from '../../lib/format.js';
import { sentence } from '../../lib/shortFormat.js';
import { vehicleName } from '../vehicles/stock.js';
import { useInspection } from './inspectionHooks.js';
import InspectionForm from './InspectionForm.jsx';
import OwnCarReviewPanel from './OwnCarReviewPanel.jsx';
import ReviewPanel from './ReviewPanel.jsx';

const BACK = { to: '/staff/inspections', label: 'Inspections' };

function InspectionHistory({ events }) {
  return (
    <Section title="History" text="What happened to this inspection" isFlush className="mt-4">
      <ol className="ws-rows">
        {events.map((event) => (
          <li
            key={`${event.action}-${event.createdAt}`}
            className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 px-5 py-3 md:grid-cols-[auto_14rem_1fr]"
          >
            <IconTile {...stepLook(event.action)} className="row-span-2 size-8 md:row-span-1" />
            <span className="text-muted tabular-nums">{formatDateTime(event.createdAt)}</span>
            <div className="min-w-0">
              <p className="font-medium text-petrol">
                {sentence(event.action)} by {event.userName}
              </p>
              {event.remarks && (
                <p className="text-(length:--ws-note) break-words text-muted">{event.remarks}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export default function InspectionPage() {
  const { inspectionId } = useParams();
  const { user } = useAuth();
  const query = useInspection(inspectionId);
  // The message lives here, not in the form: the form starts again when the status changes.
  const [message, setMessage] = useState(null);

  if (query.isPending || query.isError) {
    return (
      <div>
        <title>Inspection | AK Motors</title>
        <PageHeader title="Inspection" back={BACK} />
        <div className="ws-card">
          {query.isPending ? (
            <TableSkeleton label="Loading the inspection." />
          ) : (
            <TableError message={query.error.message} onRetry={query.refetch} />
          )}
        </div>
      </div>
    );
  }

  const inspection = query.data;
  const { status } = inspection;
  const isReturned = status === INSPECTION_STATUS.RETURNED;
  const isOpen = status === INSPECTION_STATUS.DRAFT || isReturned;
  const isEditable = isOpen && user.role === ROLE.SALES_STAFF && inspection.inspectorId === user.id;
  const isWaitingForReview =
    status === INSPECTION_STATUS.SUBMITTED && user.role === ROLE.BRANCH_MANAGER;
  const ReviewBox = inspection.appointmentId ? OwnCarReviewPanel : ReviewPanel;

  return (
    <div>
      <title>{`Inspection: ${vehicleName(inspection)} | AK Motors`}</title>
      <PageHeader
        title={vehicleName(inspection)}
        back={BACK}
        actions={
          inspection.submittedAt !== null && (
            <Link
              to={`/staff/inspections/${inspection.id}/report`}
              className="ws-button min-h-target!"
            >
              View report
            </Link>
          )
        }
      >
        <Facts>
          <span>{inspection.registrationNo}</span>
          <InspectionStatusBadge status={status} />
          <span>Inspected by {inspection.inspectorName}</span>
        </Facts>
      </PageHeader>

      {isReturned && (
        <div role="status" className="ws-card mb-5 flex gap-3 px-5 py-4">
          <IconTile {...stepLook(INSPECTION_STATUS.RETURNED)} />
          <div className="min-w-0">
            <p className="font-medium text-petrol">The manager returned this inspection</p>
            <p className="mt-0.5 break-words">{inspection.reviewRemarks}</p>
          </div>
        </div>
      )}

      {/* The manager reads the checks on the left and decides on the right. */}
      <div
        className={
          isWaitingForReview
            ? 'grid gap-5 max-lg:[&>*:last-child]:order-first lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start'
            : ''
        }
      >
        {/* key: when the status changes (for example after submit), the form starts again from the
          server's data. While the status stays the same, the person's unsaved answers stay. */}
        <InspectionForm
          key={status}
          inspection={inspection}
          isEditable={isEditable}
          onMessage={setMessage}
        />
        {isWaitingForReview && (
          <div className="lg:sticky lg:top-20">
            <ReviewBox inspection={inspection} onMessage={setMessage} />
          </div>
        )}
      </div>

      {inspection.events.length > 0 && <InspectionHistory events={inspection.events} />}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
