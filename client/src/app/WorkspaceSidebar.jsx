import { ROLE } from '@v360/shared/constants';
import { GlobeIcon, MoonIcon, SidebarSimpleIcon, XIcon } from '@phosphor-icons/react';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from './AuthProvider.jsx';
import { BranchName, BranchPicker } from './BranchScope.jsx';
import { BRANCH_PAGES, isOnPage, MENUS } from './workspaceMenus.js';

function getRowClass(isCollapsed) {
  if (isCollapsed) {
    return 'ws-nav-link justify-center';
  }
  return 'ws-nav-link';
}

function MenuLink({ link, branchId, isCollapsed }) {
  const { pathname } = useLocation();
  const { Icon } = link;
  const isCurrent = isOnPage(pathname, link.to);
  const keepsBranch = branchId && BRANCH_PAGES.includes(link.to);

  let address = link.to;
  if (keepsBranch) {
    address = `${link.to}?branchId=${branchId}`;
  }

  // The open page is filled and orange
  let current;
  let iconWeight = 'regular';
  let iconTone = 'neutral';
  if (isCurrent) {
    current = 'page';
    iconWeight = 'fill';
    iconTone = 'brand';
  }

  // A shrunk menu shows only the icon, so the name goes into the label
  let iconOnlyLabel;
  if (isCollapsed) {
    iconOnlyLabel = link.label;
  }

  return (
    <Link
      to={address}
      aria-current={current}
      aria-label={iconOnlyLabel}
      title={iconOnlyLabel}
      className={getRowClass(isCollapsed)}
    >
      <Icon
        aria-hidden="true"
        weight={iconWeight}
        data-tone={iconTone}
        className="ws-tone size-5 shrink-0"
      />
      {!isCollapsed && link.label}
    </Link>
  );
}

function DarkSwitch({ isCollapsed, isDark, onDarkChange }) {
  let title;
  if (isCollapsed) {
    title = 'Dark mode';
  }

  let switchLook = 'justify-start bg-[#8e8e93]';
  if (isDark) {
    switchLook = 'justify-end bg-plate';
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={title}
      onClick={() => onDarkChange(!isDark)}
      className={getRowClass(isCollapsed)}
    >
      <MoonIcon aria-hidden="true" className="size-5 shrink-0 text-muted" />
      {!isCollapsed && (
        <>
          <span className="flex-1 text-left">Dark mode</span>
          <span
            aria-hidden="true"
            className={`flex h-5 w-8.5 items-center rounded-full p-0.5 ${switchLook}`}
          >
            <span className="size-4 rounded-full bg-white! shadow-sm" />
          </span>
        </>
      )}
    </button>
  );
}

// onToggle shrinks the desktop menu to icons. onClose closes the phone menu.
export default function WorkspaceSidebar({
  branchId,
  isCollapsed = false,
  onToggle,
  onClose,
  isDark,
  onDarkChange,
}) {
  const { user } = useAuth();
  const isAdmin = user.role === ROLE.ADMIN;

  let logoRowLook = 'justify-between';
  let toggleLabel = 'Shrink the side menu';
  if (isCollapsed) {
    logoRowLook = 'justify-center';
    toggleLabel = 'Open the side menu';
  }

  let logoTone = 'dark';
  if (isDark) {
    logoTone = 'light';
  }

  // The admin chooses a branch; the others have one branch
  let branchBox = <BranchName branchId={user.branchId} />;
  let linkBranchId = '';
  if (isAdmin) {
    branchBox = <BranchPicker branchId={branchId} />;
    linkBranchId = branchId;
  }

  let iconOnlyLabel;
  if (isCollapsed) {
    iconOnlyLabel = 'View website';
  }

  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-16 shrink-0 items-center px-3 ${logoRowLook}`}>
        {!isCollapsed && (
          <Link to="/staff/dashboard" aria-label="AK Motors, overview" className="rounded px-2">
            <BrandLogo tone={logoTone} className="h-8 w-auto" />
          </Link>
        )}
        {onToggle && (
          <button
            type="button"
            aria-label={toggleLabel}
            aria-expanded={!isCollapsed}
            onClick={onToggle}
            className="ws-icon-button"
          >
            <SidebarSimpleIcon aria-hidden="true" className="size-4" />
          </button>
        )}
        {onClose && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="ws-icon-button"
          >
            <XIcon aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 pb-3">
        {!isCollapsed && <div className="pt-1 pb-5">{branchBox}</div>}

        <nav aria-label="Staff menu" className="flex flex-col gap-6">
          {MENUS[user.role].map((section) => (
            <div key={section.title || 'main'}>
              {section.title && !isCollapsed && (
                <p className="mb-1.5 px-2.5 text-[12.5px] font-medium text-muted">
                  {section.title}
                </p>
              )}
              <ul className="flex flex-col gap-0.5">
                {section.links.map((link) => (
                  <li key={link.to}>
                    <MenuLink link={link} branchId={linkBranchId} isCollapsed={isCollapsed} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <div className="flex flex-col gap-0.5">
            <Link
              to="/"
              aria-label={iconOnlyLabel}
              title={iconOnlyLabel}
              className={getRowClass(isCollapsed)}
            >
              <GlobeIcon aria-hidden="true" className="size-5 shrink-0 text-muted" />
              {!isCollapsed && 'View website'}
            </Link>
            <DarkSwitch isCollapsed={isCollapsed} isDark={isDark} onDarkChange={onDarkChange} />
          </div>
        </div>
      </div>
    </div>
  );
}
