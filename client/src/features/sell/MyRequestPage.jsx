import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { Link, useParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { Breadcrumb, EmptyBox } from '../../components/site/parts.jsx';
import { formatDateTime, formatMileage, formatPkr } from '../../lib/format.js';
import NextStep from './NextStep.jsx';
import { useMySellRequest } from './sellHooks.js';
import SellRequestPill, { SELL_REQUEST_STATUS_META } from './SellRequestPill.jsx';

// What happened with the request so far, the oldest step first.
function Timeline({ request }) {
  return (
    <ol className="mt-5">
      {request.timeline.map((step, place) => {
        const meta =
          SELL_REQUEST_STATUS_META[step.status] ??
          SELL_REQUEST_STATUS_META[SELL_REQUEST_STATUS.PENDING];
        const isRejected = step.status === SELL_REQUEST_STATUS.REJECTED;
        const note =
          isRejected && request.decisionReason ? `Reason: ${request.decisionReason}` : meta.note;

        return (
          <li
            key={`${step.status}-${step.createdAt}`}
            className="relative flex gap-3.5 pb-6 last:pb-0"
          >
            {place < request.timeline.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-8 bottom-0 left-[15px] w-px bg-line"
              />
            )}
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${meta.dotClasses}`}
            >
              <meta.Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[15px] font-bold text-petrol">{meta.label}</p>
              <p className="text-[12.5px] text-muted">{formatDateTime(step.createdAt)}</p>
              {note && <p className="mt-0.5">{note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// UC-13: one sell request with its details and what happened with it.
export default function MyRequestPage() {
  const { requestId } = useParams();
  const query = useMySellRequest(requestId);

  if (query.isPending) return <LoadingText>Loading the request.</LoadingText>;
  if (query.isError) {
    const isMissing = [400, 404].includes(query.error.status);
    return (
      <EmptyBox message={isMissing ? 'This request could not be found.' : query.error.message}>
        {isMissing ? (
          <Link to="/my-requests" className="site-btn site-btn-accent">
            My Sell Requests
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => query.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        )}
      </EmptyBox>
    );
  }

  const request = query.data;
  const name = `${request.make} ${request.model} ${request.year}`;
  const facts = [
    ['Request #', request.id],
    ['Branch', [request.branchName, request.branchCity].filter(Boolean).join(', ')],
    ['Mileage', formatMileage(request.mileageKm)],
    ['Price You Asked', formatPkr(request.expectedPrice)],
  ];

  return (
    <>
      <title>{`${name} | My sell requests | AK Motors`}</title>
      <Breadcrumb trail={[{ label: 'My Sell Requests', to: '/my-requests' }, { label: name }]} />

      <div className="mt-4 grid grid-cols-[1fr_320px] items-start gap-5 max-md:grid-cols-1">
        <section className="site-box px-[29px] py-8 max-sm:px-4 max-sm:py-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="site-title">{name}</h1>
            <SellRequestPill status={request.status} />
          </div>
          <div className="mt-4 border border-[#f0d3bd] bg-[#fffaf5] px-4 py-3 text-[#8f4d12]">
            <NextStep sellRequest={request} />
          </div>
          <dl className="mt-6">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-t border-line p-3">
                <dt>{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="site-heading mt-6">Description</h2>
          <p className="mt-3 leading-5 whitespace-pre-line">
            {request.description || 'You wrote no description.'}
          </p>
        </section>

        <section className="site-box px-5 py-6">
          <h2 className="border-b border-line pb-4 text-center font-body text-[18px] font-normal text-ink">
            Request Status
          </h2>
          <Timeline request={request} />
        </section>
      </div>
    </>
  );
}
