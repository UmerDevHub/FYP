import { INSPECTION_RESULT } from '@v360/shared/constants';
import { CircleAlert, CircleCheck, CircleMinus, CircleX } from 'lucide-react';

// A result is a word with an icon. The colour only supports the word.
export const RESULT_LOOKS = {
  [INSPECTION_RESULT.GOOD]: {
    label: 'Good',
    Icon: CircleCheck,
    text: 'text-pass',
    pill: 'border-pass/25 bg-pass/10 text-pass',
    bar: 'bg-pass',
  },
  [INSPECTION_RESULT.FAIR]: {
    label: 'Fair',
    Icon: CircleAlert,
    text: 'text-warn',
    pill: 'border-amber/60 bg-amber-tint text-warn',
    bar: 'bg-warn',
  },
  [INSPECTION_RESULT.POOR]: {
    label: 'Poor',
    Icon: CircleX,
    text: 'text-fail',
    pill: 'border-fail/25 bg-fail/10 text-fail',
    bar: 'bg-fail',
  },
  [INSPECTION_RESULT.NOT_APPLICABLE]: {
    label: 'Not applicable',
    Icon: CircleMinus,
    text: 'text-muted',
    pill: 'border-line bg-paper text-muted',
    bar: 'bg-line',
  },
};

export default function ResultMark({ result }) {
  const { label, Icon, pill } = RESULT_LOOKS[result];
  return (
    <span
      className={`ui-badge inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${pill}`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
