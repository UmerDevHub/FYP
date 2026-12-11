import { VEHICLE_STATUS } from '@v360/shared/constants';
import {
  Building2,
  CarFront,
  ClipboardCheck,
  Clock,
  Inbox,
  MapPin,
  Settings,
  Tag,
  UserRound,
  Users,
} from 'lucide-react';
import { useActivity, useAllBranches, useUsers } from '../admin/adminHooks.js';
import { toWords } from '../admin/toWords.js';
import { useStock } from '../vehicles/vehicleHooks.js';
import ArrivalsChart from './parts/ArrivalsChart.jsx';
import CarsTable from './parts/CarsTable.jsx';
import Donut from './parts/Donut.jsx';
import ListPanel from './parts/ListPanel.jsx';
import StatCard from './parts/StatCard.jsx';
import { shortDate, sentence } from './parts/words.js';
import { inStock } from './stockCharts.js';

// The icon and the colour of a log entry, by the kind of record it changed.
const KINDS = {
  vehicle: { Icon: CarFront, tone: 'orange' },
  inspection: { Icon: ClipboardCheck, tone: 'green' },
  sellRequest: { Icon: Inbox, tone: 'amber' },
  user: { Icon: UserRound, tone: 'orange' },
};
const OTHER = { Icon: Settings, tone: 'grey' };

// Admin: the whole company at a glance.
export default function AdminDashboard() {
  const stock = useStock('');
  const branches = useAllBranches();
  const users = useUsers('limit=50');
  const activity = useActivity('limit=4');

  const lot = inStock(stock.data ?? []);
  const forSale = lot.filter((car) => car.status === VEHICLE_STATUS.READY_FOR_SALE);
  const people = users.data?.data ?? [];
  const activeBranches = (branches.data ?? []).filter((branch) => branch.isActive);
  const perBranch = activeBranches.map((branch) => ({
    label: `${branch.name}, ${branch.city}`,
    value: lot.filter((car) => car.branchName === branch.name).length,
  }));

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          Icon={CarFront}
          tone="orange"
          label="Cars in stock"
          value={stock.data && lot.length}
          to="/staff/stock"
        />
        <StatCard
          Icon={Tag}
          tone="amber"
          label="Cars for sale"
          value={stock.data && forSale.length}
          to={`/staff/stock?status=${VEHICLE_STATUS.READY_FOR_SALE}`}
        />
        <StatCard
          Icon={Users}
          tone="green"
          label="Active users"
          value={users.data && people.filter((person) => person.isActive).length}
          to="/staff/users"
        />
        <StatCard
          Icon={MapPin}
          tone="red"
          label="Active branches"
          value={branches.data && activeBranches.length}
          to="/staff/branches"
        />
      </ul>

      <div className="grid gap-4 xl:grid-cols-3">
        <ArrivalsChart cars={lot} className="xl:col-span-2" />
        <Donut
          Icon={Building2}
          title="Stock by branch"
          rows={perBranch}
          othersLabel="Other branches"
          to="/staff/branches"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <ListPanel
          Icon={Clock}
          title="Recent activity"
          to="/staff/activity"
          className="xl:col-span-2"
          queries={[activity]}
          empty="No activity yet."
          items={(activity.data?.data ?? []).map((entry) => ({
            key: entry.id,
            ...(KINDS[entry.entityType] ?? OTHER),
            title: sentence(toWords(entry.action)),
            detail: entry.userName
              ? `By ${entry.userName} on ${shortDate(entry.createdAt)}`
              : `On ${shortDate(entry.createdAt)}`,
            tag: sentence(toWords(entry.entityType)),
            to: '/staff/activity',
          }))}
        />
        <CarsTable
          title="Cars in stock"
          cars={lot}
          carLink={(car) => `/staff/vehicles/${car.id}/history`}
          className="xl:col-span-3"
        />
      </div>
    </div>
  );
}
