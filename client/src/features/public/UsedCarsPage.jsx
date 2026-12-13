import { CAR_SORT } from '@v360/shared/constants';
import { ClipboardCheck, Handshake, Store } from 'lucide-react';
import { Link } from 'react-router';
import { Band, SectionHead } from '../../components/site/parts.jsx';
import { CarCarousel, CarTiles, LinkGrid, MakeGrid } from './browse.jsx';
import {
  BODY_TYPE_LINKS,
  BUDGET_LINKS,
  CATEGORY_LINKS,
  makeFacetLinks,
  makeYearLinks,
} from './browseLinks.js';
import { PRICE_RANGES, useCarSearch } from './carSearch.js';
import InspectionBand from './InspectionBand.jsx';
import { useCarFacets, useCars } from './publicHooks.js';

const ALL_CARS = { sort: CAR_SORT.NEWEST, page: 1, limit: 50 };

const BENEFITS = [
  {
    Icon: ClipboardCheck,
    title: 'Inspected Cars',
    text: 'Read the 175-point report before you visit.',
  },
  {
    Icon: Handshake,
    title: 'One Clear Price',
    text: 'The price on the page is the price of the car.',
  },
  { Icon: Store, title: 'Visit a Branch', text: 'See the car and take a test drive with us.' },
];

// The white box that lies half on the dark band
function SearchBox({ cities }) {
  const { values, setValue, search } = useCarSearch();
  return (
    <form
      onSubmit={search}
      className="site-box -mt-[60px] p-5 pt-10 shadow-[0_1px_4px_rgb(0_0_0/0.1)] max-sm:pt-5"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <input
          type="search"
          aria-label="Car make or model"
          placeholder="Car Make or Model"
          value={values.keyword}
          onChange={(event) => setValue('keyword', event.target.value)}
          className="site-input"
        />
        <select
          aria-label="City"
          value={values.city}
          onChange={(event) => setValue('city', event.target.value)}
          className="site-input"
        >
          <option value="">All Cities</option>
          {cities.map((city) => (
            <option key={city.value}>{city.value}</option>
          ))}
        </select>
        <select
          aria-label="Price range"
          value={values.price}
          onChange={(event) => setValue('price', event.target.value)}
          className="site-input"
        >
          {PRICE_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4 max-sm:mt-4 max-sm:flex-col-reverse max-sm:items-stretch max-sm:text-center">
        <Link to="/cars" className="site-link text-[16px] max-sm:py-2">
          More Search Options
        </Link>
        <button
          type="submit"
          className="site-btn site-btn-accent min-h-12 min-w-[138px] text-[18px]"
        >
          Search
        </button>
      </div>
    </form>
  );
}

function Benefits() {
  return (
    <div className="grid items-center gap-y-6 pt-9 pb-11 md:grid-cols-[repeat(3,1fr)_1fr]">
      {BENEFITS.map(({ Icon, title, text }) => (
        <div
          key={title}
          className="flex flex-col items-center px-6 text-center md:border-r md:border-line"
        >
          <Icon aria-hidden="true" className="size-12 text-petrol" strokeWidth={1.25} />
          <h2 className="mt-2.5 font-heading text-[18px] text-ink">{title}</h2>
          <p className="max-w-[200px]">{text}</p>
        </div>
      ))}
      <div className="relative text-center">
        <Link to="/sell" className="site-btn site-btn-accent min-h-[46px] px-6 text-[18px]">
          Sell Your Car
        </Link>
        <svg
          viewBox="0 0 110 44"
          aria-hidden="true"
          className="mx-auto mt-2 h-10 w-[110px] text-plate max-md:hidden"
        >
          <path
            d="M6 4 Q44 64 96 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="2 3"
          />
          <path d="M104 4 L88 12 L96 14 L98 22 Z" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

// "Used Cars" in the menu: search, and every way to browse the cars.
export default function UsedCarsPage() {
  const facets = useCarFacets().data;
  const cars = useCars(ALL_CARS).data?.data ?? [];
  const bestCars = cars
    .filter((car) => car.rating !== null)
    .sort((first, second) => second.rating - first.rating);

  return (
    <>
      <div className="bg-petrol pt-[50px] pb-[100px] text-white">
        <div className="site-container">
          <h1 className="font-body text-[28px] leading-tight font-normal text-white">
            Find Used Cars in Pakistan
          </h1>
          <p className="text-[16px]">Every car is inspected, so you know what you are buying</p>
        </div>
      </div>
      <div className="site-container">
        <SearchBox cities={facets?.city ?? []} />
        <Benefits />
      </div>

      {cars.length > 0 && (
        <Band>
          <SectionHead
            title="Latest Used Cars for Sale"
            to="/cars"
            linkLabel="View All Used Cars"
          />
          <CarCarousel label="Latest used cars" cars={cars} />
        </Band>
      )}
      {bestCars.length > 0 && (
        <Band isGrey>
          <SectionHead
            title="Top Rated by AK Motors"
            to="/cars"
            linkLabel="View All Inspected Cars"
          />
          <CarCarousel label="Top rated cars" cars={bestCars} />
        </Band>
      )}
      <InspectionBand />
      {facets?.city.length > 0 && (
        <Band isGrey>
          <SectionHead title="Used Cars by City" />
          <LinkGrid links={makeFacetLinks(facets.city, 'city')} />
        </Band>
      )}
      {facets?.make.length > 0 && (
        <Band>
          <SectionHead title="Used Cars by Popular Makes & Models" />
          <MakeGrid makes={facets.make} models={facets.model} />
        </Band>
      )}
      <Band isGrey>
        <SectionHead title="Used Cars by Category" />
        <CarTiles links={CATEGORY_LINKS} />
      </Band>
      <Band>
        <SectionHead title="Used Cars by Budget" />
        <LinkGrid links={BUDGET_LINKS} />
      </Band>
      <Band isGrey>
        <SectionHead title="Used Cars by Body Type" />
        <CarTiles links={BODY_TYPE_LINKS} />
      </Band>
      {facets?.year.length > 0 && (
        <Band>
          <SectionHead title="Used Cars By Year" />
          <LinkGrid links={makeYearLinks(facets.year)} columns="lg:grid-cols-6" />
        </Band>
      )}
    </>
  );
}
