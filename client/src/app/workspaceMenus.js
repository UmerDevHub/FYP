import { ROLE } from '@v360/shared/constants';
import {
  CalendarDotsIcon,
  CarProfileIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  HandCoinsIcon,
  ListChecksIcon,
  PackageIcon,
  PlusCircleIcon,
  SquaresFourIcon,
  StorefrontIcon,
  UsersIcon,
  WarehouseIcon,
} from '@phosphor-icons/react';

const OVERVIEW = { to: '/staff/dashboard', label: 'Overview', Icon: SquaresFourIcon };
const SELL_REQUESTS = { to: '/staff/sell-requests', label: 'Sell requests', Icon: HandCoinsIcon };
const APPOINTMENTS = { to: '/staff/appointments', label: 'Appointments', Icon: CalendarDotsIcon };
const INSPECTIONS = { to: '/staff/inspections', label: 'Inspections', Icon: ClipboardTextIcon };
const VEHICLES = { to: '/staff/vehicles', label: 'Vehicles', Icon: CarProfileIcon };

// These pages show one branch or all; the branch is in the address as branchId.
export const BRANCH_PAGES = ['/staff/dashboard', '/staff/stock'];

// The side menu of each role. Only sales staff record arrivals.
export const MENUS = {
  [ROLE.SALES_STAFF]: [
    { links: [OVERVIEW, SELL_REQUESTS, APPOINTMENTS, INSPECTIONS, VEHICLES] },
    {
      title: 'Add a vehicle',
      links: [
        { to: '/staff/arrivals/new', label: 'Record a walk-in', Icon: PlusCircleIcon },
        { to: '/staff/existing-stock/new', label: 'Record existing stock', Icon: PackageIcon },
      ],
    },
  ],
  [ROLE.BRANCH_MANAGER]: [
    { links: [OVERVIEW, SELL_REQUESTS, INSPECTIONS, APPOINTMENTS, VEHICLES] },
    {
      title: 'All branches',
      links: [{ to: '/staff/stock', label: 'Inventory', Icon: WarehouseIcon }],
    },
  ],
  [ROLE.ADMIN]: [
    { links: [OVERVIEW, { to: '/staff/stock', label: 'Inventory', Icon: WarehouseIcon }] },
    {
      title: 'Administration',
      links: [
        { to: '/staff/users', label: 'Users', Icon: UsersIcon },
        { to: '/staff/branches', label: 'Branches', Icon: StorefrontIcon },
        { to: '/staff/checklist', label: 'Checklist', Icon: ListChecksIcon },
        { to: '/staff/activity', label: 'Activity log', Icon: ClockCounterClockwiseIcon },
      ],
    },
  ],
};

// The pages for the search box
export function listPages(role) {
  const pages = (MENUS[role] ?? []).flatMap((section) => section.links);
  return [
    ...pages,
    { to: '/notifications', label: 'Notifications' },
    { to: '/account', label: 'My account' },
    { to: '/', label: 'View website' },
  ];
}

export function isOnPage(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}
