import {
  CheckCircleIcon,
  MinusCircleIcon,
  WarningCircleIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { INSPECTION_RESULT, INSPECTION_RESULTS } from '@v360/shared/constants';
import { RESULT_LOOKS } from '../../components/ResultMark.jsx';

export function resultLabel(result) {
  return RESULT_LOOKS[result].label;
}

export const RESULT_ICONS = {
  [INSPECTION_RESULT.GOOD]: CheckCircleIcon,
  [INSPECTION_RESULT.FAIR]: WarningCircleIcon,
  [INSPECTION_RESULT.POOR]: XCircleIcon,
  [INSPECTION_RESULT.NOT_APPLICABLE]: MinusCircleIcon,
};

const TONES = {
  [INSPECTION_RESULT.GOOD]: 'pass',
  [INSPECTION_RESULT.FAIR]: 'warn',
  [INSPECTION_RESULT.POOR]: 'fail',
};

export function resultTone(result) {
  return TONES[result] ?? 'neutral';
}

// Fair and poor are what a reader looks for: they need a remark from the inspector.
export function isProblem(result) {
  return result === INSPECTION_RESULT.FAIR || result === INSPECTION_RESULT.POOR;
}

export function countResults(results) {
  return INSPECTION_RESULTS.map((result) => ({
    result,
    label: resultLabel(result),
    count: results.filter((item) => item === result).length,
  }));
}
