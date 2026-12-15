import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { INSPECTION_STATUS, SELL_REQUEST_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import {
  ClipboardTextIcon,
  HandCoinsIcon,
  HourglassIcon,
  ListChecksIcon,
} from '@phosphor-icons/react';
import { Link } from 'react-router';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import MetricStrip from '../../components/staff/MetricStrip.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import { formatPrice } from '../../lib/format.js';
import { shortDate, shortRupees } from '../../lib/shortFormat.js';
import { useInspections } from '../inspections/inspectionHooks.js';
import { useBranches } from '../sell/sellHooks.js';
import { useBranchSellRequests } from '../staff/staffHooks.js';
import { AWAITING_VIEW, countVehicles, isInStock, vehicleName } from '../vehicles/stock.js';
import { useStaffVehicles } from '../vehicles/vehicleHooks.js';
import ArrivalsChart from './ArrivalsChart.jsx';
import AttentionTable from './AttentionTable.jsx';
import {
  stockMetric,
  findBranch,
  getCount,
  getHeaderText,
  getScope,
  keepItems,
} from './stockMetrics.js';
import TaskList from './TaskList.jsx';

const SHOWN = 6;
const VEHICLES = '/staff/vehicles';

const AGE_TONES = {
  [AGEING_GROUP.FRESH]: 'pass',
  [AGEING_GROUP.AGEING]: 'info',
  [AGEING_GROUP.OLD]: 'warn',
  [AGEING_GROUP.VERY_OLD]: 'fail',
};

function StockByAge({ query, className }) {
  let stockList = [];
  if (query.data) {
    stockList = query.data;
  }
  const vehicles = keepItems(stockList, isInStock);

  const ages = [];
  for (const group of Object.values(AGEING_GROUP)) {
    ages.push({
      id: group,
      label: ageingLabel(group),
      tone: AGE_TONES[group],
      count: countVehicles(vehicles, { age: group }),
    });
  }
  const agesWithVehicles = keepItems(ages, (age) => age.count > 0);

  let sectionText;
  if (query.data) {
    sectionText = `${vehicles.length} vehicles in stock at your branch`;
  }

  return (
    <Section title="Stock by age" text={sectionText} className={className} isFlush>
      {query.isPending && <TableSkeleton label="Loading the vehicles." />}
      {query.isError && <TableError message={query.error.message} onRetry={query.refetch} />}
      {query.isSuccess && vehicles.length === 0 && (
        <TableEmpty message="No vehicle is in stock at your branch." />
      )}
      {query.isSuccess && vehicles.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="mx-5 mt-2 mb-1 flex h-5 shrink-0 gap-0.5 overflow-hidden rounded-[6px]"
          >
            {agesWithVehicles.map((age) => (
              <span
                key={age.id}
                data-tone={age.tone}
                className="ws-mark"
                style={{ flexGrow: age.count }}
              />
            ))}
          </div>
          <ul className="ws-rows flex flex-1 flex-col pb-1.5">
            {ages.map((age) => {
              let countContent = <span className="text-muted">0</span>;
              if (age.count > 0) {
                countContent = (
                  <Link
                    to={`${VEHICLES}?age=${age.id}`}
                    aria-label={`${age.label}: ${age.count}`}
                    className="ws-link min-w-6 py-1 text-right font-semibold! tabular-nums"
                  >
                    {age.count}
                  </Link>
                );
              }

              return (
                <li
                  key={age.id}
                  data-tone={age.tone}
                  className="flex min-h-12 flex-1 items-center gap-2.5 px-5"
                >
                  <span aria-hidden="true" className="ws-mark size-2.5 shrink-0 rounded-full" />
                  <span className="flex-1">{age.label}</span>
                  {countContent}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Section>
  );
}

export default function ManagerDashboard({ branchId }) {
  const requests = useBranchSellRequests();
  const inspections = useInspections();
  const vehicles = useStaffVehicles();
  const branchesQuery = useBranches();
  const branch = findBranch(branchesQuery.data, branchId);

  const pending = keepItems(requests.data, (item) => item.status === SELL_REQUEST_STATUS.PENDING);
  const toApprove = keepItems(
    inspections.data,
    (item) => item.status === INSPECTION_STATUS.SUBMITTED,
  );

  let vehicleList = [];
  if (vehicles.data) {
    vehicleList = vehicles.data;
  }

  // The price of the vehicles that are listed for sale
  let listedValue = 0;
  for (const vehicle of vehicleList) {
    if (vehicle.status === VEHICLE_STATUS.READY_FOR_SALE && vehicle.sellingPrice) {
      listedValue += Number(vehicle.sellingPrice);
    }
  }

  function metric(name) {
    return stockMetric(name, vehicles.data, VEHICLES);
  }

  let readyDetail = 'Listed';
  if (vehicles.data) {
    readyDetail = `Listed at ${shortRupees(listedValue)} in all`;
  }

  // Inspections first: a vehicle cannot be sold until its inspection is approved.
  const decisions = [];
  if (toApprove) {
    for (const item of toApprove) {
      let sentDate = item.createdAt;
      if (item.submittedAt) {
        sentDate = item.submittedAt;
      }
      decisions.push({
        key: `inspection-${item.id}`,
        title: vehicleName(item),
        detail: `Sent by ${item.inspectorName}, ${shortDate(sentDate)}`,
        badge: 'Inspection',
        Icon: ClipboardTextIcon,
        tone: 'info',
        to: `/staff/inspections/${item.id}`,
      });
    }
  }
  if (pending) {
    for (const item of pending) {
      decisions.push({
        key: `request-${item.id}`,
        title: vehicleName(item),
        detail: `${item.customerName} asks ${formatPrice(item.expectedPrice)}`,
        badge: 'Sell request',
        Icon: HandCoinsIcon,
        tone: 'warn',
        to: '/staff/sell-requests',
      });
    }
  }

  let decisionsTone = 'neutral';
  let decisionsText = 'Inspections first';
  if (decisions.length > 0) {
    decisionsTone = 'brand';
  }
  if (decisions.length > SHOWN) {
    decisionsText = `${SHOWN} of ${decisions.length}, inspections first`;
  }

  const scope = getScope(branch, 'Your branch');

  return (
    <div>
      <PageHeader title="Overview" text={getHeaderText(scope, vehicles)} />
      <div className="flex flex-col gap-5">
        <MetricStrip
          label={`Numbers of ${scope}`}
          metrics={[
            {
              label: 'Inspections',
              Icon: ClipboardTextIcon,
              tone: 'brand',
              detail: 'Wait for your approval',
              value: getCount(toApprove),
              to: `/staff/inspections?status=${INSPECTION_STATUS.SUBMITTED}`,
            },
            {
              label: 'Sell requests',
              Icon: HandCoinsIcon,
              tone: 'brand',
              detail: 'Wait for your decision',
              value: getCount(pending),
              to: `/staff/sell-requests?status=${SELL_REQUEST_STATUS.PENDING}`,
            },
            { ...metric('ready'), detail: readyDetail },
            metric('awaiting'),
            metric('old'),
          ]}
        />
        <div className="grid gap-5 xl:grid-cols-5">
          <TaskList
            title="Waiting for your decision"
            Icon={ListChecksIcon}
            tone={decisionsTone}
            text={decisionsText}
            queries={[inspections, requests]}
            empty="Nothing is waiting for you."
            items={decisions.slice(0, SHOWN)}
            className="xl:col-span-2"
          />
          <AttentionTable
            query={vehicles}
            vehicles={vehicleList}
            linkTo={(vehicle) => `${VEHICLES}/${vehicle.id}`}
            allLink={`${VEHICLES}?status=${AWAITING_VIEW}`}
            className="xl:col-span-3"
          />
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <StockByAge query={vehicles} className="xl:col-span-2" />
          <ArrivalsChart vehicles={vehicles.data} className="xl:col-span-3" />
        </div>
      </div>
    </div>
  );
}
