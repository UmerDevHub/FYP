const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short' });
const nameOfMonth = (index) => monthName.format(new Date(Math.floor(index / 12), index % 12, 1));

export const VIEWS = {
  monthly: {
    label: 'Monthly',
    bars: 8,
    index: (date) => date.getFullYear() * 12 + date.getMonth(),
    name: nameOfMonth,
    fullName: (index) => `${nameOfMonth(index)} ${Math.floor(index / 12)}`,
  },
  quarterly: {
    label: 'Quarterly',
    bars: 6,
    index: (date) => date.getFullYear() * 4 + Math.floor(date.getMonth() / 3),
    name: (index) => `Q${(index % 4) + 1} ${String(Math.floor(index / 4)).slice(2)}`,
    fullName: (index) => `Q${(index % 4) + 1} ${Math.floor(index / 4)}`,
  },
  yearly: {
    label: 'Yearly',
    bars: 5,
    index: (date) => date.getFullYear(),
    name: String,
    fullName: String,
  },
};

export function countArrivals(vehicles, viewName, today = new Date()) {
  const view = VIEWS[viewName];
  const first = view.index(today) - view.bars + 1;
  const periods = Array.from({ length: view.bars }, (_, step) => ({
    label: view.name(first + step),
    fullName: view.fullName(first + step),
    count: 0,
  }));
  for (const vehicle of vehicles) {
    const period = periods[view.index(new Date(vehicle.receivedAt)) - first];
    if (period) period.count += 1;
  }
  return periods;
}
