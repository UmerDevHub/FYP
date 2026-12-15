import {
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPE,
  INSPECTION_STATUS,
  VEHICLE_STATUS,
} from '@v360/shared/constants';
import {
  ArrowUUpLeftIcon,
  CalendarCheckIcon,
  CalendarDotsIcon,
  CarProfileIcon,
  KeyIcon,
  NotePencilIcon,
  PackageIcon,
} from '@phosphor-icons/react';
import { Link } from 'react-router';
import MetricStrip from '../../components/staff/MetricStrip.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import { shortDateTime } from '../../lib/shortFormat.js';
import { useBranchAppointments } from '../appointments/appointmentHooks.js';
import { useInspections } from '../inspections/inspectionHooks.js';
import { useBranches } from '../sell/sellHooks.js';
import { AWAITING_VIEW, countVehicles, vehicleName } from '../vehicles/stock.js';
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

const OPEN = [APPOINTMENT_STATUS.REQUESTED, APPOINTMENT_STATUS.CONFIRMED];
const TO_FINISH = [INSPECTION_STATUS.RETURNED, INSPECTION_STATUS.DRAFT];
const VEHICLES = '/staff/vehicles';
const SHOWN = 5;

function appointmentItem(item) {
  const isTestDrive = item.type === APPOINTMENT_TYPE.TEST_DRIVE;

  let title = `Inspection: ${item.carMake} ${item.carModel}`;
  let Icon = CarProfileIcon;
  if (isTestDrive) {
    title = `Test drive: ${item.vehicleMake} ${item.vehicleModel}`;
    Icon = KeyIcon;
  }

  let badge = 'Confirmed';
  let tone = 'info';
  if (item.status === APPOINTMENT_STATUS.REQUESTED) {
    badge = 'To confirm';
    tone = 'warn';
  }

  return {
    key: item.id,
    title,
    detail: `${item.contactName}, ${shortDateTime(item.slotStart)}`,
    badge,
    tone,
    Icon,
    to: '/staff/appointments',
  };
}

function inspectionItem(item) {
  let detail = `${item.registrationNo}, not sent yet`;
  if (item.reviewRemarks) {
    detail = item.reviewRemarks;
  }

  let badge = 'Draft';
  let tone = 'neutral';
  let Icon = NotePencilIcon;
  if (item.status === INSPECTION_STATUS.RETURNED) {
    badge = 'Returned';
    tone = 'warn';
    Icon = ArrowUUpLeftIcon;
  }

  return {
    key: item.id,
    title: vehicleName(item),
    detail,
    badge,
    tone,
    Icon,
    to: `/staff/inspections/${item.id}`,
  };
}

// The first rows of a list, as items for the task list
function makeItems(list, makeItem) {
  const items = [];
  if (list) {
    for (const row of list.slice(0, SHOWN)) {
      items.push(makeItem(row));
    }
  }
  return items;
}

export default function SalesDashboard({ branchId }) {
  const vehicles = useStaffVehicles();
  const appointments = useBranchAppointments();
  const inspections = useInspections();
  const branchesQuery = useBranches();
  const branch = findBranch(branchesQuery.data, branchId);

  // Open appointments, the soonest first
  const upcoming = keepItems(appointments.data, (item) => OPEN.includes(item.status));
  if (upcoming) {
    upcoming.sort((first, second) => first.slotStart.localeCompare(second.slotStart));
  }
  const toConfirm = keepItems(upcoming, (item) => item.status === APPOINTMENT_STATUS.REQUESTED);
  const toFinish = keepItems(inspections.data, (item) => TO_FINISH.includes(item.status));

  let vehicleList = [];
  let waitingCount;
  if (vehicles.data) {
    vehicleList = vehicles.data;
    waitingCount = countVehicles(vehicles.data, { status: VEHICLE_STATUS.RECEIVED });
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
              label: 'Bookings to confirm',
              Icon: CalendarCheckIcon,
              tone: 'brand',
              detail: 'Customers wait for an answer',
              value: getCount(toConfirm),
              to: '/staff/appointments',
            },
            {
              label: 'Waiting for inspection',
              Icon: PackageIcon,
              tone: 'warn',
              detail: 'Received, not inspected yet',
              value: waitingCount,
              to: `${VEHICLES}?status=${VEHICLE_STATUS.RECEIVED}`,
            },
            {
              label: 'Inspections to finish',
              Icon: NotePencilIcon,
              tone: 'info',
              detail: 'Drafts and returned ones',
              value: getCount(toFinish),
              to: '/staff/inspections',
            },
            stockMetric('ready', vehicles.data, VEHICLES),
          ]}
        />
        <div className="grid gap-5 xl:grid-cols-2">
          <TaskList
            title="Upcoming appointments"
            Icon={CalendarDotsIcon}
            text="Soonest first"
            queries={[appointments]}
            empty="No appointments are coming up."
            items={makeItems(upcoming, appointmentItem)}
            action={
              <Link to="/staff/appointments" className="ws-button">
                All appointments
              </Link>
            }
          />
          <TaskList
            title="Inspections to finish"
            Icon={NotePencilIcon}
            text="Drafts, and the ones your manager returned"
            queries={[inspections]}
            empty="No inspection is waiting for you."
            items={makeItems(toFinish, inspectionItem)}
            action={
              <Link to="/staff/inspections" className="ws-button">
                All inspections
              </Link>
            }
          />
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <AttentionTable
            query={vehicles}
            vehicles={vehicleList}
            linkTo={(vehicle) => `${VEHICLES}/${vehicle.id}`}
            allLink={`${VEHICLES}?status=${AWAITING_VIEW}`}
            className="xl:col-span-3"
          />
          <ArrivalsChart vehicles={vehicles.data} className="xl:col-span-2" />
        </div>
      </div>
    </div>
  );
}
