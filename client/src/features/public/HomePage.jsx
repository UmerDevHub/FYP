import { CAR_SORT } from '@v360/shared/constants';
import { ChevronRight, Search } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Band, LineTabs, SectionHead } from '../../components/site/parts.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { CarCarousel, CarTiles, MakeGrid, WordTiles } from './browse.jsx';
import { BODY_TYPE_LINKS, BUDGET_LINKS, CATEGORY_LINKS, makeFacetLinks } from './browseLinks.js';
import { PRICE_RANGES, useCarSearch } from './carSearch.js';
import { Branches, Offerings, SellBox } from './HomeSections.jsx';
import InspectionBand from './InspectionBand.jsx';
import { useCarFacets, useCars } from './publicHooks.js';

const ALL_CARS = { sort: CAR_SORT.NEWEST, page: 1, limit: 50 };

function Hero({ cities }) {
  const { values, setValue, search } = useCarSearch();
  const field = 'h-[50px] w-full bg-white px-[18px] text-ink outline-offset-[-3px]';

  return (
    <section className="site-hero">
      <div className="site-container flex flex-col items-center pt-[220px] pb-[90px] text-center text-white max-sm:pt-[156px] max-sm:pb-14">
        <h1 className="font-body text-[38px] leading-tight font-normal text-white max-sm:text-[28px]">
          Find Used Cars in Pakistan
        </h1>
        <p className="text-[18px] max-sm:mt-1 max-sm:text-[16px]">
          Cars from the branches of AK Motors
        </p>

        <form
          onSubmit={search}
          className="mt-7 grid w-full max-w-[812px] overflow-hidden rounded-[3px] text-[14px] sm:grid-cols-[1.6fr_1.08fr_1fr_66px] max-sm:gap-px max-sm:text-[16px]"
        >
          <input
            type="search"
            aria-label="Car make or model"
            placeholder="Car Make or Model"
            value={values.keyword}
            onChange={(event) => setValue('keyword', event.target.value)}
            className={`${field} placeholder:text-ink`}
          />
          <select
            aria-label="City"
            value={values.city}
            onChange={(event) => setValue('city', event.target.value)}
            className={`site-input rounded-none border-y-0 border-r-0 ${field}`}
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
            className={`site-input rounded-none border-y-0 border-r-0 ${field}`}
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            aria-label="Search cars"
            className="flex h-[50px] cursor-pointer items-center justify-center gap-2 bg-plate text-white hover:bg-[#a14000]"
          >
            <Search aria-hidden="true" className="size-6" strokeWidth={3} />
            <span className="sm:hidden">Search</span>
          </button>
        </form>

        <Link
          to="/used-cars"
          className="mt-[30px] inline-flex h-[26px] items-center gap-1.5 rounded-[2px] border border-white px-6 text-[12px] hover:bg-white hover:text-petrol max-sm:h-11 max-sm:text-[14px]"
        >
          Find More <ChevronRight aria-hidden="true" className="size-3.5" strokeWidth={3} />
        </Link>
      </div>
    </section>
  );
}

// "/#branches" in the header scrolls to the branches.
function useScrollToHash(isReady) {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash && isReady) {
      const section = document.getElementById(hash.slice(1));
      if (section) {
        section.scrollIntoView();
      }
    }
  }, [hash, isReady]);
}

export default function HomePage() {
  const facetsQuery = useCarFacets();
  const carsQuery = useCars(ALL_CARS);
  const branchesQuery = useBranches();

  let facets = { city: [], make: [], model: [] };
  if (facetsQuery.data) {
    facets = facetsQuery.data;
  }

  let cars = [];
  if (carsQuery.data) {
    cars = carsQuery.data.data;
  }

  // Inspected cars, the best rating first
  const bestCars = [];
  for (const car of cars) {
    if (car.rating !== null) {
      bestCars.push(car);
    }
  }
  bestCars.sort((first, second) => second.rating - first.rating);

  const isReady = carsQuery.isFetched && branchesQuery.isFetched && Boolean(facetsQuery.data);
  useScrollToHash(isReady);

  const modelLinks = makeFacetLinks(facets.model, 'model').slice(0, 12);
  const tabs = [
    { id: 'category', label: 'Category', content: <CarTiles links={CATEGORY_LINKS} /> },
    {
      id: 'city',
      label: 'City',
      content: <WordTiles links={makeFacetLinks(facets.city, 'city')} />,
    },
    {
      id: 'make',
      label: 'Make',
      content: <WordTiles links={makeFacetLinks(facets.make, 'make')} />,
    },
    { id: 'model', label: 'Model', content: <WordTiles links={modelLinks} /> },
    { id: 'budget', label: 'Budget', content: <WordTiles links={BUDGET_LINKS} /> },
    { id: 'body', label: 'Body Type', content: <CarTiles links={BODY_TYPE_LINKS} /> },
  ];

  return (
    <>
      <Hero cities={facets.city} />
      <SellBox />
      <Band isGrey>
        <h2 className="site-heading mb-3">Browse Used Cars</h2>
        <LineTabs label="Browse used cars" tabs={tabs} />
      </Band>
      <Offerings />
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
      {facets.make.length > 0 && (
        <Band isGrey>
          <SectionHead title="Used Cars by Make" />
          <MakeGrid makes={facets.make} />
        </Band>
      )}
      <InspectionBand />
      <Branches />
    </>
  );
}
