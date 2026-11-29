import { useParams } from 'react-router';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useVehicleHistory } from './vehicleHooks.js';
import VehicleHistory from './VehicleHistory.jsx';

// UC-19: a manager or an admin reads the history of a car of any branch.
export default function VehicleHistoryPage() {
  const { vehicleId } = useParams();
  const vehicle = useVehicleHistory(vehicleId).data?.vehicle;

  return (
    <div className="max-w-3xl">
      {vehicle && (
        <>
          <h1 className="text-title">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <PlateBadge registrationNumber={vehicle.registrationNo} />
            <VehicleStatusBadge status={vehicle.status} />
          </div>
        </>
      )}
      <VehicleHistory vehicleId={vehicleId} />
    </div>
  );
}
