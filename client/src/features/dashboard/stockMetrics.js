import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { VEHICLE_STATUS } from '@v360/shared/constants';
import { CarProfileIcon, HourglassIcon, SealCheckIcon, WrenchIcon } from '@phosphor-icons/react';
import { formatDateTime } from '../../lib/format.js';
import { AWAITING_VIEW, countVehicles, IN_STOCK_VIEW } from '../vehicles/stock.js';

export const STOCK_METRICS = {
  inStock: {
    label: 'In stock',
    Icon: CarProfileIcon,
    tone: 'info',
    detail: 'At a branch now, in any state',
    filter: { status: IN_STOCK_VIEW },
  },
  ready: {
    label: 'Ready for sale',
    Icon: SealCheckIcon,
    tone: 'pass',
    detail: 'Approved, priced and listed',
    filter: { status: VEHICLE_STATUS.READY_FOR_SALE },
  },
  awaiting: {
    label: 'Awaiting readiness',
    Icon: WrenchIcon,
    tone: 'warn',
    detail: 'Received, in inspection or in repair',
    filter: { status: AWAITING_VIEW },
  },
  old: {
    label: ageingLabel(AGEING_GROUP.VERY_OLD),
    Icon: HourglassIcon,
    tone: 'fail',
    detail: 'In stock and not sold yet',
    filter: { age: AGEING_GROUP.VERY_OLD },
  },
};

export function stockMetric(name, vehicles, path, branchId) {
  const { filter, ...look } = STOCK_METRICS[name];
  const params = new URLSearchParams({ ...filter, ...(branchId && { branchId }) });
  return {
    ...look,
    value: vehicles && countVehicles(vehicles, filter),
    to: `${path}?${params}`,
  };
}

// ---- Small helpers that the three dashboards share ----

// The rows of a list that pass the test. Undefined while the list is still loading.
export function keepItems(list, isWanted) {
  if (!list) return undefined;

  const kept = [];
  for (const item of list) {
    if (isWanted(item)) {
      kept.push(item);
    }
  }
  return kept;
}

// The number of rows. Undefined while the list is still loading, so the card shows a dash.
export function getCount(list) {
  if (!list) return undefined;
  return list.length;
}

export function findBranch(branches, branchId) {
  if (!branches) return undefined;

  for (const branch of branches) {
    if (String(branch.id) === String(branchId)) {
      return branch;
    }
  }
  return undefined;
}

// "Branch 1, Wah Cantt", or the fallback when there is no branch
export function getScope(branch, fallback) {
  if (branch) {
    return `${branch.name}, ${branch.city}`;
  }
  return fallback;
}

// "Branch 1, Wah Cantt, as of 14 March 2027 at 1:30 am". The time comes when the vehicles are loaded.
export function getHeaderText(scope, vehiclesQuery) {
  if (vehiclesQuery.data) {
    return `${scope}, as of ${formatDateTime(vehiclesQuery.dataUpdatedAt)}`;
  }
  return scope;
}
