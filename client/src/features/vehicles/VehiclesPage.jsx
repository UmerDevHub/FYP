import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { MainCell } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { formatPrice } from '../../lib/format.js';
import { shortDate } from '../../lib/shortFormat.js';
import { describeVehicles, vehicleName } from './stock.js';
import DaysInStock from './DaysInStock.jsx';
import VehicleList from './VehicleList.jsx';
import { useStaffVehicles } from './vehicleHooks.js';

function managerStep(vehicle) {
  if (vehicle.status === VEHICLE_STATUS.RECONDITIONING) {
    return { label: 'Repairs', to: `/staff/vehicles/${vehicle.id}/repairs` };
  }
  if (vehicle.status === VEHICLE_STATUS.RECEIVED && vehicle.isExistingStock) {
    return { label: 'Set price', to: `/staff/vehicles/${vehicle.id}` };
  }
  return null;
}

const COLUMNS = [
  {
    key: 'vehicle',
    label: 'Vehicle',
    isMain: true,
    canSort: true,
    render: (vehicle) => (
      <MainCell
        detail={
          vehicle.isExistingStock
            ? `${vehicle.registrationNo}, existing stock`
            : vehicle.registrationNo
        }
      >
        <Link to={`/staff/vehicles/${vehicle.id}`} className="ws-link">
          {vehicleName(vehicle)}
        </Link>
      </MainCell>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    canSort: true,
    render: (vehicle) => <VehicleStatusBadge status={vehicle.status} />,
  },
  {
    key: 'received',
    label: 'Received',
    canSort: true,
    render: (vehicle) => shortDate(vehicle.receivedAt),
  },
  {
    key: 'days',
    label: 'Days in stock',
    isNumber: true,
    canSort: true,
    render: (vehicle) => <DaysInStock vehicle={vehicle} />,
  },
  {
    key: 'price',
    label: 'Selling price',
    isNumber: true,
    canSort: true,
    render: (vehicle) =>
      formatPrice(vehicle.sellingPrice) || <span className="text-muted">Not set</span>,
  },
];

const ACTIONS = {
  key: 'actions',
  label: 'Actions',
  isActions: true,
  isBlank: (vehicle) => !managerStep(vehicle),
  render: (vehicle) => {
    const step = managerStep(vehicle);
    if (!step) return null;
    return (
      <Link
        to={step.to}
        aria-label={`${step.label}: ${vehicleName(vehicle)}`}
        className="ws-button"
      >
        {step.label}
      </Link>
    );
  },
};

export default function VehiclesPage() {
  const { user } = useAuth();
  const vehicles = useStaffVehicles();
  const isManager = user.role === ROLE.BRANCH_MANAGER;
  // The repairs page sends a message here after the work is complete.
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message);

  return (
    <div>
      <title>Vehicles | AK Motors</title>
      <PageHeader
        title="Vehicles"
        text={vehicles.data ? describeVehicles(vehicles.data) : 'The vehicles at your branch.'}
      />
      <VehicleList
        query={vehicles}
        columns={isManager ? [...COLUMNS, ACTIONS] : COLUMNS}
        defaultSort={{ key: 'received', isDown: true }}
        caption="Vehicles of your branch"
      />
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
