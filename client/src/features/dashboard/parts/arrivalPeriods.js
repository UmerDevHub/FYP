import { VEHICLE_STATUS } from '@v360/shared/constants';

const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short' });

// For each view: how many bars, and which bar a date belongs to.
export const VIEWS = {
  monthly: {
    label: 'Monthly',
    bars: 8,
    index: (date) => date.getFullYear() * 12 + date.getMonth(),
    name: (index) => monthName.format(new Date(Math.floor(index / 12), index % 12, 1)),
  },
  quarterly: {
    label: 'Quarterly',
    bars: 6,
    index: (date) => date.getFullYear() * 4 + Math.floor(date.getMonth() / 3),
    name: (index) => `Q${(index % 4) + 1} ${String(Math.floor(index / 4)).slice(2)}`,
  },
  yearly: {
    label: 'Yearly',
    bars: 5,
    index: (date) => date.getFullYear(),
    name: (index) => String(index),
  },
};

// The cars on the lot, grouped by when they arrived: how many are for sale and how many are not yet.
export function countArrivals(cars, viewName, today = new Date()) {
  const view = VIEWS[viewName];
  const first = view.index(today) - view.bars + 1;
  const periods = Array.from({ length: view.bars }, (_, step) => ({
    label: view.name(first + step),
    forSale: 0,
    preparing: 0,
  }));

  for (const car of cars) {
    const period = periods[view.index(new Date(car.receivedAt)) - first];
    if (!period) continue;
    if (car.status === VEHICLE_STATUS.READY_FOR_SALE) period.forSale += 1;
    else period.preparing += 1;
  }
  return periods;
}
