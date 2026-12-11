import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { CalendarCheck, CheckCircle2, Clock } from 'lucide-react';

// What the customer should know about each status, styled as a clear status callout box.
export default function NextStep({ sellRequest }) {
  if (sellRequest.status === SELL_REQUEST_STATUS.PENDING) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-line bg-paper/75 px-4 py-3 text-[13px] font-medium text-ink">
        <Clock aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <p>We will review your request.</p>
      </div>
    );
  }

  if (sellRequest.status === SELL_REQUEST_STATUS.ACCEPTED) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-amber/60 bg-amber-tint px-4 py-3 text-[13px] font-semibold text-ink">
        <CalendarCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-petrol" />
        <p>Bring the car to {sellRequest.branchName}.</p>
      </div>
    );
  }

  if (sellRequest.status === SELL_REQUEST_STATUS.REJECTED) {
    return (
      <div className="rounded-xl border border-fail/25 bg-fail/8 px-4 py-3 text-[13px] text-fail">
        <p>
          <span className="font-bold">Reason:</span> {sellRequest.decisionReason}
        </p>
      </div>
    );
  }

  if (sellRequest.status === SELL_REQUEST_STATUS.COMPLETED) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-pass/25 bg-pass/10 px-4 py-3 text-[13px] font-semibold text-pass">
        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
        <p>We received your car.</p>
      </div>
    );
  }

  return null;
}
