import { ROLE } from '@v360/shared/constants';
import { Bell, ChevronDown, LogOut, Menu, Plus, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import Popover, { POPOVER_ITEM } from '../components/Popover.jsx';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { useUsers } from '../features/admin/adminHooks.js';
import { ROLE_LABELS } from '../features/admin/roleOptions.js';
import { getInitials } from '../lib/getInitials.js';
import { useAuth } from './AuthProvider.jsx';
import WorkspaceSearch from './WorkspaceSearch.jsx';
import WorkspaceSidebar from './WorkspaceSidebar.jsx';

// Deep enough that white initials stay readable (4.5:1 or more).
const AVATAR_COLOURS = ['bg-[#c2410c]', 'bg-[#2b2b30]', 'bg-[#7c2d12]'];
const SHOWN_AVATARS = 3;

// Admin: the people who work here, as overlapping circles.
function Team() {
  const users = useUsers('limit=50');
  const team = (users.data?.data ?? []).filter(
    (person) => person.isActive && person.role !== ROLE.CUSTOMER,
  );
  const more = team.length - SHOWN_AVATARS;

  return (
    <div className="hidden items-center gap-2 xl:flex">
      <Link to="/staff/users" aria-label={`Team of ${team.length}`} className="flex items-center">
        {team.slice(0, SHOWN_AVATARS).map((person, index) => (
          <span
            key={person.id}
            title={person.name}
            className={`-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-[var(--ws-page)] text-[11px] font-semibold text-white first:ml-0 ${AVATAR_COLOURS[index]}`}
          >
            {getInitials(person.name)}
          </span>
        ))}
        {more > 0 && (
          <span className="ml-1.5 text-[12.5px] font-semibold text-[var(--tone-orange)]">+{more}</span>
        )}
      </Link>
      <Link
        to="/staff/users"
        aria-label="Manage users"
        className="inline-flex size-8 items-center justify-center rounded-full text-petrol hover:bg-petrol-tint"
      >
        <Plus aria-hidden="true" className="size-[18px]" />
      </Link>
    </div>
  );
}

function AccountMenu() {
  const { user, logOut } = useAuth();

  return (
    <Popover
      label="My account menu"
      buttonClassName="ws-button h-10 gap-1.5 pr-2 pl-1"
      button={
        <>
          <span className="flex size-8 items-center justify-center rounded-full bg-[#c2410c] text-[11.5px] font-semibold text-white">
            {getInitials(user.name)}
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block max-w-32 truncate text-[12.5px] font-semibold">{user.name}</span>
            <span className="block text-[12px] font-normal text-muted">{ROLE_LABELS[user.role]}</span>
          </span>
          <ChevronDown aria-hidden="true" className="size-4 text-muted" />
        </>
      }
    >
      {(close) => (
        <>
          <p className="px-3 pt-1.5 pb-2 text-[13px] font-semibold text-petrol">
            {user.name}
            <span className="block text-[12px] font-normal text-muted">{user.email}</span>
          </p>
          <Link to="/account" onClick={close} className={POPOVER_ITEM}>
            My account
            <UserRound aria-hidden="true" className="size-4" />
          </Link>
          <button type="button" onClick={logOut} className={POPOVER_ITEM}>
            Log out
            <LogOut aria-hidden="true" className="size-4" />
          </button>
        </>
      )}
    </Popover>
  );
}

function TopBar({ onOpenMenu }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const unread = useUnreadCount(true).data ?? 0;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 bg-[var(--ws-page)]/90 px-4 backdrop-blur sm:px-6 lg:px-7 print:hidden">
      <button
        type="button"
        aria-label="Open menu"
        onClick={onOpenMenu}
        className="ws-button size-10 justify-center px-0 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>
      {/* The other pages have their own heading under this bar. */}
      {pathname === '/staff/dashboard' && <h1 className="text-[20px]">Dashboard</h1>}
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {user.role === ROLE.ADMIN && <Team />}
        <Link
          to="/notifications"
          aria-label={unread > 0 ? `Notifications (${unread} unread)` : 'Notifications'}
          className="ws-button relative size-10 justify-center px-0"
        >
          <Bell aria-hidden="true" className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] rounded-full bg-[#dc3d43] px-1 text-center text-[10.5px] leading-[18px] font-semibold text-white">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Link>
        <WorkspaceSearch role={user.role} />
        <AccountMenu />
      </div>
    </header>
  );
}

// Every staff screen: a light side menu on a desktop, a drawer on smaller screens.
export default function WorkspaceLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('staffTheme') === 'dark');
  const { pathname, search } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, search]);

  // The open drawer closes with Escape, like any dialog.
  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  // The phone's browser bar takes the colour of the page behind it.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return undefined;
    const before = meta.getAttribute('content');
    meta.setAttribute('content', isDark ? '#111113' : '#fcfcfd');
    return () => meta.setAttribute('content', before);
  }, [isDark]);

  function changeDark(next) {
    setIsDark(next);
    localStorage.setItem('staffTheme', next ? 'dark' : 'light');
  }

  return (
    <div data-theme={isDark ? 'dark' : 'light'} className="workspace flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-petrol px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the page
      </a>
      {/* The grey column runs the whole page; the menu inside it stays on screen. */}
      <div className="hidden shrink-0 bg-[var(--ws-side)] lg:block print:hidden">
        <aside
          className={`sticky top-0 h-dvh transition-[width] ${isCollapsed ? 'w-[68px]' : 'w-60'}`}
        >
          <WorkspaceSidebar
            isCollapsed={isCollapsed}
            onToggle={() => setIsCollapsed(!isCollapsed)}
            isDark={isDark}
            onDarkChange={changeDark}
          />
        </aside>
      </div>

      {menuOpen && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="relative h-full w-72 max-w-[85%]">
            <WorkspaceSidebar
              isDark={isDark}
              onDarkChange={changeDark}
              onNavigate={() => setMenuOpen(false)}
            />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="absolute top-3 right-3 inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-petrol hover:bg-[var(--ws-active)]"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setMenuOpen(true)} />
        <main
          id="main"
          className="mx-auto w-full max-w-page min-w-0 flex-1 px-4 pt-3 pb-8 sm:px-6 lg:px-7"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
