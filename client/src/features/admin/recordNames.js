import { sentence } from '../../lib/shortFormat.js';
import { vehicleName } from '../vehicles/stock.js';
import { useStock } from '../vehicles/vehicleHooks.js';
import { useAllBranches, useUsers } from './adminHooks.js';
import { toWords } from './toWords.js';

// The log keeps the kind and the number of a record ("vehicle 12"). This turns it into a name a
// person knows ("2018 Toyota Corolla XLi, LEA-123") and, for a vehicle, the page it opens.
export function useRecordNames() {
  const vehicles = useStock('').data ?? [];
  const branches = useAllBranches().data ?? [];
  const users = useUsers('limit=50').data?.data ?? [];

  return function nameRecord({ entityType, entityId }) {
    const hasId = (row) => row.id === entityId;
    if (entityType === 'vehicle') {
      const vehicle = vehicles.find(hasId);
      return {
        name: vehicle
          ? `${vehicleName(vehicle)}, ${vehicle.registrationNo}`
          : `Vehicle ${entityId}`,
        to: `/staff/vehicles/${entityId}/history`,
      };
    }
    const row = { user: users, branch: branches }[entityType]?.find(hasId);
    return { name: row?.name ?? `${sentence(toWords(entityType))} ${entityId}` };
  };
}
