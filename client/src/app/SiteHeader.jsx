import { ROLE } from '@v360/shared/constants';
import { ClipboardCheck, Mail, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../components/BrandLogo.jsx';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { useCarFacets } from '../features/public/publicHooks.js';
import { useAuth } from './AuthProvider.jsx';
import {
  CUSTOMER_LINKS,
  makeMenus,
  MenuButton,
  MobileMenu,
  SELL_LINKS,
  STAFF_LINKS,
} from './HeaderMenus.jsx';

function LoggedInArea({ user, logOut }) {
  const unreadQuery = useUnreadCount(true);
  let unread = 0;
  if (unreadQuery.data) {
    unread = unreadQuery.data;
  }

  let links = STAFF_LINKS;
  if (user.role === ROLE.CUSTOMER) {
    links = CUSTOMER_LINKS;
  }

  let notificationsLabel = 'Notifications';
  if (unread > 0) {
    notificationsLabel = `Notifications (${unread} unread)`;
  }
  let unreadText = unread;
  if (unread > 99) {
    unreadText = '99+';
  }

  return (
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
        aria-label={notificationsLabel}
        className="relative inline-flex h-full min-w-8 items-center justify-center hover:text-plate"
      >
        <Mail aria-hidden="true" className="size-4" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0 min-w-4 rounded-full bg-plate px-1 text-center text-[10px] leading-4 font-bold text-white">
            {unreadText}
          </span>
        )}
      </Link>
    </div>
  );
}

function GuestArea({ openAuth }) {
  return (
    <div className="flex h-full items-center gap-2.5">
      <button
        type="button"
        onClick={() => openAuth('register')}
        className="flex h-full cursor-pointer items-center hover:text-plate"
      >
        Sign Up
      </button>
      <span aria-hidden="true" className="opacity-40">
        |
      </span>
      <button
        type="button"
        onClick={() => openAuth('login')}
        className="flex h-full cursor-pointer items-center hover:text-plate"
      >
        Sign In
      </button>
    </div>
  );
}

// The strip above the logo: phone number and login
function TopStrip({ isDark }) {
  const { user, logOut, openAuth } = useAuth();

  let account = <GuestArea openAuth={openAuth} />;
  if (user) {
    account = <LoggedInArea user={user} logOut={logOut} />;
  }

  let borderColor = 'border-line';
  if (isDark) {
    borderColor = 'border-white/20';
  }

  return (
    <div
      className={`flex h-[35px] items-center justify-between border-b text-[14px] max-sm:text-[13px] ${borderColor}`}
    >
      <Link to="/book-inspection" className="inline-flex items-center gap-1.5 hover:text-plate">
        <ClipboardCheck aria-hidden="true" className="size-4 text-plate" />
        Book a Car Inspection
      </Link>
      {account}
    </div>
  );
}

export default function SiteHeader({ isDark = false }) {
  const location = useLocation();
  const facetsQuery = useCarFacets();
  const [menuOpen, setMenuOpen] = useState(false);

  let makes = [];
  if (facetsQuery.data) {
    makes = facetsQuery.data.make;
  }
  const menus = makeMenus(makes);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  let headerLook = 'bg-white text-ink';
  let logoTone = 'dark';
  if (isDark) {
    headerLook = 'text-white';
    logoTone = 'light';
  }

  let menuButtonLabel = 'Open menu';
  let menuButtonIcon = <Menu aria-hidden="true" />;
  if (menuOpen) {
    menuButtonLabel = 'Close menu';
    menuButtonIcon = <X aria-hidden="true" />;
  }

  return (
    <header className={`relative z-30 text-[16px] print:hidden ${headerLook}`}>
      <div className="site-wide">
        <TopStrip isDark={isDark} />

        <div className="flex h-[66px] items-center">
          <Link to="/" className="flex shrink-0 items-center">
            <BrandLogo tone={logoTone} className="h-[52px] w-auto" />
          </Link>

          <nav aria-label="Main menu" className="ml-auto h-full max-lg:hidden">
            <ul className="flex h-full">
              {menus.map((menu) => {
                const isActive = menu.paths.some((path) => location.pathname.startsWith(path));
                let underline = 'border-transparent';
                if (isActive) {
                  underline = 'border-plate';
                }
                const classes = `inline-flex h-full items-center gap-1.5 border-b-4 px-4 pt-1 hover:text-plate ${underline}`;

                let item = (
                  <Link to={menu.to} className={classes}>
                    {menu.label}
                  </Link>
                );
                if (menu.links) {
                  item = (
                    <MenuButton label={menu.label} links={menu.links} buttonClassName={classes} />
                  );
                }

                return <li key={menu.label}>{item}</li>;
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
            aria-label={menuButtonLabel}
            onClick={() => setMenuOpen(!menuOpen)}
            className="ml-2 inline-flex size-11 cursor-pointer items-center justify-center lg:hidden"
          >
            {menuButtonIcon}
          </button>
        </div>
      </div>

      {menuOpen && <MobileMenu menus={menus} />}
    </header>
  );
}
