import { BellIcon, CaretDownIcon, ListIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import Menu from '../components/staff/Menu.jsx';
import { useUnreadCount } from '../features/account/accountHooks.js';
import { ROLE_LABELS } from '../features/admin/roleOptions.js';
import { getInitials } from '../lib/getInitials.js';
import { useAuth } from './AuthProvider.jsx';
import { useBranchScope } from './BranchScope.jsx';
import WorkspaceSearch from './WorkspaceSearch.jsx';
import WorkspaceSidebar from './WorkspaceSidebar.jsx';

function AccountMenu() {
  const { user, logOut } = useAuth();

  return (
    <Menu
      label={`Account menu of ${user.name}`}
      buttonClassName="flex min-h-target cursor-pointer items-center gap-2.5 rounded-full py-1 pr-2.5 pl-1 hover:bg-(--ws-fill)"
      button={
        <>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-plate text-[12px] font-semibold">
            {getInitials(user.name)}
          </span>
          <span className="hidden text-left leading-tight md:block">
            <span className="block max-w-36 truncate text-(length:--ws-note) font-medium text-petrol">
              {user.name}
            </span>
            <span className="block text-[12.5px] text-muted">{ROLE_LABELS[user.role]}</span>
          </span>
          <CaretDownIcon
            weight="bold"
            aria-hidden="true"
            className="hidden size-3.5 text-muted md:block"
          />
        </>
      }
      header={
        <p className="mb-1 border-b border-line px-2.5 pt-1.5 pb-2.5 text-(length:--ws-text) font-medium text-petrol">
          {user.name}
          <span className="block text-(length:--ws-note) font-normal text-muted">{user.email}</span>
        </p>
      }
      items={[
        { label: 'My account', to: '/account' },
        { label: 'Log out', onSelect: logOut },
      ]}
    />
  );
}

function TopBar({ onOpenMenu }) {
  const { user } = useAuth();
  const unread = useUnreadCount(true).data ?? 0;

  return (
    <header className="ws-topbar sticky top-0 z-20 flex h-16 items-center gap-2 px-3 sm:px-8 print:hidden">
      <button
        type="button"
        aria-label="Open menu"
        onClick={onOpenMenu}
        className="ws-icon-button lg:hidden"
      >
        <ListIcon aria-hidden="true" className="size-5" />
      </button>
      <WorkspaceSearch role={user.role} />
      <div className="ml-auto flex items-center gap-1">
        <Link
          to="/notifications"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          className="ws-icon-button relative"
        >
          <BellIcon aria-hidden="true" className="size-5" />
          {unread > 0 && (
            <span className="absolute top-0.5 right-0.5 min-w-4 rounded-full bg-plate px-1 text-center text-[10.5px] leading-4 font-semibold text-white tabular-nums">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Link>
        <AccountMenu />
      </div>
    </header>
  );
}

// The menu of a phone or tablet, in a <dialog> so focus and Escape work by themselves.
function Drawer({ isOpen, onClose, children }) {
  const drawer = useRef(null);

  useEffect(() => {
    if (isOpen && !drawer.current.open) drawer.current.showModal();
    if (!isOpen && drawer.current.open) drawer.current.close();
  }, [isOpen]);

  return (
    <dialog
      ref={drawer}
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => event.target === drawer.current && onClose()}
      className="ws-drawer"
    >
      {children}
    </dialog>
  );
}

// Every staff screen: a side menu on desktop, a drawer on smaller screens.
export default function WorkspaceLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('staffTheme') === 'dark');
  const branchId = useBranchScope();
  const { pathname, search } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return undefined;
    const before = meta.getAttribute('content');
    meta.setAttribute('content', isDark ? '#0f0f11' : '#f5f5f7');
    return () => meta.setAttribute('content', before);
  }, [isDark]);

  function changeDark(next) {
    setIsDark(next);
    localStorage.setItem('staffTheme', next ? 'dark' : 'light');
  }

  const menu = { branchId, isDark, onDarkChange: changeDark };
  return (
    <div data-theme={isDark ? 'dark' : 'light'} className="workspace flex">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-petrol px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the page
      </a>
      <div className="hidden shrink-0 lg:block print:hidden">
        <aside className={`sticky top-0 h-dvh ${isCollapsed ? 'w-16' : 'w-62 min-w-[220px]'}`}>
          <WorkspaceSidebar
            {...menu}
            isCollapsed={isCollapsed}
            onToggle={() => setIsCollapsed(!isCollapsed)}
          />
        </aside>
      </div>
      <Drawer isOpen={menuOpen} onClose={() => setMenuOpen(false)}>
        <WorkspaceSidebar {...menu} onClose={() => setMenuOpen(false)} />
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setMenuOpen(true)} />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-page min-w-0 flex-1 px-4 pt-4 pb-12 outline-none! sm:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
