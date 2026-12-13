import { ROLE } from '@v360/shared/constants';
import { ClipboardCheck, Mail, Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../components/BrandLogo.jsx';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { useCarFacets } from '../features/public/publicHooks.js';
import { useBranches } from '../features/sell/sellHooks.js';
import { useAuth } from './AuthProvider.jsx';

const CUSTOMER_LINKS = [
  { to: '/account', label: 'Profile' },
  { to: '/my-requests', label: 'My Sell Requests' },
  { to: '/my-bookings', label: 'My Bookings' },
  { to: '/favourites', label: 'My Saved Cars' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/account#password', label: 'Change Password' },
];

const STAFF_LINKS = [
  { to: '/staff', label: 'Staff Dashboard' },
  { to: '/account', label: 'Profile' },
  { to: '/notifications', label: 'Notifications' },
];

const SELL_LINKS = [
  { to: '/sell', label: 'Sell Your Car' },
  { to: '/book-inspection', label: 'Book an Inspection' },
];

// The menus. paths: the addresses that underline the menu.
function makeMenus(makes) {
  return [
    {
      label: 'Used Cars',
      paths: ['/used-cars', '/cars'],
      links: [
        { to: '/used-cars', label: 'Find Used Cars' },
        { to: '/cars', label: 'All Cars for Sale' },
        ...makes.slice(0, 5).map((make) => ({
          to: `/cars?make=${encodeURIComponent(make.value)}`,
          label: `${make.value} Cars`,
        })),
      ],
    },
    {
      label: 'Sell Car',
      paths: ['/sell', '/my-requests'],
      links: [
        { to: '/sell', label: 'Sell Your Car' },
        { to: '/my-requests', label: 'My Sell Requests' },
      ],
    },
    {
      label: 'Car Inspection',
      paths: ['/book-inspection', '/my-bookings'],
      links: [
        { to: '/book-inspection', label: 'Schedule an Inspection' },
        { to: '/my-bookings', label: 'My Bookings' },
      ],
    },
    { label: 'Branches', to: '/#branches', paths: [] },
  ];
}

// The small solid triangle beside a menu name
function Caret({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block border-x-4 border-t-4 border-x-transparent border-t-current ${className}`}
    />
  );
}

// A name with a plain white menu under it. It opens with a click, with the keyboard and, where
// there is a mouse, by pointing at it.
function MenuButton({ label, links, buttonClassName, align = 'left', onLogOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const box = useRef(null);

  useEffect(() => setIsOpen(false), [location]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function close(event) {
      if (event.key === 'Escape') setIsOpen(false);
      if (event.type === 'pointerdown' && !box.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [isOpen]);

  function handlePointer(event, willOpen) {
    if (event.pointerType === 'mouse') setIsOpen(willOpen);
  }

  return (
    <div
      ref={box}
      className="relative flex h-full items-center"
      onPointerEnter={(event) => handlePointer(event, true)}
      onPointerLeave={(event) => handlePointer(event, false)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className={`cursor-pointer ${buttonClassName}`}
      >
        {label}
        <Caret />
      </button>
      {isOpen && (
        <ul
          className={`absolute top-full z-40 min-w-[200px] border border-line bg-white py-2 text-[14px] text-ink shadow-[0_3px_8px_rgb(0_0_0/0.18)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {links.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className="block px-5 py-1.5 whitespace-nowrap hover:bg-paper hover:text-plate"
              >
                {link.label}
              </Link>
            </li>
          ))}
          {onLogOut && (
            <li className="mt-2 border-t border-line pt-2">
              <button
                type="button"
                onClick={onLogOut}
                className="block w-full cursor-pointer px-5 py-1.5 text-left hover:bg-paper hover:text-plate"
              >
                Sign Out
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// The thin strip above the logo: the phone number, and who is logged in.
function TopStrip({ isDark }) {
  const { user, logOut } = useAuth();
  const unread = useUnreadCount(Boolean(user)).data ?? 0;
  const phone = useBranches().data?.find((branch) => branch.phone)?.phone;
  const links = user?.role === ROLE.CUSTOMER ? CUSTOMER_LINKS : STAFF_LINKS;

  return (
    <div
      className={`flex h-[35px] items-center justify-between border-b text-[14px] max-sm:text-[13px] ${
        isDark ? 'border-white/20' : 'border-line'
      }`}
    >
      {phone ? (
        <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 hover:text-plate">
          <Phone aria-hidden="true" className="size-4 fill-plate text-plate" />
          <span className="max-sm:hidden">Call Us:</span> {phone}
        </a>
      ) : (
        <Link to="/book-inspection" className="inline-flex items-center gap-1.5 hover:text-plate">
          <ClipboardCheck aria-hidden="true" className="size-4 text-plate" />
          Book a Car Inspection
        </Link>
      )}

      {user ? (
        <div className="flex h-full items-center gap-2.5">
          <MenuButton
            align="right"
            links={links}
            onLogOut={logOut}
            buttonClassName="inline-flex h-full items-center gap-1.5"
            label={
              <span className="max-w-[220px] truncate max-sm:max-w-[150px]">
                <span className="max-sm:hidden">Welcome </span>
                <b className="font-heading">{user.name}</b>!
              </span>
            }
          />
          <span aria-hidden="true" className="opacity-40">
            |
          </span>
          <Link
            to="/notifications"
            aria-label={unread > 0 ? `Notifications (${unread} unread)` : 'Notifications'}
            className="relative inline-flex h-full min-w-8 items-center justify-center hover:text-plate"
          >
            <Mail aria-hidden="true" className="size-4" />
            {unread > 0 && (
              <span className="absolute top-0.5 right-0 min-w-4 rounded-full bg-plate px-1 text-center text-[10px] leading-4 font-bold text-white">
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </Link>
        </div>
      ) : (
        <div className="flex h-full items-center gap-2.5">
          <Link to="/register" className="flex h-full items-center hover:text-plate">
            Sign Up
          </Link>
          <span aria-hidden="true" className="opacity-40">
            |
          </span>
          <Link to="/login" className="flex h-full items-center hover:text-plate">
            Sign In
          </Link>
        </div>
      )}
    </div>
  );
}

// Every menu as one open list, for a phone
function MobileMenu({ menus }) {
  return (
    <nav
      aria-label="Mobile menu"
      className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-96px)] overflow-y-auto border-t border-line bg-white text-ink shadow-lg lg:hidden"
    >
      {menus.map((menu) => (
        <div key={menu.label} className="border-b border-line px-4 py-2">
          <p className="py-1.5 font-heading text-[14px] font-bold text-petrol uppercase">
            {menu.label}
          </p>
          <ul>
            {(menu.links ?? [{ to: menu.to, label: 'See our branches' }]).map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="flex min-h-11 items-center pl-3 text-[15px]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

// The header of every customer page. On the home page it lies on the dark picture.
export default function SiteHeader({ isDark = false }) {
  const location = useLocation();
  const makes = useCarFacets().data?.make ?? [];
  const [menuOpen, setMenuOpen] = useState(false);
  const menus = makeMenus(makes);

  useEffect(() => setMenuOpen(false), [location]);

  return (
    <header
      className={`relative z-30 text-[16px] print:hidden ${
        isDark ? 'text-white' : 'bg-white text-ink'
      }`}
    >
      <div className="site-wide">
        <TopStrip isDark={isDark} />

        <div className="flex h-[66px] items-center">
          <Link to="/" className="flex shrink-0 items-center">
            <BrandLogo tone={isDark ? 'light' : 'dark'} className="h-[52px] w-auto" />
          </Link>

          <nav aria-label="Main menu" className="ml-auto h-full max-lg:hidden">
            <ul className="flex h-full">
              {menus.map((menu) => {
                const isActive = menu.paths.some((path) => location.pathname.startsWith(path));
                const classes = `inline-flex h-full items-center gap-1.5 border-b-4 px-4 pt-1 hover:text-plate ${
                  isActive ? 'border-plate' : 'border-transparent'
                }`;
                return (
                  <li key={menu.label}>
                    {menu.links ? (
                      <MenuButton label={menu.label} links={menu.links} buttonClassName={classes} />
                    ) : (
                      <Link to={menu.to} className={classes}>
                        {menu.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-4 h-10 max-lg:ml-auto">
            <MenuButton
              align="right"
              label="Sell Your Car"
              links={SELL_LINKS}
              buttonClassName="inline-flex h-10 items-center gap-2 rounded-lg bg-plate px-4 font-heading text-[16px] font-bold text-white hover:bg-[#a14000] max-sm:px-3 max-sm:text-[14px]"
            />
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
            className="ml-2 inline-flex size-11 cursor-pointer items-center justify-center lg:hidden"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && <MobileMenu menus={menus} />}
    </header>
  );
}
