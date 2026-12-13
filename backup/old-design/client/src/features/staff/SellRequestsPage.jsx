import { ROLE, SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { Calendar, CarFront, CheckCircle2, FileText, Tag, User } from 'lucide-react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { SellRequestStatusBadge } from '../../components/statusBadges.jsx';
import { formatDate, formatMileage, formatPrice } from '../../lib/format.js';
import SellRequestActions from './SellRequestActions.jsx';
import { useBranchSellRequests } from './staffHooks.js';
import { TAB_LIST, tabClass } from '../../components/tabs.js';

// The tabs keep the chosen status in the address (?status=accepted), so a reload keeps it.
const TABS = [
  { status: SELL_REQUEST_STATUS.PENDING, label: 'Pending' },
  { status: SELL_REQUEST_STATUS.ACCEPTED, label: 'Accepted' },
  { status: '', label: 'All' },
];

const SKELETON_ROWS = [1, 2, 3, 4];

function SellRequestsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the sell requests"
      className="mt-5 overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the sell requests.</span>
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center gap-4 py-2">
            <div className="size-9 shrink-0 animate-pulse rounded-full bg-paper" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded-lg bg-paper" />
              <div className="h-3.5 w-2/3 animate-pulse rounded-lg bg-paper" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SellRequestRow({ sellRequest, role }) {
  return (
    <li className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-heading text-[16px] font-bold text-petrol">
            {sellRequest.year} {sellRequest.make} {sellRequest.model}
          </span>
          <SellRequestStatusBadge status={sellRequest.status} />
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-ink">
          <span className="inline-flex items-center gap-1.5">
            <User aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
            <span>{sellRequest.customerName}</span>
          </span>
          <span>{sellRequest.customerPhone}</span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Tag aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
            <span>Asks {formatPrice(sellRequest.expectedPrice)}</span>
          </span>
          <span className="text-muted">{formatMileage(sellRequest.mileageKm)}</span>
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
            <span>Sent on {formatDate(sellRequest.createdAt)}.</span>
          </span>
        </p>
        {sellRequest.description && (
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] text-muted">
            <FileText aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <span>{sellRequest.description}</span>
          </p>
        )}
      </div>
      <div className="shrink-0">
        <SellRequestActions sellRequest={sellRequest} role={role} />
      </div>
    </li>
  );
}

// FR-SS-08 and FR-BM-01: the sell requests of the user's own branch.
export default function SellRequestsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') ?? SELL_REQUEST_STATUS.PENDING;
  const sellRequests = useBranchSellRequests(status);

  return (
    <div>
      <title>Sell requests | AK Motors</title>
      <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
        Sell requests
      </h1>
      {location.state?.message && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2.5 rounded-xl border border-pass/30 bg-emerald-50 px-4 py-3 text-[14px] font-semibold text-ink shadow-2xs"
        >
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-pass" />
          <span>{location.state.message}</span>
        </div>
      )}
      <nav aria-label="Filter by status" className={`mt-4 ${TAB_LIST}`}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.label}
            to={`/staff/sell-requests?status=${tab.status}`}
            aria-current={tab.status === status ? 'page' : undefined}
            className={tabClass(tab.status === status)}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      {sellRequests.isPending && <SellRequestsSkeleton />}
      {sellRequests.isError && (
        <LoadError message="We could not load the sell requests." onRetry={sellRequests.refetch} />
      )}
      {sellRequests.isSuccess && sellRequests.data.length === 0 && (
        <EmptyState
          icon={CarFront}
          message="No sell requests here."
          action={
            user.role === ROLE.SALES_STAFF && (
              <Link
                to="/staff/arrivals/new"
                className="inline-flex min-h-target items-center text-[14px] font-semibold text-petrol underline hover:brightness-110"
              >
                Record a walk-in arrival
              </Link>
            )
          }
        />
      )}
      {sellRequests.isSuccess && sellRequests.data.length > 0 && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
          <ul className="divide-y divide-line">
            {sellRequests.data.map((sellRequest) => (
              <SellRequestRow key={sellRequest.id} sellRequest={sellRequest} role={user.role} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
