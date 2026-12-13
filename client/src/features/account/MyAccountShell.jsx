import { Bell, CalendarDays, Heart, Megaphone, User, UserRoundPen } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { formatDate } from '../../lib/format.js';
import { useMyDetails, useUnreadCount } from './accountHooks.js';

const TABS = [
  { to: '/my-requests', label: 'My Sell Requests', Icon: Megaphone },
  { to: '/favourites', label: 'My Saved Cars', Icon: Heart },
  { to: '/my-bookings', label: 'My Bookings', Icon: CalendarDays, isLine: true },
  { to: '/notifications', label: 'My Notifications', Icon: Bell },
  { to: '/account', label: 'My Profile', Icon: UserRoundPen },
];

function Tab({ to, label, Icon, isLine, count }) {
  return (
    <li className="min-w-fit flex-1 border-l border-line first:border-l-0">
      <NavLink
        to={to}
        className={({ isActive }) =>
          `relative flex min-h-[44px] items-center justify-center gap-1.5 border-b-[3px] px-3 pt-[3px] whitespace-nowrap ${
            isActive
              ? 'border-plate bg-plate-tint text-plate'
              : 'border-transparent hover:text-plate'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              aria-hidden="true"
              className={`size-4 ${isLine ? '' : 'fill-current'}`}
              strokeWidth={isLine ? 2 : 1.5}
            />
            {label}
            {count > 0 && (
              <span className="rounded-full bg-plate px-1.5 text-[11px] leading-4 font-bold text-white">
                {count}
              </span>
            )}
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-full left-1/2 mt-[3px] -translate-x-1/2 border-x-[5px] border-t-[5px] border-x-transparent border-t-plate max-md:hidden"
              />
            )}
          </>
        )}
      </NavLink>
    </li>
  );
}

// The box on top of every "my account" page: the person, and the tabs to the other pages.
export default function MyAccountShell({ children }) {
  const { user } = useAuth();
  const details = useMyDetails().data;
  const unread = useUnreadCount(true).data ?? 0;
  const { pathname } = useLocation();
  const tabs = useRef(null);

  // On a phone the tabs scroll sideways, so the open one is moved to the middle.
  useEffect(() => {
    const open = tabs.current.querySelector('[aria-current="page"]');
    if (!open) return;
    tabs.current.scrollLeft = open.offsetLeft - (tabs.current.clientWidth - open.offsetWidth) / 2;
  }, [pathname]);

  return (
    <div className="site-container pt-10 pb-14 max-sm:pt-4">
      <div className="border border-line bg-white">
        <div className="flex items-center gap-6 px-12 pt-10 pb-8 max-sm:gap-4 max-sm:px-4 max-sm:py-5">
          <span
            aria-hidden="true"
            className="flex size-[100px] shrink-0 items-end justify-center overflow-hidden rounded-full border-[3px] border-[#f3dccd] bg-[#e7cdbd] text-white max-sm:size-[72px]"
          >
            <User className="size-[84%] fill-current" strokeWidth={1.5} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-[22px] leading-tight font-bold text-petrol max-sm:text-[19px]">
              {details?.name ?? user.name}
            </p>
            <p className="mt-1">
              {details?.createdAt ? `Member Since ${formatDate(details.createdAt)}` : ' '}
            </p>
            <p className="mt-2 text-[12.5px] text-plate max-sm:text-[14px]">
              <Link to="/account" className="hover:underline">
                Edit Profile
              </Link>
              <span aria-hidden="true" className="text-ink">
                {' '}
                |{' '}
              </span>
              <Link to="/account#password" className="hover:underline">
                Change Password
              </Link>
            </p>
          </div>
        </div>
        <nav
          ref={tabs}
          aria-label="My account"
          className="relative border-t border-line max-md:overflow-x-auto"
        >
          <ul className="flex">
            {TABS.map((tab) => (
              <Tab key={tab.to} {...tab} count={tab.to === '/notifications' ? unread : 0} />
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-10 max-sm:mt-5">{children}</div>
    </div>
  );
}

// The title of one tab, with a button on the right.
export function AccountHeading({ title, children }) {
  return (
    <div className="mb-4 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h1 className="site-heading">{title}</h1>
      {children}
    </div>
  );
}
