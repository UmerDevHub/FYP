import { ArrowLeft, CarFront, Info } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import ArrivalForm from './ArrivalForm.jsx';
import { useSellRequest } from './staffHooks.js';

function ArrivalSkeleton() {
  return (
    <div role="status" aria-label="Loading the sell request" className="flex flex-col gap-4">
      <span className="sr-only">Loading the sell request.</span>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-line/60" />
      <div className="h-12 animate-pulse rounded-xl bg-white" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((card) => (
          <div key={card} className="space-y-3 rounded-2xl border border-line bg-white p-5">
            <div className="h-5 w-1/2 animate-pulse rounded bg-paper" />
            <div className="h-10 animate-pulse rounded-xl bg-paper" />
            <div className="h-10 animate-pulse rounded-xl bg-paper" />
            <div className="h-10 animate-pulse rounded-xl bg-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}

// FR-SS-01: from an accepted sell request (?sellRequestId=12), or a walk-in without one.
export default function ArrivalPage() {
  const [searchParams] = useSearchParams();
  const sellRequestId = searchParams.get('sellRequestId');
  const sellRequest = useSellRequest(sellRequestId);

  if (!sellRequestId) {
    return (
      <div>
        <title>Record a walk-in arrival | AK Motors</title>
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Record a walk-in arrival
        </h1>
        <p className="mt-1 text-[14px] text-muted">A car that arrives without a sell request.</p>
        <ArrivalForm startValues={{}} />
      </div>
    );
  }
  if (sellRequest.isPending) {
    return <ArrivalSkeleton />;
  }
  if (sellRequest.isError) {
    return (
      <div
        role="alert"
        className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
      >
        <span
          aria-hidden="true"
          className="inline-flex size-12 items-center justify-center rounded-full bg-petrol-tint text-petrol/70"
        >
          <CarFront className="size-6" />
        </span>
        <p className="text-[15px] font-semibold text-ink">{sellRequest.error.message}</p>
        <Link
          to="/staff/sell-requests"
          className="inline-flex min-h-target items-center gap-1.5 text-[14px] font-semibold text-petrol underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Back to sell requests</span>
        </Link>
      </div>
    );
  }

  const request = sellRequest.data;
  const startValues = {
    make: request.make,
    model: request.model,
    year: String(request.year),
    mileageKm: String(request.mileageKm),
  };
  return (
    <div>
      <title>Record arrival | AK Motors</title>
      <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
        Record arrival
      </h1>
      <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-info/25 bg-petrol-tint/60 px-4 py-3 text-[14px] text-petrol">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>
          {request.customerName} brings the {request.year} {request.make} {request.model}. Check the
          details against the car and its documents.
        </p>
      </div>
      <ArrivalForm sellRequestId={Number(sellRequestId)} startValues={startValues} />
    </div>
  );
}
