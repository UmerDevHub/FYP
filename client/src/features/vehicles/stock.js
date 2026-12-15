import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { VEHICLE_STATUS } from '@v360/shared/constants';
import { getVehicleStatusLabel } from '../../components/statusBadges.jsx';

// Every number on an overview is counted here with the same rule as the list it opens.

const AWAITING = [
  VEHICLE_STATUS.RECEIVED,
  VEHICLE_STATUS.UNDER_INSPECTION,
  VEHICLE_STATUS.RECONDITIONING,
];

const IN_STOCK = [...AWAITING, VEHICLE_STATUS.READY_FOR_SALE, VEHICLE_STATUS.BOOKED];

// These two views hold more than one status. They are only in the address.
export const IN_STOCK_VIEW = 'in_stock';
export const AWAITING_VIEW = 'awaiting';

export function isInStock(vehicle) {
  return IN_STOCK.includes(vehicle.status);
}

export function hasStatus(vehicle, status) {
  if (!status) return true;
  if (status === IN_STOCK_VIEW) return isInStock(vehicle);
  if (status === AWAITING_VIEW) return AWAITING.includes(vehicle.status);
  return vehicle.status === status;
}

export function hasAge(vehicle, ageingGroup) {
  return !ageingGroup || (isInStock(vehicle) && vehicle.ageingGroup === ageingGroup);
}

export function countVehicles(vehicles, { status = '', age = '' }) {
  return vehicles.filter((vehicle) => hasStatus(vehicle, status) && hasAge(vehicle, age)).length;
}

export function vehicleName(vehicle) {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
}

export function describeVehicles(vehicles) {
  const total = vehicles.length;
  const inStock = vehicles.filter(isInStock).length;
  const gone = total - inStock;
  const start = `${total} ${total === 1 ? 'vehicle' : 'vehicles'} on record`;
  if (gone === 0) return `${start}, all in stock.`;
  return `${start}: ${inStock} in stock and ${gone} no longer in stock.`;
}

const statusOption = (status) => ({ value: status, label: getVehicleStatusLabel(status) });

// "booked", "sold" and "delivered" are left out: selling is not in the system yet.
export const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: IN_STOCK_VIEW, label: 'In stock' },
  { value: AWAITING_VIEW, label: 'Awaiting readiness' },
  statusOption(VEHICLE_STATUS.RECEIVED),
  statusOption(VEHICLE_STATUS.UNDER_INSPECTION),
  statusOption(VEHICLE_STATUS.RECONDITIONING),
  statusOption(VEHICLE_STATUS.READY_FOR_SALE),
  statusOption(VEHICLE_STATUS.REJECTED),
];

export const AGE_OPTIONS = [
  { value: '', label: 'Any age' },
  ...Object.values(AGEING_GROUP).map((group) => ({ value: group, label: ageingLabel(group) })),
];
