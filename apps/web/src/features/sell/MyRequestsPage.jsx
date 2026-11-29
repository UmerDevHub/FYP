import { Link, useLocation } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import TextLink from '../../components/TextLink.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { SellRequestStatusBadge } from '../../components/statusBadges.jsx';
import { formatDate, formatMileage, formatPrice } from '../../lib/format.js';
import NextStep from './NextStep.jsx';
import { useMySellRequests } from './sellHooks.js';

const BUTTON_LINK_CLASSES =
  'inline-flex min-h-target items-center rounded-control bg-petrol px-4 font-heading text-card font-semibold text-paper';

// FR-CU-12: the customer's own requests, also after they are finished.
export default function MyRequestsPage() {
  const location = useLocation();
  const myRequests = useMySellRequests();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-title">My requests</h1>
      {location.state?.message && (
        <p role="status" className="mt-4 font-semibold text-pass">
          {location.state.message}
        </p>
      )}
      {myRequests.isPending && <LoadingText>Loading your requests.</LoadingText>}
      {myRequests.isError && (
        <LoadError message="We could not load your requests." onRetry={myRequests.refetch} />
      )}
      {myRequests.isSuccess && myRequests.data.length === 0 && (
        <div className="mt-6">
          <EmptyState
            message="You have no requests yet."
            action={
              <Link to="/sell" className={BUTTON_LINK_CLASSES}>
                Send your first sell request
              </Link>
            }
          />
        </div>
      )}
      {myRequests.isSuccess && myRequests.data.length > 0 && (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {myRequests.data.map((sellRequest) => (
            <li key={sellRequest.id} className="py-4">
              <div className="flex flex-wrap items-center gap-2">
                <TextLink to={`/my-requests/${sellRequest.id}`}>
                  {sellRequest.year} {sellRequest.make} {sellRequest.model}
                </TextLink>
                <SellRequestStatusBadge status={sellRequest.status} />
              </div>
              <p className="mt-1 text-small text-muted">
                Request {sellRequest.id}. {sellRequest.branchName}.{' '}
                {formatMileage(sellRequest.mileageKm)}. You asked{' '}
                {formatPrice(sellRequest.expectedPrice)}. Sent on{' '}
                {formatDate(sellRequest.createdAt)}.
              </p>
              <NextStep sellRequest={sellRequest} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
