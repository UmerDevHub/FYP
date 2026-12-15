import { Link, useSearchParams } from 'react-router';
import DataTable, {
  MainCell,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import { entryLook } from '../../components/staff/eventLooks.js';
import MetricStrip from '../../components/staff/MetricStrip.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import { sentence, shortDateTime } from '../../lib/shortFormat.js';
import { useActivity, useAllBranches } from '../admin/adminHooks.js';
import { useRecordNames } from '../admin/recordNames.js';
import { toWords } from '../admin/toWords.js';
import StockCount from '../vehicles/StockCount.jsx';
import { AWAITING_VIEW, countVehicles } from '../vehicles/stock.js';
import { useStock } from '../vehicles/vehicleHooks.js';
import ArrivalsChart from './ArrivalsChart.jsx';
import AttentionTable from './AttentionTable.jsx';
import {
  STOCK_METRICS,
  stockMetric,
  findBranch,
  getHeaderText,
  getScope,
  keepItems,
} from './stockMetrics.js';
import TaskList from './TaskList.jsx';

const STOCK = '/staff/stock';

function BranchComparison({ branches, stock, className }) {
  let vehicles = [];
  if (stock.data) {
    vehicles = stock.data;
  }
  let branchList = [];
  if (branches.data) {
    branchList = branches.data;
  }

  // A closed branch is listed only while vehicles still stand there.
  const rows = [];
  for (const branch of branchList) {
    const branchVehicles = keepItems(vehicles, (vehicle) => vehicle.branchId === branch.id);
    if (branch.isActive || branchVehicles.length > 0) {
      rows.push({ ...branch, vehicles: branchVehicles });
    }
  }

  function toneOf(key) {
    if (key === 'old') return 'fail';
    return undefined;
  }

  const columns = [
    {
      key: 'branch',
      label: 'Branch',
      isMain: true,
      render: (branch) => <MainCell detail={branch.city}>{branch.name}</MainCell>,
    },
  ];
  const totals = { branch: 'All branches' };
  for (const [key, { label, filter }] of Object.entries(STOCK_METRICS)) {
    columns.push({
      key,
      label,
      isNumber: true,
      render: (branch) => (
        <StockCount
          count={countVehicles(branch.vehicles, filter)}
          label={`${label} at ${branch.name}`}
          filter={filter}
          branchId={branch.id}
          tone={toneOf(key)}
        />
      ),
    });
    totals[key] = (
      <StockCount
        count={countVehicles(vehicles, filter)}
        label={`${label}, all branches`}
        filter={filter}
        tone={toneOf(key)}
      />
    );
  }

  let failed = null;
  if (branches.isError) {
    failed = branches;
  } else if (stock.isError) {
    failed = stock;
  }
  const isReady = branches.isSuccess && stock.isSuccess;

  return (
    <Section
      title="Branch comparison"
      text="Always all branches. A number opens its vehicles"
      className={className}
      isFlush
    >
      {failed && <TableError message={failed.error.message} onRetry={failed.refetch} />}
      {!failed && !isReady && <TableSkeleton label="Loading the branches." />}
      {isReady && (
        <DataTable caption="Branch comparison" columns={columns} rows={rows} totals={totals} />
      )}
    </Section>
  );
}

function RecentActivity() {
  const activity = useActivity('limit=6');
  const nameRecord = useRecordNames();

  const items = [];
  if (activity.data) {
    for (const entry of activity.data.data) {
      const { name, to } = nameRecord(entry);

      let userName = 'the system';
      if (entry.userName) {
        userName = entry.userName;
      }

      items.push({
        key: entry.id,
        ...entryLook(entry),
        title: sentence(toWords(entry.action)),
        detail: `${name}, by ${userName}`,
        tag: shortDateTime(entry.createdAt),
        to,
      });
    }
  }

  return (
    <TaskList
      title="Recent activity"
      text="Always all branches, newest first"
      queries={[activity]}
      empty="Nothing has been changed yet."
      action={
        <Link to="/staff/activity" className="ws-button">
          Full log
        </Link>
      }
      items={items}
    />
  );
}

export default function AdminDashboard() {
  const [params] = useSearchParams();
  const stock = useStock('');
  const branches = useAllBranches();

  // The branch chosen in the menu. Empty means all branches.
  let branchId = '';
  if (params.get('branchId')) {
    branchId = params.get('branchId');
  }

  const branch = findBranch(branches.data, branchId);
  const vehicles = keepItems(stock.data, (item) => !branchId || String(item.branchId) === branchId);

  const metrics = [];
  for (const name of Object.keys(STOCK_METRICS)) {
    metrics.push(stockMetric(name, vehicles, STOCK, branchId));
  }

  let vehicleList = [];
  if (vehicles) {
    vehicleList = vehicles;
  }
  let allLink = `${STOCK}?status=${AWAITING_VIEW}`;
  if (branchId) {
    allLink = `${allLink}&branchId=${branchId}`;
  }

  const scope = getScope(branch, 'All branches');

  return (
    <div>
      <PageHeader title="Overview" text={getHeaderText(scope, stock)} />
      <div className="flex flex-col gap-5">
        <MetricStrip label={`Stock of ${scope}`} metrics={metrics} />
        <div className="grid gap-5 xl:grid-cols-3">
          <AttentionTable
            query={stock}
            vehicles={vehicleList}
            linkTo={(vehicle) => `/staff/vehicles/${vehicle.id}/history`}
            allLink={allLink}
            showBranch={!branchId}
            className="xl:col-span-2"
          />
          <RecentActivity />
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <BranchComparison branches={branches} stock={stock} className="xl:col-span-3" />
          <ArrivalsChart vehicles={vehicles} className="xl:col-span-2" />
        </div>
      </div>
    </div>
  );
}
