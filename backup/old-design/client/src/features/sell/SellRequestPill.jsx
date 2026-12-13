import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';

export const SELL_REQUEST_STATUS_META = {
  [SELL_REQUEST_STATUS.PENDING]: {
    label: 'Pending',
    Icon: Clock,
    pillClasses: 'border-line bg-paper text-ink',
    dotClasses: 'border-line bg-paper text-petrol',
    note: 'Request submitted.',
  },
  [SELL_REQUEST_STATUS.ACCEPTED]: {
    label: 'Accepted',
    Icon: CheckCircle2,
    pillClasses: 'border-info/25 bg-sky-50 text-info',
    dotClasses: 'border-info bg-info text-white',
    note: 'Your request was accepted.',
  },
  [SELL_REQUEST_STATUS.REJECTED]: {
    label: 'Not accepted',
    Icon: XCircle,
    pillClasses: 'border-fail/25 bg-fail/10 text-fail',
    dotClasses: 'border-fail bg-fail text-white',
    note: null,
  },
  [SELL_REQUEST_STATUS.COMPLETED]: {
    label: 'Car arrived',
    Icon: CheckCircle2,
    pillClasses: 'border-pass/25 bg-pass/10 text-pass',
    dotClasses: 'border-pass bg-pass text-white',
    note: 'We received your car.',
  },
};

export default function SellRequestPill({ status }) {
  const meta =
    SELL_REQUEST_STATUS_META[status] ?? SELL_REQUEST_STATUS_META[SELL_REQUEST_STATUS.PENDING];
  const { Icon } = meta;
  return (
    <span
      className={`ui-badge inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-semibold ${meta.pillClasses}`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
