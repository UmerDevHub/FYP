import { ROLE } from '@v360/shared/constants';
import { ChevronDown, Moon, PanelLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from './AuthProvider.jsx';
import { AgeingCard, BookingsCard, BranchName, BranchPicker } from './SidebarExtras.jsx';
import { isOnPage, MENUS } from './workspaceMenus.js';

const ROW =
  'ws-row flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition-colors';
const IDLE = 'text-ink/80 hover:bg-[var(--ws-active)] hover:text-petrol';
const ACTIVE = 'bg-[var(--ws-active)] font-semibold text-petrol';

// A link with a list under it, joined by the thin tree line.
function LinkGroup({ link, isCollapsed, onNavigate }) {
  const { pathname, search } = useLocation();
  const isInside = isOnPage(pathname, link.to);
  const [isOpen, setIsOpen] = useState(isInside);
  const { Icon } = link;

  // Arriving from elsewhere, for example a dashboard card, opens the list.
  useEffect(() => {
    if (isInside) setIsOpen(true);
  }, [isInside]);

  if (isCollapsed) {
    return (
      <Link
        to={link.to}
        aria-label={link.label}
        title={link.label}
        className={`${ROW} justify-center ${isInside ? ACTIVE : IDLE}`}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`${ROW} cursor-pointer ${isInside && !isOpen ? ACTIVE : IDLE}`}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span className="flex-1 text-left">{link.label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {isOpen && (
        <ul className="mt-0.5 ml-[18px]">
          {link.children.map((child) => {
            const isCurrent = pathname + search === child.to;
            return (
              <li
                key={child.label}
                className="relative pl-4 before:absolute before:top-0 before:left-0 before:h-1/2 before:w-3 before:rounded-bl-lg before:border-b before:border-l before:border-petrol/15 after:absolute after:top-1/2 after:bottom-0 after:left-0 after:border-l after:border-petrol/15 last:after:hidden"
              >
                <Link
                  to={child.to}
                  onClick={onNavigate}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`${ROW} h-8 ${isCurrent ? ACTIVE : IDLE}`}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function SingleLink({ link, isCollapsed, onNavigate }) {
  const { pathname } = useLocation();
  const { Icon } = link;
  const isCurrent = isOnPage(pathname, link.to);

  return (
    <Link
      to={link.to}
      onClick={onNavigate}
      aria-current={isCurrent ? 'page' : undefined}
      aria-label={isCollapsed ? link.label : undefined}
      title={isCollapsed ? link.label : undefined}
      className={`${ROW} ${isCollapsed ? 'justify-center' : ''} ${isCurrent ? ACTIVE : IDLE}`}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {!isCollapsed && link.label}
    </Link>
  );
}

function DarkSwitch({ isCollapsed, isDark, onDarkChange }) {
  return (
    <label
      className={`ws-row mb-3 flex h-9 cursor-pointer items-center gap-2.5 px-2.5 text-[13.5px] text-ink/80 ${isCollapsed ? 'justify-center' : ''}`}
    >
      <Moon aria-hidden="true" className="size-4 shrink-0" />
      <span className={isCollapsed ? 'sr-only' : 'flex-1'}>Dark mode</span>
      <input
        type="checkbox"
        role="switch"
        checked={isDark}
        onChange={(event) => onDarkChange(event.target.checked)}
        className="peer sr-only"
      />
      {!isCollapsed && (
        <span
          aria-hidden="true"
          className="relative h-5 w-9 rounded-full bg-petrol/15 transition-colors peer-checked:bg-[var(--ws-orange)] peer-focus-visible:ring-2 peer-focus-visible:ring-petrol after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
        />
      )}
    </label>
  );
}

// The card at the bottom: what this role should look at next.
function RoleCard({ user, onNavigate }) {
  if (user.role === ROLE.SALES_STAFF) return <BookingsCard onNavigate={onNavigate} />;
  const branchId = user.role === ROLE.BRANCH_MANAGER ? user.branchId : null;
  return <AgeingCard branchId={branchId} onNavigate={onNavigate} />;
}

export default function WorkspaceSidebar({
  isCollapsed = false,
  onToggle,
  isDark,
  onDarkChange,
  onNavigate,
}) {
  const { user } = useAuth();

  return (
    <div className="flex h-full flex-col border-r border-line bg-[var(--ws-side)]">
      <div
        className={`flex h-16 shrink-0 items-center px-4 ${isCollapsed ? 'justify-center' : 'justify-between'}`}
      >
        {!isCollapsed && (
          <Link to="/" onClick={onNavigate} aria-label="AK Motors website">
            <BrandLogo tone={isDark ? 'light' : 'dark'} className="h-10 w-auto" />
          </Link>
        )}
        {onToggle && (
          <button
            type="button"
            aria-label={isCollapsed ? 'Open the side menu' : 'Close the side menu'}
            aria-expanded={!isCollapsed}
            onClick={onToggle}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-[var(--ws-active)]"
          >
            <PanelLeft aria-hidden="true" className="size-[18px]" />
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 pb-3 [&>*]:shrink-0">
        {!isCollapsed &&
          (user.role === ROLE.ADMIN ? (
            <BranchPicker onNavigate={onNavigate} />
          ) : (
            <BranchName branchId={user.branchId} />
          ))}

        <nav aria-label="Staff menu">
          {MENUS[user.role].map((section) => (
            <div key={section.title} className="mt-5">
              {!isCollapsed && (
                <p className="mb-1.5 px-2.5 text-[12px] font-medium text-muted">
                  {section.title}
                </p>
              )}
              <ul className="flex flex-col gap-0.5">
                {section.links.map((link) => {
                  const Item = link.children ? LinkGroup : SingleLink;
                  return (
                    <li key={link.label}>
                      <Item link={link} isCollapsed={isCollapsed} onNavigate={onNavigate} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <DarkSwitch isCollapsed={isCollapsed} isDark={isDark} onDarkChange={onDarkChange} />
          {!isCollapsed && <RoleCard user={user} onNavigate={onNavigate} />}
        </div>
      </div>
    </div>
  );
}
