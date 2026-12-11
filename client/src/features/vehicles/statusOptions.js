import { VEHICLE_STATUS } from '@v360/shared/constants';
import { getVehicleStatusLabel } from '../../components/statusBadges.jsx';

// The statuses a car can have in the 35%. Selling a car comes later.
const FILTER_STATUSES = [
  VEHICLE_STATUS.RECEIVED,
  VEHICLE_STATUS.UNDER_INSPECTION,
  VEHICLE_STATUS.RECONDITIONING,
  VEHICLE_STATUS.READY_FOR_SALE,
  VEHICLE_STATUS.REJECTED,
];

// The choices of the status filter on the Cars list and on the Inventory.
export const STATUS_OPTIONS = [{ value: '', label: 'Every status' }];
for (const status of FILTER_STATUSES) {
  STATUS_OPTIONS.push({ value: status, label: getVehicleStatusLabel(status) });
}
