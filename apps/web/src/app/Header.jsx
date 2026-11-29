import { ROLE } from '@v360/shared/constants';
import { Link, NavLink } from 'react-router';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { useAuth } from './AuthProvider.jsx';

const STAFF_ROLES = [ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER, ROLE.ADMIN];

// Everyone sees the public links. A customer also sees their account; staff see their area.
function getMenuLinks(role, unreadCount) {
  const isStaff = STAFF_ROLES.includes(role);
  const links = [{ to: '/cars', label: 'Cars' }];
  // Only a customer can send a sell request; a visitor is asked to log in first.
  if (!isStaff) links.push({ to: '/sell', label: 'Sell your car' });
  if (role === ROLE.CUSTOMER) {
    links.push({ to: '/favourites', label: 'Saved cars' });
    links.push({ to: '/my-requests', label: 'My requests' });
    links.push({ to: '/account', label: 'My account' });
  }
  if (isStaff) links.push({ to: '/staff', label: 'Staff area' });
  if (role) links.push({ to: '/notifications', label: 'Notifications', count: unreadCount });
  return links;
}

// The active link gets the one small yellow mark the design allows.
function menuLinkClasses({ isActive }) {
  const underline = isActive ? 'border-plate' : 'border-transparent';
  return `flex min-h-target items-center border-b-2 px-2 ${underline}`;
}

export default function Header() {
  const { user, logOut } = useAuth();
  const unreadCount = useUnreadCount(Boolean(user)).data ?? 0;

  return (
    <header className="border-b border-petrol-light bg-petrol text-paper print:hidden">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 px-4">
        <Link to="/" className="flex min-h-target flex-col justify-center py-2 font-heading">
          <span className="text-section leading-none font-bold">AK Motors</span>
          <span className="text-small leading-none">Vehicle 360</span>
        </Link>
        <nav aria-label="Main menu">
          <ul className="flex flex-wrap gap-x-2">
            {getMenuLinks(user?.role, unreadCount).map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={menuLinkClasses}>
                  {link.label}
                  {link.count > 0 && (
                    <span className="ml-2 rounded-control bg-plate px-2 text-small font-semibold text-ink">
                      {link.count} unread
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
            <li>
              {user ? (
                <button type="button" onClick={logOut} className={menuLinkClasses({})}>
                  Log out
                </button>
              ) : (
                <NavLink to="/login" className={menuLinkClasses}>
                  Log in
                </NavLink>
              )}
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
