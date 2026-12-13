import { ROLE } from '@v360/shared/constants';
import { CarFront, FileText, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useStaffVehicles, useStock } from '../features/vehicles/vehicleHooks.js';
import { listPages } from './workspaceMenus.js';

const MOST_RESULTS = 6;

// Finds a page by its name, or a car by its make, model or plate. Ctrl+K jumps here.
function SearchBox({ pages, cars, carLink }) {
  const navigate = useNavigate();
  const input = useRef(null);
  const [text, setText] = useState('');

  useEffect(() => {
    function handleKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const wanted = text.trim().toLowerCase();
  let results = [];
  if (wanted) {
    const pageResults = pages
      .filter((page) => page.label.toLowerCase().includes(wanted))
      .map((page) => ({ ...page, Icon: FileText }));
    const carResults = cars
      .filter((car) =>
        `${car.year} ${car.make} ${car.model} ${car.registrationNo}`.toLowerCase().includes(wanted),
      )
      .map((car) => ({
        label: `${car.year} ${car.make} ${car.model}`,
        detail: car.registrationNo,
        to: carLink(car),
        Icon: CarFront,
      }));
    results = [...pageResults, ...carResults].slice(0, MOST_RESULTS);
  }

  function open(to) {
    setText('');
    input.current.blur();
    navigate(to);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (results.length > 0) open(results[0].to);
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative hidden md:block">
      {/* The whole box is the label, so a click anywhere in it starts typing. */}
      <label className="ws-button h-10 w-56 cursor-text px-3 focus-within:border-[var(--ws-orange)] focus-within:ring-2 focus-within:ring-[var(--ws-orange)]/25 lg:w-72">
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <input
          ref={input}
          aria-label="Search pages and cars"
          placeholder="Search anything"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && setText('')}
          className="h-full min-w-0 flex-1 self-stretch bg-transparent text-[13px] font-normal outline-none placeholder:text-muted"
        />
        <kbd className="hidden rounded-md bg-petrol-tint px-1.5 py-0.5 font-body text-[12px] text-muted lg:inline">
          Ctrl K
        </kbd>
      </label>
      {wanted && (
        <ul className="ws-card absolute top-full right-0 z-30 mt-2 w-full min-w-72 p-1.5 shadow-lg">
          {results.length === 0 && (
            <li className="px-3 py-2 text-[13px] text-muted">Nothing found.</li>
          )}
          {results.map(({ label, detail, to, Icon }) => (
            <li key={to}>
              <button
                type="button"
                onClick={() => open(to)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-petrol hover:bg-petrol-tint"
              >
                <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                <span className="flex-1 truncate">{label}</span>
                {detail && <span className="text-[12px] text-muted">{detail}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

// The admin searches the stock of every branch; the cars open on their history page.
function AdminSearch() {
  const stock = useStock('');
  return (
    <SearchBox
      pages={listPages(ROLE.ADMIN)}
      cars={stock.data ?? []}
      carLink={(car) => `/staff/vehicles/${car.id}/history`}
    />
  );
}

// Managers and sales staff search the cars of their own branch.
function BranchSearch({ role }) {
  const cars = useStaffVehicles();
  return (
    <SearchBox
      pages={listPages(role)}
      cars={cars.data ?? []}
      carLink={(car) => `/staff/vehicles/${car.id}`}
    />
  );
}

export default function WorkspaceSearch({ role }) {
  if (role === ROLE.ADMIN) return <AdminSearch />;
  return <BranchSearch role={role} />;
}
