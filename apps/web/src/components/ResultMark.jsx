import { INSPECTION_RESULT } from '@v360/shared/constants';
import { CircleAlert, CircleCheck, CircleMinus, CircleX } from 'lucide-react';

// A result is a word with an icon. The colour only supports the word.
export const RESULT_LOOKS = {
  [INSPECTION_RESULT.GOOD]: { label: 'Good', Icon: CircleCheck, text: 'text-pass', bar: 'bg-pass' },
  [INSPECTION_RESULT.FAIR]: { label: 'Fair', Icon: CircleAlert, text: 'text-warn', bar: 'bg-warn' },
  [INSPECTION_RESULT.POOR]: { label: 'Poor', Icon: CircleX, text: 'text-fail', bar: 'bg-fail' },
  [INSPECTION_RESULT.NOT_APPLICABLE]: {
    label: 'Not applicable',
    Icon: CircleMinus,
    text: 'text-muted',
    bar: 'bg-line',
  },
};

export default function ResultMark({ result }) {
  const { label, Icon, text } = RESULT_LOOKS[result];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 font-semibold ${text}`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </span>
  );
}
