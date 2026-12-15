import { ROLE } from '@v360/shared/constants';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { matches } from '../components/staff/listTools.js';
import { useStaffVehicles, useStock } from '../features/vehicles/vehicleHooks.js';
import { listPages } from './workspaceMenus.js';

const MOST_RESULTS = 7;
const STEPS = { ArrowDown: 1, ArrowUp: -1 };

// Finds a vehicle or a page. Ctrl+K focuses it, arrows choose, Enter opens.
function SearchBox({ pages, cars, carLink }) {
  const navigate = useNavigate();
  const listId = useId();
  const input = useRef(null);
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState(0);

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

  const wanted = text.trim();
  let results = [];
  if (wanted) {
    const foundCars = cars
      .map((car) => ({
        label: `${car.year} ${car.make} ${car.model}`,
        detail: car.registrationNo,
        to: carLink(car),
      }))
      .filter((car) => matches(`${car.label} ${car.detail}`, wanted));
    const foundPages = pages
      .filter((page) => matches(page.label, wanted))
      .map((page) => ({ label: page.label, detail: 'Page', to: page.to }));
    results = [...foundPages, ...foundCars].slice(0, MOST_RESULTS);
  }

  function search(next) {
    setText(next);
    setChosen(0);
  }

  function open(to) {
    search('');
    input.current.blur();
    navigate(to);
  }

  function handleKeys(event) {
    if (event.key === 'Escape') search('');
    if (event.key === 'Enter' && results[chosen]) open(results[chosen].to);
    if (STEPS[event.key] && results.length > 0) {
      event.preventDefault();
      setChosen((chosen + STEPS[event.key] + results.length) % results.length);
    }
  }

  return (
    <search className="relative min-w-0 flex-1 sm:max-w-105">
      <div className="ws-search">
        <MagnifyingGlassIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Find a vehicle or a page"
          aria-autocomplete="list"
          aria-expanded={Boolean(wanted)}
          aria-controls={listId}
          aria-activedescendant={results.length > 0 ? `${listId}-${chosen}` : undefined}
          placeholder="Find a vehicle or page"
          value={text}
          onChange={(event) => search(event.target.value)}
          onKeyDown={handleKeys}
          onBlur={() => search('')}
          className="min-w-0 flex-1 self-stretch bg-transparent text-(length:--ws-text) outline-none!"
        />
        <kbd className="hidden font-body text-[12px] text-muted lg:inline">Ctrl K</kbd>
      </div>
      {wanted && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 rounded-[14px] bg-(--ws-float) p-1.5 shadow-[var(--ws-shadow)]">
          <ul id={listId} role="listbox" aria-label="Results">
            {results.map(({ label, detail, to }, index) => (
              <li
                key={to}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === chosen}
                onMouseEnter={() => setChosen(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  open(to);
                }}
                className={`ws-menu-item ${index === chosen ? 'bg-(--ws-fill)!' : ''}`}
              >
                <span className="truncate">{label}</span>
                <span className="shrink-0 text-(length:--ws-note) text-muted">{detail}</span>
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p role="status" className="px-2.5 py-2 text-(length:--ws-note) text-muted">
              No vehicle or page matches “{wanted}”.
            </p>
          )}
        </div>
      )}
    </search>
  );
}

// Admin: the stock of every branch.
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

// Managers and sales staff: their own branch.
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
