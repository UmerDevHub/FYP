import {
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPE,
  INSPECTION_STATUS,
  VEHICLE_STATUS,
} from '@v360/shared/constants';
import {
  CalendarClock,
  CarFront,
  ClipboardList,
  KeyRound,
  PieChart,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useBranchAppointments } from '../appointments/appointmentHooks.js';
import { useInspections } from '../inspections/inspectionHooks.js';
import { useStaffVehicles } from '../vehicles/vehicleHooks.js';
import ArrivalsChart from './parts/ArrivalsChart.jsx';
import Donut from './parts/Donut.jsx';
import ListPanel from './parts/ListPanel.jsx';
import StatCard from './parts/StatCard.jsx';
import { shortDateTime } from './parts/words.js';
import { countByStatus } from './stockCharts.js';

const OPEN = [APPOINTMENT_STATUS.REQUESTED, APPOINTMENT_STATUS.CONFIRMED];
const TO_FINISH = [INSPECTION_STATUS.RETURNED, INSPECTION_STATUS.DRAFT];
const SHOWN = 4;

function appointmentItem(item) {
  const isTestDrive = item.type === APPOINTMENT_TYPE.TEST_DRIVE;
  const car = isTestDrive
    ? `${item.vehicleMake} ${item.vehicleModel}`
    : `${item.carMake} ${item.carModel}`;
  const isWaiting = item.status === APPOINTMENT_STATUS.REQUESTED;
  return {
    key: item.id,
    Icon: isTestDrive ? KeyRound : Search,
    tone: isWaiting ? 'orange' : 'green',
    title: `${isTestDrive ? 'Test drive' : 'Inspection'}: ${car}`,
    detail: `${item.contactName} on ${shortDateTime(item.slotStart)}`,
    tag: isWaiting ? 'To confirm' : 'Confirmed',
    to: '/staff/appointments',
  };
}

// Sales staff: what to do today.
export default function SalesDashboard() {
  const cars = useStaffVehicles();
  const appointments = useBranchAppointments();
  const inspections = useInspections();

  const carList = cars.data ?? [];
  const waiting = carList.filter((car) => car.status === VEHICLE_STATUS.RECEIVED);
  const forSale = carList.filter((car) => car.status === VEHICLE_STATUS.READY_FOR_SALE);
  const upcoming = (appointments.data ?? [])
    .filter((item) => OPEN.includes(item.status))
    .sort((a, b) => a.slotStart.localeCompare(b.slotStart));
  const toConfirm = upcoming.filter((item) => item.status === APPOINTMENT_STATUS.REQUESTED);
  const toFix = (inspections.data ?? []).filter((item) => TO_FINISH.includes(item.status));

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          Icon={CalendarClock}
          tone="orange"
          label="Bookings to confirm"
          value={appointments.data && toConfirm.length}
          to="/staff/appointments"
        />
        <StatCard
          Icon={ClipboardList}
          tone="amber"
          label="Waiting for inspection"
          value={cars.data && waiting.length}
          to={`/staff/vehicles?status=${VEHICLE_STATUS.RECEIVED}`}
        />
        <StatCard
          Icon={RotateCcw}
          tone="red"
          label="Inspections to finish"
          value={inspections.data && toFix.length}
          to="/staff/inspections"
        />
        <StatCard
          Icon={CarFront}
          tone="green"
          label="Cars for sale"
          value={cars.data && forSale.length}
          to={`/staff/vehicles?status=${VEHICLE_STATUS.READY_FOR_SALE}`}
        />
      </ul>

      <div className="grid gap-4 xl:grid-cols-3">
        <ArrivalsChart cars={carList} className="xl:col-span-2" />
        <Donut
          Icon={PieChart}
          title="Your branch cars"
          rows={countByStatus(carList)}
          to="/staff/vehicles"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <ListPanel
          Icon={CalendarClock}
          title="Upcoming appointments"
          to="/staff/appointments"
          className="xl:col-span-3"
          queries={[appointments]}
          empty="No appointments are coming up."
          items={upcoming.slice(0, SHOWN).map(appointmentItem)}
        />
        <ListPanel
          Icon={RotateCcw}
          title="Inspections to finish"
          to="/staff/inspections"
          className="xl:col-span-2"
          queries={[inspections]}
          empty="Nothing to finish. Well done."
          items={toFix.slice(0, SHOWN).map((item) => {
            const isReturned = item.status === INSPECTION_STATUS.RETURNED;
            return {
              key: item.id,
              Icon: isReturned ? RotateCcw : ClipboardList,
              tone: isReturned ? 'red' : 'grey',
              title: `${item.year} ${item.make} ${item.model}`,
              detail: item.reviewRemarks ?? `${item.registrationNo} has not been sent yet`,
              tag: isReturned ? 'Returned' : 'Draft',
              to: `/staff/inspections/${item.id}`,
            };
          })}
        />
      </div>
    </div>
  );
}
