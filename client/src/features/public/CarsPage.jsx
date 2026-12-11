import { CAR_SORT } from '@v360/shared/constants';
import {
  AlertTriangle,
  ArrowUpDown,
  CarFront,
  ChevronDown,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useId, useState } from 'react';
import { useSearchParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { formatMileage, formatPrice } from '../../lib/format.js';
import { useBranches } from '../sell/sellHooks.js';
import CarCard from './CarCard.jsx';
import { readFilters, writeFilters } from './carFilters.js';
import FilterForm from './FilterForm.jsx';
import Pager from './Pager.jsx';
import { useCars } from './publicHooks.js';

const SORT_OPTIONS = [
  { value: CAR_SORT.NEWEST, label: 'Newest first' },
  { value: CAR_SORT.PRICE_LOW, label: 'Price, low to high' },
  { value: CAR_SORT.PRICE_HIGH, label: 'Price, high to low' },
  { value: CAR_SORT.MILEAGE_LOW, label: 'Mileage, low to high' },
  { value: CAR_SORT.YEAR_NEW, label: 'Year, newest first' },
];

const SKELETON_SLOTS = [1, 2, 3, 4, 5, 6];

function describeCount(total) {
  if (total === 1) return '1 car found';
  return `${total} cars found`;
}

function buildFilterChips(filters, branches) {
  const chips = [];
  if (filters.keyword) chips.push({ keys: ['keyword'], label: `"${filters.keyword}"` });
  if (filters.make) chips.push({ keys: ['make'], label: filters.make });
  if (filters.model) chips.push({ keys: ['model'], label: filters.model });
  if (filters.variant) chips.push({ keys: ['variant'], label: filters.variant });
  if (filters.yearFrom !== undefined || filters.yearTo !== undefined) {
    chips.push({
      keys: ['yearFrom', 'yearTo'],
      label: `Year ${filters.yearFrom ?? 'Any'}–${filters.yearTo ?? 'Any'}`,
    });
  }
  if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
    chips.push({
      keys: ['minPrice', 'maxPrice'],
      label: `${formatPrice(filters.minPrice)} – ${formatPrice(filters.maxPrice)}`,
    });
  } else if (filters.maxPrice !== undefined) {
    chips.push({ keys: ['maxPrice'], label: `Under ${formatPrice(filters.maxPrice)}` });
  } else if (filters.minPrice !== undefined) {
    chips.push({ keys: ['minPrice'], label: `From ${formatPrice(filters.minPrice)}` });
  }
  if (filters.minMileage !== undefined || filters.maxMileage !== undefined) {
    chips.push({
      keys: ['minMileage', 'maxMileage'],
      label: `${filters.minMileage !== undefined ? formatMileage(filters.minMileage) : '0 km'} – ${
        filters.maxMileage !== undefined ? formatMileage(filters.maxMileage) : 'Any'
      }`,
    });
  }
  if (filters.fuel) {
    chips.push({
      keys: ['fuel'],
      label: filters.fuel === 'cng' ? 'CNG' : filters.fuel[0].toUpperCase() + filters.fuel.slice(1),
    });
  }
  if (filters.transmission) {
    chips.push({
      keys: ['transmission'],
      label: filters.transmission[0].toUpperCase() + filters.transmission.slice(1),
    });
  }
  if (filters.bodyType) {
    chips.push({
      keys: ['bodyType'],
      label:
        filters.bodyType === 'suv'
          ? 'SUV'
          : filters.bodyType[0].toUpperCase() + filters.bodyType.slice(1),
    });
  }
  if (filters.minEngine !== undefined || filters.maxEngine !== undefined) {
    chips.push({
      keys: ['minEngine', 'maxEngine'],
      label: `${filters.minEngine ?? 'Any'}–${filters.maxEngine ?? 'Any'} cc`,
    });
  }
  if (filters.colour) chips.push({ keys: ['colour'], label: filters.colour });
  if (filters.city) chips.push({ keys: ['city'], label: filters.city });
  if (filters.branchId !== undefined) {
    const branch = branches.find((b) => String(b.id) === String(filters.branchId));
    chips.push({
      keys: ['branchId'],
      label: branch ? `${branch.name}, ${branch.city}` : `Branch #${filters.branchId}`,
    });
  }
  return chips;
}

