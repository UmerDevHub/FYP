import { Link } from 'react-router';
import { MainCell } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { describeVehicles, isInStock, vehicleName } from './stock.js';
import DaysInStock from './DaysInStock.jsx';
import VehicleList from './VehicleList.jsx';
import { useStock } from './vehicleHooks.js';

const historyOf = (vehicle) => `/staff/vehicles/${vehicle.id}/history`;

const COLUMNS = [
  {
    key: 'vehicle',
    label: 'Vehicle',
    isMain: true,
    canSort: true,
    render: (vehicle) => (
      <MainCell detail={vehicle.registrationNo}>
        <Link to={historyOf(vehicle)} className="ws-link">
          {vehicleName(vehicle)}
        </Link>
      </MainCell>
    ),
  },
  {
    key: 'branch',
    label: 'Branch',
    canSort: true,
    render: (vehicle) => `${vehicle.branchName}, ${vehicle.branchCity}`,
  },
  {
    key: 'status',
    label: 'Status',
    canSort: true,
    render: (vehicle) => <VehicleStatusBadge status={vehicle.status} />,
  },
  {
    key: 'inStatus',
    label: 'Days in status',
    isNumber: true,
    canSort: true,
    isBlank: (vehicle) => !isInStock(vehicle),
    render: (vehicle) => (isInStock(vehicle) ? vehicle.daysInStatus : ''),
  },
  {
    key: 'days',
    label: 'Days in stock',
    isNumber: true,
    canSort: true,
    render: (vehicle) => <DaysInStock vehicle={vehicle} />,
  },
  {
    key: 'actions',
    label: 'Actions',
    isActions: true,
    render: (vehicle) => (
      <Link
        to={historyOf(vehicle)}
        aria-label={`History of ${vehicleName(vehicle)}, ${vehicle.registrationNo}`}
        className="ws-button"
      >
        View history
      </Link>
    ),
  },
];

// The active branches, and a closed one too when vehicles still stand there.
function listBranches(active, vehicles) {
  const branches = new Map(active.map((branch) => [branch.id, branch]));
  for (const { branchId, branchName, branchCity } of vehicles) {
    if (!branches.has(branchId)) {
      branches.set(branchId, { id: branchId, name: branchName, city: branchCity });
    }
  }
  return [...branches.values()];
}

export default function StockPage() {
  const stock = useStock('');
  const branches = listBranches(useBranches().data ?? [], stock.data ?? []);

  return (
    <div>
      <title>Inventory | AK Motors</title>
      <PageHeader
        title="Inventory"
        text={stock.data ? describeVehicles(stock.data) : 'The vehicles of every branch.'}
      />
      <VehicleList
        query={stock}
        columns={COLUMNS}
        branches={branches}
        defaultSort={{ key: 'days', isDown: true }}
        caption="Vehicles of all branches"
      />
    </div>
  );
}
