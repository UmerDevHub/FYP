import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { VEHICLE_STATUS } from '@v360/shared/constants';
import { getVehicleStatusLabel } from '../../components/statusBadges.jsx';

const IN_STOCK = [
  VEHICLE_STATUS.RECEIVED,
  VEHICLE_STATUS.UNDER_INSPECTION,
  VEHICLE_STATUS.RECONDITIONING,
  VEHICLE_STATUS.READY_FOR_SALE,
  VEHICLE_STATUS.BOOKED,
];

// One orange, stronger as the car gets older.
const AGE_COLOURS = {
  [AGEING_GROUP.FRESH]: '#ffcca3',
  [AGEING_GROUP.AGEING]: '#ffa057',
  [AGEING_GROUP.OLD]: '#f76b15',
  [AGEING_GROUP.VERY_OLD]: '#c2410c',
};

// Rejected, sold and delivered cars are no longer on the lot.
export function inStock(cars) {
  return cars.filter((car) => IN_STOCK.includes(car.status));
}

export function countByStatus(cars) {
  return IN_STOCK.slice(0, 4).map((status) => ({
    label: getVehicleStatusLabel(status),
    value: cars.filter((car) => car.status === status).length,
  }));
}

export function countByAge(cars) {
  return Object.values(AGEING_GROUP).map((group) => ({
    label: ageingLabel(group),
    value: cars.filter((car) => car.ageingGroup === group).length,
    color: AGE_COLOURS[group],
  }));
}
