import { ageingLabel } from '@v360/shared/ageing';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Button, Field, Select, Spinner } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { useStock } from './vehicleHooks.js';
import { STATUS_OPTIONS } from './statusOptions.js';

const CELL = 'px-3 py-3 text-left';

function StockTable({ vehicles }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-y border-line">
        <thead className="bg-petrol-tint">
          <tr>
            <th className={CELL}>Plate</th>
            <th className={CELL}>Car</th>
            <th className={CELL}>Branch</th>
            <th className={CELL}>Status</th>
            <th className={CELL}>Days in stock</th>
            <th className={CELL}>Group</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td className={CELL}>
                <PlateBadge registrationNumber={vehicle.registrationNo} />
              </td>
              <td className={CELL}>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </td>
              <td className={CELL}>
                {vehicle.branchName}, {vehicle.branchCity}
              </td>
              <td className={CELL}>
                <VehicleStatusBadge status={vehicle.status} />
              </td>
              <td className={`${CELL} font-semibold`}>{vehicle.daysInStock}</td>
              <td className={CELL}>{ageingLabel(vehicle.ageingGroup)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// The filters live in the page address. The make is sent with the button, the others at once.
function StockFilters({ searchParams, setFilter }) {
  const branches = useBranches();
  const [make, setMake] = useState(searchParams.get('make') ?? '');

  const branchOptions = [{ value: '', label: 'Every branch' }];
  for (const branch of branches.data ?? []) {
    branchOptions.push({ value: branch.id, label: `${branch.name}, ${branch.city}` });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFilter('make', make.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <Select
        label="Branch"
        options={branchOptions}
        value={searchParams.get('branchId') ?? ''}
        onChange={(event) => setFilter('branchId', event.target.value)}
      />
      <Select
        label="Status"
        options={STATUS_OPTIONS}
        value={searchParams.get('status') ?? ''}
        onChange={(event) => setFilter('status', event.target.value)}
      />
      <Field label="Make" value={make} onChange={(event) => setMake(event.target.value)} />
      <Button type="submit" variant="secondary">
        Show make
      </Button>
    </form>
  );
}

// FR-IV-01 and FR-IV-05: the manager reads the stock of all branches. Read only.
export default function StockPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const stock = useStock(searchParams.toString());

  function setFilter(name, value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(name, value);
    } else {
      nextParams.delete(name);
    }
    setSearchParams(nextParams);
  }

  return (
    <div>
      <h1 className="text-title">Inventory of all branches</h1>
      {/* key: after "Clear filters" the make box starts empty again. */}
      <StockFilters
        key={searchParams.get('make')}
        searchParams={searchParams}
        setFilter={setFilter}
      />
      {stock.isPending && (
        <p className="mt-6 flex items-center gap-2 text-muted" role="status">
          <Spinner /> Loading the inventory.
        </p>
      )}
      {stock.isError && (
        <p role="alert" className="mt-6 font-semibold text-fail">
          {stock.error.message}
        </p>
      )}
      {stock.isSuccess && stock.data.length === 0 && (
        <EmptyState
          message="No vehicles match these filters."
          action={
            <Button variant="secondary" onClick={() => setSearchParams({})}>
              Clear filters
            </Button>
          }
        />
      )}
      {stock.isSuccess && stock.data.length > 0 && <StockTable vehicles={stock.data} />}
    </div>
  );
}
