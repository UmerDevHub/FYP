import { CAR_SORT } from '@v360/shared/constants';
import { Check, LayoutGrid, List } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import crown from '../../assets/hero-crown.webp';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Breadcrumb, EmptyBox } from '../../components/site/parts.jsx';
import { carWord } from '../../lib/carOptions.js';
import CarCard from './CarCard.jsx';
import { readFilters, writeFilters } from './carFilters.js';
import CarRow from './CarRow.jsx';
import FilterSidebar from './FilterSidebar.jsx';
import Pager from './Pager.jsx';
import { useCarFacets, useCars } from './publicHooks.js';

const SORT_LABELS = {
  [CAR_SORT.NEWEST]: 'Listed Date: Recent First',
  [CAR_SORT.PRICE_LOW]: 'Price: Low to High',
  [CAR_SORT.PRICE_HIGH]: 'Price: High to Low',
  [CAR_SORT.MILEAGE_LOW]: 'Mileage: Low to High',
  [CAR_SORT.YEAR_NEW]: 'Model Year: Latest First',
};

// The promotion stands after this many cars.
const PROMO_PLACE = 4;

// "Used Toyota Corolla Cars For Sale In Islamabad"
function makeTitle(filters) {
  const words = [
    'Used',
    filters.transmission && carWord(filters.transmission),
    filters.fuel && carWord(filters.fuel),
    filters.make,
    filters.model,
    filters.bodyType && carWord(filters.bodyType),
    'Cars For Sale In',
    filters.city ?? 'Pakistan',
  ];
  return words.filter(Boolean).join(' ');
}

function InspectionPromo() {
  return (
    <div className="relative overflow-hidden border border-plate bg-white p-7 pr-[300px] max-md:p-5">
      <h2 className="font-heading text-[22px]">
        AK Motors <span className="text-plate">Car Inspection</span>
      </h2>
      <p className="mt-1 text-[16px]">We inspect your car on 175 checkpoints</p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
        {['Engine', 'Suspension', 'Exterior', 'Interior'].map((part) => (
          <li key={part} className="inline-flex items-center gap-1">
            <Check aria-hidden="true" className="size-4 text-plate" strokeWidth={3} />
            {part}
          </li>
        ))}
      </ul>
      <Link to="/book-inspection" className="site-btn site-btn-accent mt-4">
        Book Now
      </Link>
      <img
        src={crown}
        alt=""
        loading="lazy"
        className="absolute right-4 bottom-3 w-[260px] max-md:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute top-3 right-4 flex size-[82px] flex-col items-center justify-center rounded-full border-2 border-white bg-plate text-white max-md:hidden"
      >
        <span className="text-[20px] leading-tight">9/10</span>
        <span className="text-[11px] uppercase">Condition</span>
      </span>
    </div>
  );
}

function ViewButton({ isChosen, Icon, label, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onClick}
      className={`inline-flex min-h-[26px] cursor-pointer items-center gap-1 border border-line px-2 text-[12px] uppercase first:rounded-l-[3px] last:rounded-r-[3px] last:border-l-0 max-sm:min-h-11 max-sm:px-3 ${
        isChosen ? 'bg-[#ececec] shadow-[inset_0_2px_3px_rgb(0_0_0/0.1)]' : 'bg-white'
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </button>
  );
}

// FR-CU-01 to FR-CU-03: the cars for sale, with filters, sorting and pages. The filters live in
// the page address, so a search can be shared and the back button works.
export default function CarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const facets = useCarFacets().data;
  const carsQuery = useCars(filters);
  const [view, setView] = useState('list');

  const { sort, page, limit, ...chosenFilters } = filters;
  const activeCount = Object.keys(chosenFilters).length;
  const title = makeTitle(filters);

  function changeFilters(change) {
    setSearchParams(writeFilters({ ...filters, page: 1, ...change }));
  }

  function changePage(newPage) {
    changeFilters({ page: newPage });
    window.scrollTo({ top: 0 });
  }

  const cars = carsQuery.data?.data ?? [];
  const meta = carsQuery.data?.meta;
  const firstPlace = meta ? (page - 1) * limit + 1 : 0;

  return (
    <div className="site-container pt-14 pb-14 max-sm:pt-6">
      <h1 className="site-title">{title}</h1>
      <div className="mt-2 mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Breadcrumb
          trail={[
            { label: 'Home', to: '/' },
            { label: 'Used Cars', to: '/used-cars' },
            { label: title },
          ]}
        />
        {meta?.total > 0 && (
          <p className="text-muted" aria-live="polite">
            <b className="font-heading">
              {firstPlace} - {firstPlace + cars.length - 1}
            </b>{' '}
            of <b className="font-heading">{meta.total}</b> Results
          </p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[235px_1fr]">
        <FilterSidebar
          filters={filters}
          facets={facets}
          activeCount={activeCount}
          onChange={changeFilters}
          onClear={() => setSearchParams(writeFilters({ sort }))}
        />

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-5 py-2.5 max-sm:px-3">
            <label className="flex items-center gap-2.5 text-muted">
              Sort By:
              <select
                value={sort}
                onChange={(event) => changeFilters({ sort: event.target.value })}
                className="site-input min-h-[28px] w-[200px] bg-[right_8px_center] px-1.5 py-1 text-[12.5px] max-sm:min-h-11"
              >
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div role="group" aria-label="View" className="flex max-sm:hidden">
              <ViewButton
                Icon={List}
                label="List"
                isChosen={view === 'list'}
                onClick={() => setView('list')}
              />
              <ViewButton
                Icon={LayoutGrid}
                label="Grid"
                isChosen={view === 'grid'}
                onClick={() => setView('grid')}
              />
            </div>
          </div>

          {carsQuery.isPending && <LoadingText>Loading the cars.</LoadingText>}
          {carsQuery.isError && (
            <LoadError message={carsQuery.error.message} onRetry={carsQuery.refetch} />
          )}
          {carsQuery.isSuccess && cars.length === 0 && (
            <EmptyBox message="No cars match your filters.">
              <button
                type="button"
                onClick={() => setSearchParams(writeFilters({ sort }))}
                className="site-btn site-btn-accent"
              >
                Clear the filters
              </button>
            </EmptyBox>
          )}

          {view === 'list' ? (
            <div className="space-y-5">
              {cars.map((car, place) => (
                <Fragment key={car.id}>
                  <CarRow car={car} />
                  {place === Math.min(PROMO_PLACE, cars.length) - 1 && <InspectionPromo />}
                </Fragment>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}

          {meta && meta.totalPages > 1 && <Pager meta={meta} onPage={changePage} />}
        </div>
      </div>
    </div>
  );
}
