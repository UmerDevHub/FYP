import { INSPECTION_STATUS, SELL_REQUEST_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { Banknote, ClipboardCheck, Hourglass, Inbox, Tag, Timer } from 'lucide-react';
import { formatPrice } from '../../lib/format.js';
import { useInspections } from '../inspections/inspectionHooks.js';
import { useBranchSellRequests } from '../staff/staffHooks.js';
import { useStaffVehicles, useStock } from '../vehicles/vehicleHooks.js';
import ArrivalsChart from './parts/ArrivalsChart.jsx';
import CarsTable from './parts/CarsTable.jsx';
import Donut from './parts/Donut.jsx';
import ListPanel from './parts/ListPanel.jsx';
import StatCard from './parts/StatCard.jsx';
import { shortDate, shortRupees } from './parts/words.js';
import { countByAge, inStock } from './stockCharts.js';

const SHOWN = 4;

// Branch manager: decisions waiting, and the health of the stock.
export default function ManagerDashboard({ branchId }) {
  const requests = useBranchSellRequests();
  const inspections = useInspections();
  const cars = useStaffVehicles();
  const stock = useStock(`branchId=${branchId}`);

  const pending = (requests.data ?? []).filter(
    (item) => item.status === SELL_REQUEST_STATUS.PENDING,
  );
  const toApprove = (inspections.data ?? []).filter(
    (item) => item.status === INSPECTION_STATUS.SUBMITTED,
  );
  const forSale = (cars.data ?? []).filter((car) => car.status === VEHICLE_STATUS.READY_FOR_SALE);
  const value = forSale.reduce((sum, car) => sum + Number(car.sellingPrice ?? 0), 0);
  const lot = inStock(stock.data ?? []);

  // Inspections first: a car waits on the lot until its inspection is approved.
  const decisions = [
    ...toApprove.map((item) => ({
      key: `inspection-${item.id}`,
      Icon: ClipboardCheck,
      tone: 'green',
      title: `${item.year} ${item.make} ${item.model}`,
      detail: `Checked by ${item.inspectorName} on ${shortDate(item.submittedAt ?? item.createdAt)}`,
      tag: 'Inspection',
      to: `/staff/inspections/${item.id}`,
    })),
    ...pending.map((item) => ({
      key: `request-${item.id}`,
      Icon: Inbox,
      tone: 'amber',
      title: `${item.year} ${item.make} ${item.model}`,
      detail: `${item.customerName} asks ${formatPrice(item.expectedPrice)}`,
      tag: 'Sell request',
      to: '/staff/sell-requests',
    })),
  ].slice(0, SHOWN);

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          Icon={ClipboardCheck}
          tone="orange"
          label="Inspections to approve"
          value={inspections.data && toApprove.length}
          to="/staff/inspections"
        />
        <StatCard
          Icon={Inbox}
          tone="amber"
          label="Sell requests to decide"
          value={requests.data && pending.length}
          to="/staff/sell-requests"
        />
        <StatCard
          Icon={Tag}
          tone="green"
          label="Cars for sale"
          value={cars.data && forSale.length}
          to={`/staff/vehicles?status=${VEHICLE_STATUS.READY_FOR_SALE}`}
        />
        <StatCard
          Icon={Banknote}
          tone="dark"
          label="Value of cars for sale"
          value={cars.data && shortRupees(value)}
          to={`/staff/vehicles?status=${VEHICLE_STATUS.READY_FOR_SALE}`}
        />
      </ul>

      <div className="grid gap-4 xl:grid-cols-3">
        <ArrivalsChart cars={lot} className="xl:col-span-2" />
        <Donut
          Icon={Timer}
          title="Stock by age"
          rows={countByAge(lot)}
          to={`/staff/stock?branchId=${branchId}`}
          linkLabel="Inventory"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <ListPanel
          Icon={Hourglass}
          title="Waiting for your decision"
          to="/staff/inspections"
          className="xl:col-span-2"
          queries={[inspections, requests]}
          empty="Nothing is waiting for you."
          items={decisions}
        />
        <CarsTable
          title="Oldest cars in stock"
          cars={lot}
          showBranch={false}
          carLink={(car) => `/staff/vehicles/${car.id}`}
          className="xl:col-span-3"
        />
      </div>
    </div>
  );
}
