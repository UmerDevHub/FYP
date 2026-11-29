import { ROLE } from '@v360/shared/constants';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

// The home page uses the whole width of the screen: its sections set their own width.
export function HomeLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Public pages and the pages of a logged-in customer: mobile first, one column.
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-page px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const ADMIN_LINKS = [
  { to: '/staff/users', label: 'Users' },
  { to: '/staff/branches', label: 'Branches' },
  { to: '/staff/checklist', label: 'Checklist' },
  { to: '/staff/activity', label: 'Activity log' },
];

// Only sales staff record arrivals (FR-SS-01).
function getStaffLinks(role) {
  if (role === ROLE.ADMIN) return ADMIN_LINKS;
  const links = [
    { to: '/staff/sell-requests', label: 'Sell requests' },
    { to: '/staff/inspections', label: 'Inspections' },
    { to: '/staff/vehicles', label: 'Cars' },
  ];
  if (role === ROLE.SALES_STAFF) {
    links.push({ to: '/staff/arrivals/new', label: 'Record a walk-in' });
  }
  if (role === ROLE.BRANCH_MANAGER) {
    links.push({ to: '/staff/stock', label: 'Inventory' });
  }
  return links;
}

function staffLinkClasses({ isActive }) {
  const weight = isActive ? 'font-semibold text-petrol' : 'text-ink';
  return `flex min-h-target items-center ${weight}`;
}

// Staff pages: a menu on the side on a desktop, on top on a tablet.
export function StaffLayout() {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <div className="mx-auto flex max-w-page flex-col px-4 lg:flex-row lg:gap-8">
        <nav
          aria-label="Staff menu"
          className="border-b border-line py-4 print:hidden lg:shrink-0 lg:border-r lg:border-b-0 lg:pr-8"
        >
          <ul className="flex flex-wrap gap-x-4 lg:flex-col">
            {getStaffLinks(user?.role).map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={staffLinkClasses}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-[0px] flex-1 py-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}
