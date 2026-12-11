import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useVehicleHistory } from './vehicleHooks.js';
import VehicleHistory from './VehicleHistory.jsx';

// UC-19: a manager or an admin reads the history of a car of any branch.
export default function VehicleHistoryPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const history = useVehicleHistory(vehicleId);
  const vehicle = history.data?.vehicle;

  return (
    <div>
      <title>
        {vehicle
          ? `History: ${vehicle.year} ${vehicle.make} ${vehicle.model} | AK Motors`
          : 'Car history | AK Motors'}
      </title>
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex min-h-target cursor-pointer items-center gap-1.5 text-[13.5px] font-semibold text-petrol hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>Back</span>
      </button>
      {history.isPending && (
        <div className="mt-1 mb-5 space-y-2">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-line/60" />
          <div className="h-6 w-48 animate-pulse rounded-lg bg-line/40" />
        </div>
      )}
      {vehicle && (
        <div className="mt-1 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h1>
            <PlateBadge registrationNumber={vehicle.registrationNo} />
            <VehicleStatusBadge status={vehicle.status} />
          </div>
          <p className="mt-1.5 text-[14px] text-muted">
            Everything that happened to this car, newest last.
          </p>
        </div>
      )}
      <VehicleHistory vehicleId={vehicleId} />
    </div>
  );
}
