import { AGEING_GROUP } from '@v360/shared/ageing';
import { APPOINTMENT_STATUS } from '@v360/shared/constants';
import { CalendarClock, Check, ChevronsUpDown, MapPin, Timer } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import Popover, { POPOVER_ITEM } from '../components/Popover.jsx';
import { useAllBranches } from '../features/admin/adminHooks.js';
import { useBranchAppointments } from '../features/appointments/appointmentHooks.js';
import { inStock } from '../features/dashboard/stockCharts.js';
import { useBranches } from '../features/sell/sellHooks.js';
import { useStock } from '../features/vehicles/vehicleHooks.js';

function BranchMark() {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#17171a] text-white">
      <MapPin aria-hidden="true" className="size-3.5" />
    </span>
  );
}

// Admin: which branch to look at. Choosing one opens its cars.
export function BranchPicker({ onNavigate }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const branches = useAllBranches().data ?? [];
  const chosenId = pathname === '/staff/stock' && new URLSearchParams(search).get('branchId');
  const chosen = branches.find((branch) => String(branch.id) === chosenId);

  function choose(path, close) {
    close();
    onNavigate?.();
    navigate(path);
  }

  return (
    <Popover
      align="left"
      label="Choose a branch"
      buttonClassName="ws-button ws-row h-11 w-full justify-between px-2.5"
      button={
        <>
          <span className="flex min-w-0 items-center gap-2.5">
            <BranchMark />
            <span className="truncate">{chosen ? chosen.name : 'All branches'}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted" />
        </>
      }
    >
      {(close) => (
        <>
          <button type="button" onClick={() => choose('/staff/stock', close)} className={POPOVER_ITEM}>
            All branches
            {!chosen && <Check aria-hidden="true" className="size-4" />}
          </button>
          {branches.map((branch) => (
            <button
              key={branch.id}
              type="button"
              onClick={() => choose(`/staff/stock?branchId=${branch.id}`, close)}
              className={POPOVER_ITEM}
            >
              {branch.name}, {branch.city}
              {chosen?.id === branch.id && <Check aria-hidden="true" className="size-4" />}
            </button>
          ))}
        </>
      )}
    </Popover>
  );
}

// Managers and sales staff work at one branch: its name, not a choice.
export function BranchName({ branchId }) {
  const branch = useBranches().data?.find((item) => item.id === branchId);

  return (
    <div className="ws-card flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium text-petrol shadow-none">
      <BranchMark />
      <span className="min-w-0">
        <span className="block truncate">{branch ? branch.name : 'Your branch'}</span>
      </span>
      {branch && <span className="ml-auto truncate text-[12px] text-muted">{branch.city}</span>}
    </div>
  );
}

// The grey card at the bottom of the menu: one thing that needs attention.
function SideCard({ Icon, title, badge, children, to, action, onNavigate }) {
  return (
    <div className="rounded-2xl bg-[var(--ws-active)] p-3.5">
      <p className="flex items-center gap-2 text-[14px] font-semibold text-petrol">
        <Icon aria-hidden="true" className="size-[18px] text-[var(--ws-orange)]" />
        {title}
        <span className="rounded-md bg-[#c2410c] px-2 py-0.5 text-[12px] font-medium text-white tabular-nums">
          {badge}
        </span>
      </p>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{children}</p>
      <Link
        to={to}
        onClick={onNavigate}
        className="ws-row mt-3 flex h-9 items-center justify-center rounded-[10px] bg-[#1f1f22] text-[13px] font-semibold text-white ring-1 ring-white/10 hover:bg-black"
      >
        {action}
      </Link>
    </div>
  );
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

// Admin and managers: the cars that need a decision about their price.
export function AgeingCard({ branchId, onNavigate }) {
  const filter = branchId ? `branchId=${branchId}` : '';
  const stock = useStock(filter);
  if (!stock.data) return null;
  const old = inStock(stock.data).filter((car) =>
    [AGEING_GROUP.OLD, AGEING_GROUP.VERY_OLD].includes(car.ageingGroup),
  );

  return (
    <SideCard
      Icon={Timer}
      title="Ageing"
      badge="Stock"
      to={`/staff/stock${filter ? `?${filter}` : ''}`}
      action="View inventory"
      onNavigate={onNavigate}
    >
      <strong className="font-semibold text-petrol">
        {plural(old.length, 'car', 'cars')}
      </strong>{' '}
      {old.length === 1 ? 'has' : 'have'} been in stock for more than 60 days.
    </SideCard>
  );
}

// Sales staff: the bookings a customer is waiting on.
export function BookingsCard({ onNavigate }) {
  const appointments = useBranchAppointments();
  if (!appointments.data) return null;
  const waiting = appointments.data.filter((item) => item.status === APPOINTMENT_STATUS.REQUESTED);

  return (
    <SideCard
      Icon={CalendarClock}
      title="Bookings"
      badge="To confirm"
      to="/staff/appointments"
      action="Open appointments"
      onNavigate={onNavigate}
    >
      <strong className="font-semibold text-petrol">
        {plural(waiting.length, 'booking', 'bookings')}
      </strong>{' '}
      {waiting.length === 1 ? 'is' : 'are'} waiting for you to confirm.
    </SideCard>
  );
}
