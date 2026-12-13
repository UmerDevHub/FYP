import { ROLE } from '@v360/shared/constants';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import BrandLogo from '../components/BrandLogo.jsx';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { useAuth } from './AuthProvider.jsx';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/cars', label: 'Buy a car' },
  { to: '/sell', label: 'Sell your car' },
];

const CUSTOMER_PAGES = [
  { to: '/account', label: 'My profile', Icon: User },
  { to: '/my-requests', label: 'My sell requests', Icon: Inbox },
  { to: '/my-bookings', label: 'My bookings', Icon: CalendarClock },
  { to: '/favourites', label: 'Saved cars', Icon: Heart },
];

const STAFF_PAGES = [
  { to: '/staff', label: 'Staff dashboard', Icon: LayoutDashboard },
  { to: '/account', label: 'My profile', Icon: User },
];

const ICON_BUTTON =
  'relative inline-flex size-target items-center justify-center rounded-full text-petrol transition-colors hover:bg-petrol-tint';

function navClasses({ isActive }) {
  const mark = isActive ? 'border-plate text-petrol' : 'border-transparent text-muted';
  return `flex h-full items-center border-b-2 text-[15px] font-semibold transition-colors hover:text-petrol ${mark}`;
}

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function menuRow({ isActive }) {
  return `flex min-h-target w-full items-center gap-3 px-4 text-[14px] font-medium hover:bg-paper ${
    isActive ? 'text-plate' : 'text-petrol'
  }`;
}

// The person's own pages, behind their picture.
function AccountMenu() {
  const { user, logOut } = useAuth();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const pages = user.role === ROLE.CUSTOMER ? CUSTOMER_PAGES : STAFF_PAGES;

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function close(event) {
      if (event.key === 'Escape' || !ref.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [isOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label="My account menu"
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-target cursor-pointer items-center gap-2 rounded-lg border border-line bg-white py-1 pr-3 pl-1 hover:border-petrol/30"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-petrol text-[12px] font-bold text-white">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-[130px] truncate text-[14px] font-semibold text-petrol sm:block">
          {user.name}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-[14px] font-bold text-petrol">{user.name}</p>
            <p className="truncate text-[13px] text-muted">{user.email}</p>
          </div>
          <ul className="py-1">
            {pages.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink to={to} className={menuRow}>
                  <Icon aria-hidden="true" className="size-4 text-muted" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={logOut}
            className="flex min-h-12 w-full cursor-pointer items-center gap-3 border-t border-line px-4 text-[14px] font-medium text-fail hover:bg-fail/5"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

// The one header of the home page, the public pages and the customer's pages.
export default function SiteHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const unread = useUnreadCount(Boolean(user)).data ?? 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const isCustomer = user?.role === ROLE.CUSTOMER;

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white print:hidden">
      <div className="mx-auto flex h-[72px] max-w-page items-center gap-3 px-4 sm:px-8 lg:px-12">
        <Link to="/" className="flex min-h-target shrink-0 items-center">
          <BrandLogo tone="dark" />
        </Link>

        <nav aria-label="Main menu" className="ml-10 hidden h-full md:block">
          <ul className="flex h-full gap-8">
            {NAV.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={navClasses}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isCustomer && (
            <Link
              to="/favourites"
              aria-label="Saved cars"
              className={`${ICON_BUTTON} max-sm:hidden`}
            >
              <Heart aria-hidden="true" className="size-5" />
            </Link>
          )}
          {user && (
            <Link
              to="/notifications"
              aria-label={unread > 0 ? `Notifications (${unread} unread)` : 'Notifications'}
              className={ICON_BUTTON}
            >
              <Bell aria-hidden="true" className="size-5" />
              {unread > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] rounded-full bg-plate px-1 text-center text-[11px] leading-[18px] font-bold text-white">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </Link>
          )}
          {user ? (
            <AccountMenu />
          ) : (
            <>
              <Link
                to="/login"
                className="hidden min-h-target items-center px-4 text-[15px] font-semibold text-petrol hover:text-plate sm:flex"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-target items-center rounded-lg bg-plate px-5 text-[14px] font-semibold text-white hover:brightness-95"
              >
                Register
              </Link>
            </>
          )}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
            className={`${ICON_BUTTON} cursor-pointer md:hidden`}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile menu" className="border-t border-line py-2 md:hidden">
          <ul>
            {[...NAV, ...(user ? [] : [{ to: '/login', label: 'Log in' }])].map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={menuRow}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
