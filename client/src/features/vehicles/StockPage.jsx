import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { MapPin, Search, TriangleAlert, Warehouse, X } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import Table from '../../components/Table.jsx';
import TextLink from '../../components/TextLink.jsx';
import LoadError from '../../components/LoadError.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Badge, Button, Field, Select } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { STATUS_OPTIONS } from './statusOptions.js';
import { useStock } from './vehicleHooks.js';

const AGEING_ORDER = [
  AGEING_GROUP.FRESH,
  AGEING_GROUP.AGEING,
  AGEING_GROUP.OLD,
  AGEING_GROUP.VERY_OLD,
];

const AGEING_LOOKS = {
  [AGEING_GROUP.FRESH]: {
    tone: 'pass',
    dot: 'bg-pass',
    row: '',
    days: 'text-ink',
  },
  [AGEING_GROUP.AGEING]: {
    tone: 'warn',
    dot: 'bg-plate',
    row: '',
    days: 'text-ink',
  },
  [AGEING_GROUP.OLD]: {
    tone: 'warn',
    dot: 'bg-warn',
    row: '',
    days: 'text-warn',
  },
  [AGEING_GROUP.VERY_OLD]: {
    tone: 'fail',
    dot: 'bg-fail',
    row: 'bg-fail/5 md:bg-fail/5 border-l-4 border-l-fail',
    days: 'text-fail',
  },
};

const SKELETON_ROWS = [1, 2, 3, 4, 5];

function AgeingBadge({ group }) {
  const look = AGEING_LOOKS[group] ?? AGEING_LOOKS[AGEING_GROUP.FRESH];
  return (
    <Badge tone={look.tone}>
      {group === AGEING_GROUP.VERY_OLD ? (
        <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0" />
      ) : (
        <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${look.dot}`} />
      )}
      <span>{ageingLabel(group)}</span>
    </Badge>
  );
}

function AgeingLegend() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-muted">
      {AGEING_ORDER.map((group) => {
        const look = AGEING_LOOKS[group];
        return (
          <span key={group} className="inline-flex items-center gap-2">
            {group === AGEING_GROUP.VERY_OLD ? (
              <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-fail" />
            ) : (
              <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${look.dot}`} />
            )}
            <span>{ageingLabel(group)}</span>
          </span>
        );
      })}
    </div>
  );
}

function StockSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the inventory"
      className="mt-6 overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the inventory.</span>
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center gap-4 py-2">
            <div className="h-7 w-24 shrink-0 animate-pulse rounded-lg bg-paper" />
            <div className="h-4 flex-1 animate-pulse rounded-lg bg-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StockTable({ vehicles }) {
  return (
    <Table
      head={
        <>
          <th>Plate</th>
          <th>Car</th>
          <th>Branch</th>
          <th>Status</th>
          <th>Days in stock</th>
          <th>Group</th>
        </>
      }
    >
      {vehicles.map((vehicle) => {
        const look = AGEING_LOOKS[vehicle.ageingGroup] ?? AGEING_LOOKS[AGEING_GROUP.FRESH];
        return (
          <tr key={vehicle.id} className={look.row}>
            <td className="pr-32 md:pr-4">
              <PlateBadge registrationNumber={vehicle.registrationNo} />
            </td>
            <td className="mt-1 md:mt-0">
              <TextLink to={`/staff/vehicles/${vehicle.id}/history`}>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </TextLink>
            </td>
            <td className="text-[13.5px] text-muted md:text-[14px] md:text-ink">
              <div className="flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
                <span>
                  {vehicle.branchName}, {vehicle.branchCity}
                </span>
              </div>
            </td>
            <td className="absolute top-4 right-4 md:static">
              <VehicleStatusBadge status={vehicle.status} />
            </td>
            <td className={`text-[14px] font-bold ${look.days}`}>
              <span className="text-[12px] font-medium text-muted md:hidden">Days in stock: </span>
              <span>{vehicle.daysInStock}</span>
            </td>
            <td className="mt-1 md:mt-0">
              <AgeingBadge group={vehicle.ageingGroup} />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}

// The filters live in the page address. The make is sent with the button, the others at once.
function StockFilters({ searchParams, setFilter, onClear }) {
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

  const activeBranchId = searchParams.get('branchId');
  const activeStatus = searchParams.get('status');
  const activeMake = searchParams.get('make');

  const chips = [];
  if (activeBranchId) {
    const foundBranch = (branches.data ?? []).find(
      (branch) => String(branch.id) === String(activeBranchId),
    );
    const branchLabel = foundBranch
      ? `${foundBranch.name}, ${foundBranch.city}`
      : `Branch ${activeBranchId}`;
    chips.push({ name: 'branchId', label: branchLabel });
  }
  if (activeStatus) {
    const foundStatus = STATUS_OPTIONS.find((option) => option.value === activeStatus);
    chips.push({ name: 'status', label: foundStatus?.label ?? activeStatus });
  }
  if (activeMake) {
    chips.push({ name: 'make', label: `Make: ${activeMake}` });
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mt-5 flex flex-wrap items-center gap-2.5">
        <Select
          label="Branch"
          hideLabel
          wrapperClassName="w-full sm:w-52"
          options={branchOptions}
          value={activeBranchId ?? ''}
          onChange={(event) => setFilter('branchId', event.target.value)}
        />
        <Select
          label="Status"
          hideLabel
          wrapperClassName="w-full sm:w-52"
          options={STATUS_OPTIONS}
          value={activeStatus ?? ''}
          onChange={(event) => setFilter('status', event.target.value)}
        />
        <Field
          label="Make"
          hideLabel
          wrapperClassName="w-full sm:w-60"
          icon={Search}
          placeholder="Make, for example Toyota"
          value={make}
          onChange={(event) => setMake(event.target.value)}
        />
        <Button type="submit" variant="secondary" className="w-full sm:w-auto">
          <span>Show make</span>
        </Button>
      </form>
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.name}
              type="button"
              onClick={() => setFilter(chip.name, '')}
              className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-petrol/25 bg-petrol-tint/65 px-3 text-[12.5px] font-semibold text-petrol transition-colors hover:bg-petrol-tint"
            >
              <span>{chip.label}</span>
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer px-1 text-[13px] font-semibold text-petrol hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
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
      <title>Inventory | AK Motors</title>
      <div>
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Inventory of all branches
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          Every car in stock, with how many days it has been here.
        </p>
      </div>
      {/* key: after "Clear filters" the make box starts empty again. */}
      <StockFilters
        key={searchParams.get('make')}
        searchParams={searchParams}
        setFilter={setFilter}
        onClear={() => setSearchParams({})}
      />
      <AgeingLegend />
      {stock.isPending && <StockSkeleton />}
      {stock.isError && <LoadError message={stock.error.message} onRetry={stock.refetch} />}
      {stock.isSuccess && stock.data.length === 0 && (
        <EmptyState
          icon={Warehouse}
          message="No vehicles match these filters."
          action={
            <Button variant="accent" onClick={() => setSearchParams({})}>
              Clear filters
            </Button>
          }
        />
      )}
      {stock.isSuccess && stock.data.length > 0 && <StockTable vehicles={stock.data} />}
    </div>
  );
}
