import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { LIMITS, VEHICLE_STATUS } from '@v360/shared/constants';
import { useCallback } from 'react';
import DataTable, {
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import SearchField from '../../components/staff/SearchField.jsx';
import TableFooter from '../../components/staff/TableFooter.jsx';
import Toolbar, { FilterSelect } from '../../components/staff/Toolbar.jsx';
import ViewTabs from '../../components/staff/ViewTabs.jsx';
import { matches, readPageSize, sortRows, takePage } from '../../components/staff/listTools.js';
import { useListParams } from '../../components/staff/useListParams.js';
import {
  AGE_OPTIONS,
  countVehicles,
  hasAge,
  hasStatus,
  IN_STOCK_VIEW,
  isInStock,
  STATUS_OPTIONS,
  vehicleName,
} from './stock.js';

const OLDEST = AGEING_GROUP.VERY_OLD;
const FILTERS = ['q', 'branchId', 'status', 'age', 'make'];

const VIEWS = [
  { id: 'all', label: 'All', status: '', age: '' },
  { id: 'in-stock', label: 'In stock', status: IN_STOCK_VIEW, age: '' },
  { id: 'ready', label: 'Ready for sale', status: VEHICLE_STATUS.READY_FOR_SALE, age: '' },
  {
    id: 'inspection',
    label: 'Under inspection',
    status: VEHICLE_STATUS.UNDER_INSPECTION,
    age: '',
  },
  { id: 'repairs', label: 'Reconditioning', status: VEHICLE_STATUS.RECONDITIONING, age: '' },
  { id: 'old', label: ageingLabel(OLDEST), status: '', age: OLDEST },
];

const SORT_BY = {
  vehicle: (vehicle) => `${vehicle.make} ${vehicle.model} ${vehicle.year}`,
  branch: (vehicle) => `${vehicle.branchName} ${vehicle.branchCity}`,
  status: (vehicle) => vehicle.status,
  price: (vehicle) => (vehicle.sellingPrice ? Number(vehicle.sellingPrice) : null),
  received: (vehicle) => vehicle.receivedAt,
  days: (vehicle) => (isInStock(vehicle) ? vehicle.daysInStock : null),
  inStatus: (vehicle) => (isInStock(vehicle) ? vehicle.daysInStatus : null),
};

// query: the vehicles from the server. branches: given when there is more than one.
export default function VehicleList({ query, columns, branches, defaultSort, caption }) {
  const { get, change, sort, sortBy, page, setPage, setSize } = useListParams(defaultSort);
  const search = useCallback((q) => change({ q }), [change]);

  if (query.isPending) {
    return (
      <div className="ws-card">
        <TableSkeleton label="Loading the vehicles." />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="ws-card">
        <TableError message="We could not load the vehicles." onRetry={query.refetch} />
      </div>
    );
  }

  const branchId = get('branchId');
  const status = get('status');
  const age = get('age');
  const make = get('make');
  const text = get('q');

  const atBranch = query.data.filter(
    (vehicle) => !branchId || String(vehicle.branchId) === branchId,
  );
  const found = atBranch.filter(
    (vehicle) =>
      hasStatus(vehicle, status) &&
      hasAge(vehicle, age) &&
      (!make || vehicle.make.toLowerCase() === make.toLowerCase()) &&
      (!text || matches(`${vehicleName(vehicle)} ${vehicle.registrationNo}`, text)),
  );
  const { rows, meta } = takePage(sortRows(found, sort, SORT_BY), page, readPageSize(get('limit')));

  const views = VIEWS.map((view) => ({ ...view, count: countVehicles(atBranch, view) }));
  const view = VIEWS.find((item) => item.status === status && item.age === age);

  const makes = [...new Set(query.data.map((vehicle) => vehicle.make))].sort();
  // The address may spell the make in small letters.
  const chosenMake = makes.find((name) => name.toLowerCase() === make.toLowerCase()) ?? make;

  const isFiltered = FILTERS.some((name) => get(name));
  const clear = () => change(Object.fromEntries(FILTERS.map((name) => [name, ''])));

  return (
    <div className="ws-card">
      <ViewTabs
        label="Views"
        views={views}
        current={view?.id}
        onChoose={(id) => {
          const next = VIEWS.find((item) => item.id === id);
          change({ status: next.status, age: next.age });
        }}
      />
      <Toolbar onClear={isFiltered ? clear : undefined}>
        <SearchField
          label="Search vehicles"
          placeholder="Registration, make, model or year"
          value={text}
          onSearch={search}
        />
        {branches && (
          <FilterSelect
            label="Branch"
            value={branchId}
            onChange={(value) => change({ branchId: value })}
            options={[
              { value: '', label: 'All branches' },
              ...branches.map((branch) => ({
                value: String(branch.id),
                label: `${branch.name}, ${branch.city}`,
              })),
            ]}
          />
        )}
        <FilterSelect
          label="Status"
          value={status}
          onChange={(value) => change({ status: value })}
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          label={`Days in stock (up to or over ${LIMITS.AGEING_DAYS.at(-1)})`}
          value={age}
          onChange={(value) => change({ age: value })}
          options={AGE_OPTIONS}
        />
        <FilterSelect
          label="Make"
          value={chosenMake}
          onChange={(value) => change({ make: value })}
          options={[
            { value: '', label: 'All makes' },
            ...makes.map((name) => ({ value: name, label: name })),
          ]}
        />
      </Toolbar>
      {rows.length === 0 && isFiltered && (
        <TableEmpty
          message="No vehicles match these filters."
          action={
            <button type="button" onClick={clear} className="ws-button">
              Clear filters
            </button>
          }
        />
      )}
      {rows.length === 0 && !isFiltered && (
        <TableEmpty message="No vehicles yet. They appear here when one is recorded." />
      )}
      {rows.length > 0 && (
        <>
          <DataTable caption={caption} columns={columns} rows={rows} sort={sort} onSort={sortBy} />
          <TableFooter
            meta={meta}
            noun={meta.total === 1 ? 'vehicle' : 'vehicles'}
            onPage={setPage}
            onSize={setSize}
          />
        </>
      )}
    </div>
  );
}
