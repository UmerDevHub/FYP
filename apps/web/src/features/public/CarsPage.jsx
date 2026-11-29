import { CAR_SORT } from '@v360/shared/constants';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '../../components/feedback.jsx';
import { Button, Select, Spinner } from '../../components/ui.jsx';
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

function describeCount(total) {
  if (total === 1) return '1 car for sale';
  return `${total} cars for sale`;
}

function CarResults({ answer, onPage, onClear }) {
  if (answer.data.length === 0) {
    return (
      <EmptyState
        message="No cars match these filters."
        action={
          <Button variant="secondary" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    );
  }
  return (
    <>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {answer.data.map((car) => (
          <CarCard key={car.id} car={car} />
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
  const filters = readFilters(searchParams);
  const cars = useCars(filters);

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
    setSearchParams({});
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[250px_1fr] lg:gap-8">
      <title>Cars for sale | AK Motors</title>
      <aside className="order-2 lg:order-1">
        {/* On a phone the filters open with a button; on a wide screen they are always there. */}
        <div className="lg:hidden">
          <Button variant="secondary" onClick={() => setAreFiltersOpen(!areFiltersOpen)}>
            {areFiltersOpen ? 'Hide filters' : 'Filter cars'}
          </Button>
        </div>
        <div className={`mt-4 lg:mt-[0px] lg:block ${areFiltersOpen ? '' : 'hidden'}`}>
          {/* key: the form starts again when the address changes (for example the back button). */}
          <FilterForm
            key={searchParams.toString()}
            filters={filters}
            onFilter={applyFilters}
            onClear={clearFilters}
          />
        </div>
      </aside>
      <section className="order-3 lg:order-2">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-title font-bold">
            {cars.isSuccess ? describeCount(cars.data.meta.total) : 'Cars for sale'}
          </h1>
          <Select label="Sort" options={SORT_OPTIONS} value={filters.sort} onChange={applySort} />
        </div>
        {cars.isPending && (
          <p className="mt-6 flex items-center gap-2 text-muted" role="status">
            <Spinner /> Loading the cars.
          </p>
        )}
        {cars.isError && (
          <p role="alert" className="mt-6 font-semibold text-fail">
            {cars.error.message}
          </p>
        )}
        {cars.isSuccess && (
          <CarResults answer={cars.data} onPage={goToPage} onClear={clearFilters} />
        )}
      </section>
    </div>
  );
}
