import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import {
  Bell,
  Building2,
  CalendarDays,
  CarFront,
  ClipboardCheck,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  ListChecks,
  PackagePlus,
  CirclePlus,
  UserRound,
  Users,
  Package,
} from 'lucide-react';

const DASHBOARD = { to: '/staff/dashboard', label: 'Dashboard', Icon: LayoutDashboard };
const SELL_REQUESTS = { to: '/staff/sell-requests', label: 'Sell requests', Icon: Inbox };
const APPOINTMENTS = { to: '/staff/appointments', label: 'Appointments', Icon: CalendarDays };
const INSPECTIONS = { to: '/staff/inspections', label: 'Inspections', Icon: ClipboardCheck };

// The cars of one branch, with a shortcut to each status that needs work.
const BRANCH_CARS = {
  to: '/staff/vehicles',
  label: 'Cars',
  Icon: CarFront,
  children: [
    { to: '/staff/vehicles', label: 'All cars' },
    { to: `/staff/vehicles?status=${VEHICLE_STATUS.RECEIVED}`, label: 'Received' },
    { to: `/staff/vehicles?status=${VEHICLE_STATUS.RECONDITIONING}`, label: 'Reconditioning' },
    { to: `/staff/vehicles?status=${VEHICLE_STATUS.READY_FOR_SALE}`, label: 'Ready for sale' },
  ],
};

// The same for every role, at the bottom of the menu.
const SETTINGS = {
  title: 'Settings',
  links: [
    { to: '/notifications', label: 'Notifications', Icon: Bell },
    { to: '/account', label: 'My account', Icon: UserRound },
    { to: '/', label: 'View website', Icon: Globe },
  ],
};

const stockWith = (status) => `/staff/stock?status=${status}`;
const usersWith = (role) => `/staff/users?role=${role}`;

// The side menu of each role. Only sales staff record arrivals (FR-SS-01).
export const MENUS = {
  [ROLE.SALES_STAFF]: [
    { title: 'Main', links: [DASHBOARD, SELL_REQUESTS, APPOINTMENTS, INSPECTIONS, BRANCH_CARS] },
    {
      title: 'Add a car',
      links: [
        { to: '/staff/arrivals/new', label: 'Record a walk-in', Icon: CirclePlus },
        { to: '/staff/existing-stock/new', label: 'Record existing stock', Icon: PackagePlus },
      ],
    },
    SETTINGS,
  ],
  [ROLE.BRANCH_MANAGER]: [
    { title: 'Main', links: [DASHBOARD, SELL_REQUESTS, INSPECTIONS, APPOINTMENTS] },
    {
      title: 'Branch',
      links: [BRANCH_CARS, { to: '/staff/stock', label: 'Inventory', Icon: Package }],
    },
    SETTINGS,
  ],
  [ROLE.ADMIN]: [
    {
      title: 'Main',
      links: [
        DASHBOARD,
        {
          to: '/staff/stock',
          label: 'Inventory',
          Icon: CarFront,
          children: [
            { to: '/staff/stock', label: 'All cars' },
            { to: stockWith(VEHICLE_STATUS.READY_FOR_SALE), label: 'Ready for sale' },
            { to: stockWith(VEHICLE_STATUS.UNDER_INSPECTION), label: 'Under inspection' },
            { to: stockWith(VEHICLE_STATUS.RECONDITIONING), label: 'Reconditioning' },
          ],
        },
        {
          to: '/staff/users',
          label: 'Users',
          Icon: Users,
          children: [
            { to: '/staff/users', label: 'All users' },
            { to: usersWith(ROLE.BRANCH_MANAGER), label: 'Branch managers' },
            { to: usersWith(ROLE.SALES_STAFF), label: 'Sales staff' },
            { to: usersWith(ROLE.CUSTOMER), label: 'Customers' },
          ],
        },
        { to: '/staff/branches', label: 'Branches', Icon: Building2 },
      ],
    },
    {
      title: 'System',
      links: [
        { to: '/staff/checklist', label: 'Checklist', Icon: ListChecks },
        { to: '/staff/activity', label: 'Activity log', Icon: History },
      ],
    },
    SETTINGS,
  ],
};

// Every page of a role's menu, for the search box.
export function listPages(role) {
  const pages = [];
  for (const section of MENUS[role] ?? []) {
    for (const link of section.links) {
      pages.push({ label: link.label, to: link.to });
      for (const child of link.children ?? []) {
        if (child.to !== link.to) pages.push({ label: `${link.label}: ${child.label}`, to: child.to });
      }
    }
  }
  return pages;
}

// A link is current on its own page and on the pages under it, such as one inspection.
export function isOnPage(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}
