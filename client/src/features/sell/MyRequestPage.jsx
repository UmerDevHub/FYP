import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { AlertCircle, ArrowLeft, Banknote, CarFront, FileText, Gauge, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { formatDateTime, formatMileage, formatPrice } from '../../lib/format.js';
import NextStep from './NextStep.jsx';
import { useMySellRequest } from './sellHooks.js';
import SellRequestPill, { SELL_REQUEST_STATUS_META } from './SellRequestPill.jsx';

function BackToRequestsLink() {
  return (
    <div className="mb-3">
      <Link
        to="/my-requests"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-semibold text-petrol hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my requests
      </Link>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <BackToRequestsLink />
      <LoadingText>Loading the request.</LoadingText>
      <div className="mt-3 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="h-56 animate-pulse rounded-2xl border border-line bg-white p-6 motion-reduce:animate-none" />
        <div className="h-56 animate-pulse rounded-2xl border border-line bg-white p-6 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

// UC-13: one sell request with its details and status timeline.
export default function MyRequestPage() {
  const { requestId } = useParams();
  const query = useMySellRequest(requestId);

  if (query.isPending) {
    return <LoadingSkeleton />;
  }

  if (query.isError && [400, 404].includes(query.error.status)) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <BackToRequestsLink />
        <div className="mx-auto mt-4 flex max-w-lg flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
          <div className="flex size-14 items-center justify-center rounded-full bg-petrol-tint text-petrol">
            <CarFront aria-hidden="true" className="size-7" />
          </div>
          <h1 className="mt-3.5 font-heading text-[20px] font-bold text-petrol">
            This request could not be found.
          </h1>
          <Link
            to="/my-requests"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
          >
            Back to my requests
          </Link>
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <BackToRequestsLink />
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-lg flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail">
            <AlertCircle aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-3 font-heading text-[18px] font-bold text-petrol">
            We could not load the request.
          </p>
          <p className="mt-1 text-[13.5px] text-muted">{query.error.message}</p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const request = query.data;
  const title = `${request.year} ${request.make} ${request.model}`;
  const branchText = request.branchCity
    ? `${request.branchName}, ${request.branchCity}`
    : request.branchName;

  const rows = [
    { Icon: MapPin, label: 'Branch', value: branchText },
    { Icon: Gauge, label: 'Mileage', value: formatMileage(request.mileageKm) },
    {
      Icon: Banknote,
      label: 'Price you asked',
      value: formatPrice(request.expectedPrice),
      bold: true,
    },
    { Icon: FileText, label: 'Description', value: request.description || 'Not given' },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl">
      <title>{`${title} | My requests | AK Motors`}</title>

      <BackToRequestsLink />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
          {title}
        </h1>
        <SellRequestPill status={request.status} />
      </div>
      <p className="mt-1 text-[14px] text-muted">Request number {request.id}</p>

      <div className="mt-4">
        <NextStep sellRequest={request} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-xl border border-line bg-white p-5 shadow-2xs sm:p-6">
          <h2 className="font-heading text-[20px] font-bold text-petrol">Request details</h2>
          <dl className="mt-4 divide-y divide-line">
            {rows.map(({ Icon, label, value, bold }) => (
              <div key={label} className="flex items-start justify-between gap-6 py-3 text-[14px]">
                <dt className="flex items-center gap-2.5 text-muted">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-petrol/80" />
                  <span>{label}</span>
                </dt>
                <dd className={`text-right text-ink ${bold ? 'font-bold' : 'font-semibold'}`}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-line bg-white p-5 shadow-2xs sm:p-6">
          <h2 className="font-heading text-[20px] font-bold text-petrol">Timeline</h2>
          <ol className="mt-4 space-y-5">
            {request.timeline.map((step, index) => {
              const meta =
                SELL_REQUEST_STATUS_META[step.status] ??
                SELL_REQUEST_STATUS_META[SELL_REQUEST_STATUS.PENDING];
              const { Icon } = meta;
              const isLast = index === request.timeline.length - 1;
              const note =
                step.status === SELL_REQUEST_STATUS.REJECTED && request.decisionReason
                  ? `Reason: ${request.decisionReason}`
                  : meta.note;

              return (
                <li key={`${step.status}-${step.createdAt}`} className="relative flex gap-3.5">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute top-8 bottom-[-20px] left-[15px] w-0.5 bg-line"
                    />
                  )}
                  <span
                    className={`relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border ${meta.dotClasses}`}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <SellRequestPill status={step.status} />
                    <p className="mt-1 text-[13px] font-medium text-muted">
                      {formatDateTime(step.createdAt)}
                    </p>
                    {note && <p className="mt-0.5 text-[13px] text-ink">{note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
