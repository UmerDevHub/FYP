import { CheckIcon, WarningIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import DataTable, {
  MainCell,
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import Section from '../../components/staff/Section.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import DaysInStock from '../vehicles/DaysInStock.jsx';
import { AWAITING_VIEW, hasStatus, vehicleName } from '../vehicles/stock.js';

const SHOWN = 6;

function makeColumns(linkTo, showBranch) {
  const columns = [
    {
      key: 'vehicle',
      label: 'Vehicle',
      isMain: true,
      render: (vehicle) => (
        <MainCell detail={vehicle.registrationNo}>
          <Link to={linkTo(vehicle)} className="ws-link">
            {vehicleName(vehicle)}
          </Link>
        </MainCell>
      ),
    },
    {
      key: 'branch',
      label: 'Branch',
      render: (vehicle) => (
        <span className="block">
          {vehicle.branchName}
          <span className="block text-(length:--ws-note) text-muted">{vehicle.branchCity}</span>
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (vehicle) => <VehicleStatusBadge status={vehicle.status} />,
    },
    {
      key: 'inStatus',
      label: 'Days in status',
      isNumber: true,
      render: (vehicle) => vehicle.daysInStatus,
    },
    {
      key: 'days',
      label: 'Days in stock',
      isNumber: true,
      render: (vehicle) => <DaysInStock vehicle={vehicle} />,
    },
  ];
  return showBranch ? columns : columns.filter((column) => column.key !== 'branch');
}

export default function AttentionTable({
  query,
  vehicles,
  linkTo,
  allLink,
  showBranch,
  className,
}) {
  const waiting = vehicles
    .filter((vehicle) => hasStatus(vehicle, AWAITING_VIEW))
    .sort((a, b) => b.daysInStock - a.daysInStock);

  return (
    <Section
      title="Needs attention"
      Icon={WarningIcon}
      tone={waiting.length > 0 ? 'warn' : 'neutral'}
      text="Not ready for sale yet, longest in stock first"
      className={className}
      isFlush
      actions={
        waiting.length > 0 && (
          <Link to={allLink} className="ws-button">
            View all {waiting.length}
          </Link>
        )
      }
    >
      {query.isPending && <TableSkeleton label="Loading the vehicles." />}
      {query.isError && <TableError message={query.error.message} onRetry={query.refetch} />}
      {query.isSuccess && waiting.length === 0 && (
        <TableEmpty Icon={CheckIcon} message="Every vehicle in stock is ready for sale." />
      )}
      {waiting.length > 0 && (
        <DataTable
          caption="Vehicles that need attention"
          columns={makeColumns(linkTo, showBranch)}
          rows={waiting.slice(0, SHOWN)}
        />
      )}
    </Section>
  );
}
