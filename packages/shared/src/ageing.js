import { LIMITS } from './constants.js';

// FR-IV-05: how long a car has been in stock, as a group. Calculated every time, never stored.
export const AGEING_GROUP = {
  FRESH: 'fresh',
  AGEING: 'ageing',
  OLD: 'old',
  VERY_OLD: 'very_old',
};

const [FIRST_LIMIT, SECOND_LIMIT, THIRD_LIMIT] = LIMITS.AGEING_DAYS;

// A negative number (a wrong clock) counts as the first group.
export function getAgeingGroup(daysInStock) {
  if (daysInStock <= FIRST_LIMIT) return AGEING_GROUP.FRESH;
  if (daysInStock <= SECOND_LIMIT) return AGEING_GROUP.AGEING;
  if (daysInStock <= THIRD_LIMIT) return AGEING_GROUP.OLD;
  return AGEING_GROUP.VERY_OLD;
}

const LABELS = {
  [AGEING_GROUP.FRESH]: `0 to ${FIRST_LIMIT} days`,
  [AGEING_GROUP.AGEING]: `${FIRST_LIMIT + 1} to ${SECOND_LIMIT} days`,
  [AGEING_GROUP.OLD]: `${SECOND_LIMIT + 1} to ${THIRD_LIMIT} days`,
  [AGEING_GROUP.VERY_OLD]: `Over ${THIRD_LIMIT} days`,
};

export function ageingLabel(group) {
  return LABELS[group];
}
