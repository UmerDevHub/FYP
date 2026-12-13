import { Link, useLocation } from 'react-router';
import CarOutline from '../../components/site/CarOutline.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyBox, Notice } from '../../components/site/parts.jsx';
import { formatDate, formatMileage, formatPkrShort } from '../../lib/format.js';
import { AccountHeading } from '../account/MyAccountShell.jsx';
import NextStep from './NextStep.jsx';
import { useMySellRequests } from './sellHooks.js';
import SellRequestPill from './SellRequestPill.jsx';

// One request, laid out like a car in the search results.
function RequestRow({ request }) {
  const facts = [request.year, formatMileage(request.mileageKm), request.branchName];
  return (
    <li className="site-box flex gap-5 p-2.5 max-sm:gap-3">
      <span className="flex h-[124px] w-[165px] shrink-0 items-center justify-center bg-[#f4f4f4] max-sm:h-[76px] max-sm:w-[88px]">
        <CarOutline className="w-3/5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-x-4 gap-y-1 max-sm:flex-col">
          <h2 className="font-heading text-[16px] leading-[22px]">
            <Link to={`/my-requests/${request.id}`} className="hover:text-plate">
              {request.make} {request.model} {request.year}
            </Link>
          </h2>
          <p className="shrink-0 font-heading text-[18px] leading-[22px] font-bold">
            {formatPkrShort(request.expectedPrice)}
          </p>
        </div>
        <ul className="mt-2 flex flex-wrap gap-y-1 text-[13px]">
          {facts.map((fact, place) => (
            <li key={fact} className={place > 0 ? 'ml-3 border-l border-[#c9c9c9] pl-3' : ''}>
              {fact}
            </li>
          ))}
        </ul>
        <div className="mt-2 text-[13px]">
          <NextStep sellRequest={request} />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="text-[12px] text-muted">
            Request # {request.id}, sent on {formatDate(request.createdAt)}
          </p>
          <span className="flex items-center gap-2">
            <SellRequestPill status={request.status} />
            <Link
              to={`/my-requests/${request.id}`}
              aria-label={`View details of request ${request.id}`}
              className="site-btn site-btn-accent min-h-[27px] px-3 py-1 text-[12px]"
            >
              View Details
            </Link>
          </span>
        </div>
      </div>
    </li>
  );
}

// FR-CU-12: the customer's own requests, also after they are finished.
export default function MyRequestsPage() {
  const location = useLocation();
  const requests = useMySellRequests();

  return (
    <>
      <title>My sell requests | AK Motors</title>
      <AccountHeading title="My Sell Requests">
        <Link to="/sell" className="site-btn site-btn-accent min-h-9 text-[14px]">
          Sell Your Car
        </Link>
      </AccountHeading>

      {location.state?.message && (
        <div className="mb-4">
          <Notice tone="pass">{location.state.message}</Notice>
        </div>
      )}
      {requests.isPending && <LoadingText>Loading your requests.</LoadingText>}
      {requests.isError && (
        <EmptyBox message="We could not load your requests.">
          <button
            type="button"
            onClick={() => requests.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        </EmptyBox>
      )}
      {requests.data?.length === 0 && <EmptyBox message="No sell requests found." />}
      {requests.data?.length > 0 && (
        <ul className="space-y-5 max-sm:space-y-3">
          {requests.data.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
        </ul>
      )}
    </>
  );
}
