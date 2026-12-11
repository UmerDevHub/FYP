import { ArrowDownUp, CarFront, Check, ChevronsUpDown, ListFilter, Package } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import Popover, { POPOVER_ITEM } from '../../../components/Popover.jsx';
import { getVehicleStatusLabel } from '../../../components/statusBadges.jsx';
import Panel from './Panel.jsx';

const SHOWN = 5;

const ALL_COLUMNS = [
  { key: 'car', label: 'Car', read: (car) => `${car.make} ${car.model} ${car.year}` },
  { key: 'branch', label: 'Branch', read: (car) => car.branchName },
  { key: 'status', label: 'Status', read: (car) => getVehicleStatusLabel(car.status) },
  { key: 'days', label: 'Days', read: (car) => car.daysInStock },
];

const ALL_SORTS = [
  { label: 'Longest in stock', key: 'days', isDown: true },
  { label: 'Newest arrivals', key: 'days', isDown: false },
  { label: 'Car name A to Z', key: 'car', isDown: false },
  { label: 'Branch A to Z', key: 'branch', isDown: false },
];

function compare(a, b) {
  if (typeof a === 'number') return a - b;
  return a.localeCompare(b);
}

function Choice({ isChosen, onClick, children }) {
  return (
    <button type="button" onClick={onClick} className={POPOVER_ITEM}>
      {children}
      {isChosen && <Check aria-hidden="true" className="size-4" />}
    </button>
  );
}

// The cars that have waited longest, with sorting and a status filter.
// cars come from the stock list (with daysInStock). carLink gives the page a car opens.
export default function CarsTable({ title, cars, carLink, showBranch = true, className }) {
  const [sort, setSort] = useState({ key: 'days', isDown: true });
  const [status, setStatus] = useState('');

  const columns = ALL_COLUMNS.filter((item) => showBranch || item.key !== 'branch');
  const sorts = ALL_SORTS.filter((item) => showBranch || item.key !== 'branch');
  const column = columns.find((item) => item.key === sort.key);
  const statuses = [...new Set(cars.map((car) => car.status))];
  const rows = cars
    .filter((car) => !status || car.status === status)
    .sort((a, b) => compare(column.read(a), column.read(b)) * (sort.isDown ? -1 : 1))
    .slice(0, SHOWN);

  function sortBy(key) {
    setSort({ key, isDown: sort.key === key ? !sort.isDown : key === 'days' });
  }

  return (
    <Panel
      Icon={Package}
      title={title}
      className={className}
      actions={
        <div className="flex gap-2">
          <Popover
            label="Sort the cars"
            buttonClassName="ws-button"
            button={
              <>
                <ArrowDownUp aria-hidden="true" className="size-4" />
                Sort
              </>
            }
          >
            {(close) =>
              sorts.map((item) => (
                <Choice
                  key={item.label}
                  isChosen={sort.key === item.key && sort.isDown === item.isDown}
                  onClick={() => {
                    setSort(item);
                    close();
                  }}
                >
                  {item.label}
                </Choice>
              ))
            }
          </Popover>
          <Popover
            label="Filter the cars by status"
            buttonClassName="ws-button"
            button={
              <>
                <ListFilter aria-hidden="true" className="size-4" />
                {status ? getVehicleStatusLabel(status) : 'Filter'}
              </>
            }
          >
            {(close) =>
              ['', ...statuses].map((item) => (
                <Choice
                  key={item || 'all'}
                  isChosen={status === item}
                  onClick={() => {
                    setStatus(item);
                    close();
                  }}
                >
                  {item ? getVehicleStatusLabel(item) : 'Every status'}
                </Choice>
              ))
            }
          </Popover>
        </div>
      }
    >
      {/* On a phone the table scrolls sideways inside its card, never the whole page. */}
      <div className="-mx-1 mt-3 overflow-x-auto px-1">
        <table className="w-full min-w-[420px] text-left text-[12.5px]">
          <thead>
            <tr className="bg-paper">
              {columns.map((item) => (
                <th
                  key={item.key}
                  aria-sort={
                    sort.key === item.key ? (sort.isDown ? 'descending' : 'ascending') : 'none'
                  }
                  className="px-3 py-2.5 font-medium text-muted first:rounded-l-lg last:rounded-r-lg"
                >
                  <button
                    type="button"
                    onClick={() => sortBy(item.key)}
                    className="flex min-h-6 cursor-pointer items-center gap-1 hover:text-petrol"
                  >
                    {item.label}
                    <ChevronsUpDown aria-hidden="true" className="size-3" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((car) => (
              <tr key={car.id} className="hover:bg-paper">
                <td className="px-3 py-3">
                  <Link
                    to={carLink(car)}
                    className="flex min-h-6 items-center gap-2.5 font-medium text-petrol hover:underline"
                  >
                    <CarFront aria-hidden="true" className="size-4 shrink-0 text-[#f76b15]" />
                    {car.make} {car.model} {car.year}
                  </Link>
                </td>
                {showBranch && <td className="px-3 py-3 text-ink">{car.branchName}</td>}
                <td className="px-3 py-3 text-ink">{getVehicleStatusLabel(car.status)}</td>
                <td className="px-3 py-3 text-ink">{car.daysInStock}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="px-3 py-4 text-[13px] text-muted">There are no cars to show.</p>
        )}
      </div>
    </Panel>
  );
}