function LoadingCarCards() {
  return (
    <div className="mt-4">
      <LoadingText>Loading the cars.</LoadingText>
      <div
        aria-hidden="true"
        className="mt-2 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4"
      >
        {SKELETON_SLOTS.map((slot) => (
          <div key={slot} className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="aspect-[16/10] animate-pulse bg-[#f1efec] motion-reduce:animate-none" />
            <div className="space-y-2.5 p-3.5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-petrol-tint motion-reduce:animate-none" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-paper motion-reduce:animate-none" />
              <div className="h-3.5 w-1/2 animate-pulse rounded bg-paper motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CarsErrorCard({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="mt-4 flex flex-col items-center rounded-xl border border-line bg-white px-6 py-10 text-center shadow-2xs"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail">
        <AlertTriangle aria-hidden="true" className="size-6" />
      </div>
      <p className="mt-3 font-heading text-[18px] font-bold text-petrol">Cars could not load</p>
      <p className="mt-1 max-w-md text-[14px] text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95"
      >
        Try again
      </button>
    </div>
  );
}

function CarResults({ answer, onPage, onClear }) {
  if (answer.data.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center rounded-xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
        <div className="flex size-14 items-center justify-center rounded-full bg-petrol-tint text-petrol">
          <CarFront aria-hidden="true" className="size-7" />
        </div>
        <p className="mt-3.5 font-heading text-[18px] font-bold text-petrol">
          No car matches these filters.
        </p>
        <p className="mt-1 max-w-md text-[14px] text-muted">
          Try clearing one or more filters to see all available vehicles.
        </p>
        <button
          type="button"
          onClick={onClear}
          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95"
        >
          Clear filters
        </button>
      </div>
    );
  }
  return (
    <>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
        {answer.data.map((car, index) => (
          <ScrollReveal key={car.id} delay={Math.min(index * 35, 180)} className="h-full">
            <CarCard car={car} />
          </ScrollReveal>
        ))}
      </div>
      <Pager meta={answer.meta} onPage={onPage} />
    </>
  );
}

// UC-05. The filters, the sorting and the page number live in the page address (FR-CU-02).
export default function CarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [areFiltersOpen, setAreFiltersOpen] = useState(false);
  const sortId = useId();
  const filters = readFilters(searchParams);
  const cars = useCars(filters);
  const branches = useBranches().data ?? [];
  const chips = buildFilterChips(filters, branches);
  const totalCount = cars.isSuccess ? cars.data.meta.total : undefined;

  // New filters or a new sorting start again at page 1.
  function applyFilters(chosen) {
    setAreFiltersOpen(false);
    setSearchParams(writeFilters({ ...chosen, sort: filters.sort }));
  }

  function applySort(event) {
    setSearchParams(writeFilters({ ...filters, page: 1, sort: event.target.value }));
  }

  function goToPage(page) {
    setSearchParams(writeFilters({ ...filters, page }));
    window.scrollTo(0, 0);
  }

  function clearFilters() {
    setAreFiltersOpen(false);
    setSearchParams({});
  }

  function removeChip(keys) {
    const next = { ...filters, page: 1 };
    for (const key of keys) {
      delete next[key];
    }
    setSearchParams(writeFilters(next));
  }

  return (
    <div>
      <title>Cars for sale | AK Motors</title>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
            Cars for sale
          </h1>
          <p className="mt-1 text-muted">Every car comes with a 24-point inspection report.</p>
        </div>
        {cars.isSuccess && (
          <p className="font-semibold text-petrol">{describeCount(cars.data.meta.total)}</p>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[290px_1fr] lg:gap-8">
        <aside>
          {/* On mobile/tablet, filters open in a toggleable panel alongside the sort control. */}
          <div className="grid grid-cols-2 gap-3 lg:hidden">
            <button
              type="button"
              aria-expanded={areFiltersOpen}
              onClick={() => setAreFiltersOpen((open) => !open)}
              className="inline-flex min-h-target cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 font-heading text-[14px] font-bold text-petrol shadow-2xs transition-colors hover:border-petrol/40"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              <span>Filters</span>
              {chips.length > 0 && (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-plate text-[11px] font-bold text-ink">
                  {chips.length}
                </span>
              )}
            </button>

            <div className="relative">
              <label htmlFor={`${sortId}-mobile`} className="sr-only">
                Sort
              </label>
              <ArrowUpDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-petrol"
              />
              <select
                id={`${sortId}-mobile`}
                value={filters.sort}
                onChange={applySort}
                className="min-h-target w-full appearance-none rounded-xl border border-line bg-white pr-8 pl-9 text-[13.5px] font-semibold text-petrol shadow-2xs"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted"
              />
            </div>
          </div>

          <div
            className={`mt-4 rounded-2xl border border-line bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] sm:p-5 lg:mt-0 lg:block ${
              areFiltersOpen ? 'block' : 'hidden'
            }`}
          >
            <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5 lg:hidden">
              <h2 className="font-heading text-[16px] font-bold text-petrol">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setAreFiltersOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-paper"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <FilterForm
              filters={filters}
              onFilter={applyFilters}
              onClear={clearFilters}
              totalResults={totalCount}
            />
          </div>
        </aside>

        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.keys.join('-')}
                  type="button"
                  onClick={() => removeChip(chip.keys)}
                  aria-label={`Remove filter: ${chip.label}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[12.5px] font-medium text-ink shadow-2xs transition-colors hover:border-petrol/40 hover:bg-petrol-tint/50"
                >
                  <span>{chip.label}</span>
                  <X aria-hidden="true" className="size-3.5 text-muted" />
                </button>
              ))}
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <label htmlFor={sortId} className="text-[13px] font-medium text-muted">
                Sort by:
              </label>
              <div className="relative">
                <select
                  id={sortId}
                  value={filters.sort}
                  onChange={applySort}
                  className="min-h-[38px] cursor-pointer appearance-none rounded-lg border border-line bg-white pr-8 pl-3 text-[13px] font-semibold text-petrol shadow-2xs transition-colors hover:border-petrol/40"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted"
                />
              </div>
            </div>
          </div>

          {cars.isPending && <LoadingCarCards />}
          {cars.isError && (
            <CarsErrorCard message={cars.error.message} onRetry={() => cars.refetch()} />
          )}
          {cars.isSuccess && (
            <CarResults answer={cars.data} onPage={goToPage} onClear={clearFilters} />
          )}
        </section>
      </div>
    </div>
  );
}
