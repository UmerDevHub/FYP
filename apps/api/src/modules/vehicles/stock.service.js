import { getAgeingGroup } from '@v360/shared/ageing';
import { findStock } from './stock.repository.js';

const ONE_DAY = 24 * 60 * 60 * 1000;

// en-CA writes a date as 2026-11-29. A-04: the day is the day in Pakistan.
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' });

function countDaysInStock(receivedAt, now) {
  const firstDay = new Date(dayFormat.format(receivedAt));
  const today = new Date(dayFormat.format(now));
  return (today - firstDay) / ONE_DAY;
}

// FR-IV-01 and FR-IV-05: the cars of every branch, with days in stock and the ageing group.
export async function listStock(filters, now = Date.now()) {
  const vehicles = await findStock(filters);
  return vehicles.map((vehicle) => {
    const daysInStock = countDaysInStock(vehicle.receivedAt, now);
    return { ...vehicle, daysInStock, ageingGroup: getAgeingGroup(daysInStock) };
  });
}
