import { useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import TextLink from '../../components/TextLink.jsx';
import { SellRequestStatusBadge } from '../../components/statusBadges.jsx';
import { formatDateTime, formatMileage, formatPrice } from '../../lib/format.js';
import { useMySellRequest } from './sellHooks.js';
import NextStep from './NextStep.jsx';

// UC-13: one sell request with its timeline.
export default function MyRequestPage() {
  const { requestId } = useParams();
  const query = useMySellRequest(requestId);

  if (query.isPending) return <LoadingText>Loading the request.</LoadingText>;
  if (query.isError) return <LoadError message={query.error.message} onRetry={query.refetch} />;

  const request = query.data;
  const rows = [
    ['Branch', request.branchName],
    ['Mileage', formatMileage(request.mileageKm)],
    ['Price you asked', formatPrice(request.expectedPrice)],
    ['Description', request.description || 'None'],
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <TextLink to="/my-requests">Back to my requests</TextLink>
      <h1 className="text-title">
        {request.year} {request.make} {request.model}
      </h1>
      <p className="mt-2 flex items-center gap-3">
        <span className="text-muted">Request number {request.id}</span>
        <SellRequestStatusBadge status={request.status} />
      </p>
      <NextStep sellRequest={request} />
      <dl className="mt-6 divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 py-2">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-8 text-section">Timeline</h2>
      <ol className="mt-4 border-l-4 border-petrol pl-4">
        {request.timeline.map((step) => (
          <li key={`${step.status}-${step.createdAt}`} className="flex flex-wrap gap-3 py-2">
            <SellRequestStatusBadge status={step.status} />
            <span>{formatDateTime(step.createdAt)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
