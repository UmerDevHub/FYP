import { ROLE } from '@v360/shared/constants';
import { useParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import PageHeader, { Facts } from '../../components/staff/PageHeader.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { vehicleName } from './stock.js';
import { useVehicleHistory } from './vehicleHooks.js';
import VehicleHistory from './VehicleHistory.jsx';

export default function VehicleHistoryPage() {
  const { vehicleId } = useParams();
  const { user } = useAuth();
  const vehicle = useVehicleHistory(vehicleId).data?.vehicle;
  const title = vehicle ? vehicleName(vehicle) : 'Vehicle history';

  return (
    <div>
      <title>{`${vehicle ? `History: ${title}` : title} | AK Motors`}</title>
      <PageHeader
        title={title}
        back={{
          to: '/staff/stock',
          label: user.role === ROLE.ADMIN ? 'Inventory' : 'Inventory of all branches',
        }}
      >
        {vehicle && (
          <Facts>
            <span>{vehicle.registrationNo}</span>
            <VehicleStatusBadge status={vehicle.status} />
          </Facts>
        )}
      </PageHeader>
      <VehicleHistory vehicleId={vehicleId} />
    </div>
  );
}
