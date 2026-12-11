import {
  AlertCircle,
  Banknote,
  Calendar,
  CarFront,
  CheckCircle2,
  FileText,
  Gauge,
  MapPin,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../components/feedback.jsx';
import { Link, useLocation } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { formatDate, formatMileage, formatPrice } from '../../lib/format.js';
import NextStep from './NextStep.jsx';
import { useMySellRequests } from './sellHooks.js';
import SellRequestPill from './SellRequestPill.jsx';

const SKELETON_ROWS = [1, 2, 3];

function LoadingSkeleton() {
  return (
    <div className="mt-5 space-y-3">
      <LoadingText>Loading your requests.</LoadingText>
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="grid items-center gap-4 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[110px_1fr_240px]"
        >
          <div className="h-20 animate-pulse rounded-xl bg-petrol-tint/70 motion-reduce:animate-none" />
          <div className="space-y-2">
            <div className="h-5 w-48 animate-pulse rounded bg-petrol-tint motion-reduce:animate-none" />
            <div className="h-3.5 w-64 animate-pulse rounded bg-paper motion-reduce:animate-none" />
            <div className="h-3.5 w-52 animate-pulse rounded bg-paper motion-reduce:animate-none" />
          </div>
          <div className="h-14 animate-pulse rounded-xl bg-paper motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

// FR-CU-12: the customer's own requests, also after they are finished.
export default function MyRequestsPage() {
  const location = useLocation();
  const myRequests = useMySellRequests();
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const flashMessage = !dismissedBanner ? location.state?.message : null;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <title>My requests | AK Motors</title>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
            My requests
          </h1>
          <p className="mt-1 text-[14px] text-muted">Track the status of your sell requests.</p>
        </div>

        <Link
          to="/sell"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
        >
          Sell another car
        </Link>
      </div>

      {flashMessage && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-pass/30 bg-pass/12 px-4 py-3 text-[13.5px] font-semibold text-pass"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            <span>{flashMessage}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setDismissedBanner(true)}
            className="-my-1.5 -mr-1.5 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-pass/15"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      {myRequests.isPending && <LoadingSkeleton />}

      {myRequests.isError && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail">
            <AlertCircle aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-3 font-heading text-[18px] font-bold text-petrol">
            We could not load your requests.
          </p>
          <button
            type="button"
            onClick={() => myRequests.refetch()}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
          >
            Try again
          </button>
        </div>
      )}

      {myRequests.isSuccess && myRequests.data.length === 0 && (
        <EmptyState
          icon={CarFront}
          message="You have no sell requests yet. Tell us about your car and a branch replies here."
          action={
            <Link
              to="/sell"
              className="inline-flex min-h-target items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
            >
              Send your first sell request
            </Link>
          }
        />
      )}

      {myRequests.isSuccess && myRequests.data.length > 0 && (
        <ul className="mt-6 space-y-3">
          {myRequests.data.map((sellRequest) => (
            <li
              key={sellRequest.id}
              className="relative rounded-xl border border-line bg-white p-4 shadow-2xs transition-colors hover:border-petrol/35 sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/my-requests/${sellRequest.id}`}
                    className="font-heading text-[17px] font-bold text-petrol after:absolute after:inset-0 after:rounded-xl hover:underline"
                  >
                    {sellRequest.year} {sellRequest.make} {sellRequest.model}
                  </Link>
                  <SellRequestPill status={sellRequest.status} />
                </div>

                <div className="mt-2 space-y-1 text-[13.5px] text-muted">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <FileText aria-hidden="true" className="size-3.5 shrink-0 text-petrol/75" />
                      Request {sellRequest.id}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-petrol/75" />
                      {sellRequest.branchName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Gauge aria-hidden="true" className="size-3.5 shrink-0 text-petrol/75" />
                      {formatMileage(sellRequest.mileageKm)}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <Banknote aria-hidden="true" className="size-3.5 shrink-0 text-petrol/75" />
                      <span>
                        You asked{' '}
                        <strong className="font-semibold text-ink">
                          {formatPrice(sellRequest.expectedPrice)}
                        </strong>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar aria-hidden="true" className="size-3.5 shrink-0 text-petrol/75" />
                      Sent on {formatDate(sellRequest.createdAt)}
                    </span>
                  </p>
                </div>
              </div>

              {/* What happens next, under the facts it is about. */}
              <div className="mt-4 empty:hidden">
                <NextStep sellRequest={sellRequest} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
