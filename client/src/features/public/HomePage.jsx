import { CAR_SORT } from '@v360/shared/constants';
import {
  Banknote,
  BadgeCheck,
  ChevronRight,
  ClipboardCheck,
  KeyRound,
  MapPin,
  Phone,
  Search,
} from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import branchShowroom2 from '../../assets/branch-showroom-2.jpg';
import branchShowroom3 from '../../assets/branch-showroom-3.jpg';
import civic from '../../assets/hero-civic.webp';
import crown from '../../assets/hero-crown.webp';
import { Band, LineTabs, SectionHead, TickList } from '../../components/site/parts.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { CarCarousel, CarTiles, MakeGrid, WordTiles } from './browse.jsx';
import { BODY_TYPE_LINKS, BUDGET_LINKS, CATEGORY_LINKS, makeFacetLinks } from './browseLinks.js';
import { PRICE_RANGES, useCarSearch } from './carSearch.js';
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
          Every car is inspected, so you know what you are buying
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

function SellOption({ title, ticks, to, button, buttonClass }) {
  return (
    <div className="max-md:text-left">
      <h3 className="font-heading text-[19px]">{title}</h3>
      <TickList items={ticks} className="mt-3" />
      <Link to={to} className={`site-btn mt-6 min-h-[46px] px-7 text-[18px] ${buttonClass}`}>
        {button}
      </Link>
    </div>
  );
}

// The box with two ways to start, and OR between them. The heading sits on the top line.
function SellBox() {
  return (
    <Band className="py-[60px] max-sm:pt-14">
      <div className="relative border border-line px-7 pt-12 pb-8 max-sm:px-4">
        <h2 className="absolute -top-4 left-1/2 w-max max-w-[calc(100%-24px)] -translate-x-1/2 bg-white px-5 text-center font-heading text-[24px] leading-8 text-ink max-sm:-top-7 max-sm:px-2 max-sm:text-[20px] max-sm:leading-7">
          Sell Your Car to AK Motors and Get the Best Price
        </h2>
        <div className="grid gap-x-10 gap-y-7 max-sm:pt-4 md:grid-cols-[1fr_40px_0.95fr]">
          <SellOption
            title="Sell Your Car to Us!"
            ticks={[
              'Send the details in 3 easy steps',
              'The branch you choose replies to you',
              'Follow your request in your account',
            ]}
            to="/sell"
            button="Sell Your Car"
            buttonClass="site-btn-accent"
          />
          <div className="relative flex items-center justify-center max-md:hidden">
            <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-line" />
            <span className="relative bg-white py-2 font-heading text-[22px] font-bold text-[#8a8a8a]">
              OR
            </span>
          </div>
          <SellOption
            title="Get It Inspected First"
            ticks={[
              'Know the real condition before you sell',
              'A 175-point report for your own car',
              'Read, print or download the report',
            ]}
            to="/book-inspection"
            button="Book an Inspection"
            buttonClass="site-btn-dark"
          />
        </div>
      </div>
    </Band>
  );
}

const OFFERINGS = [
  { name: 'Sell Your Car', to: '/sell', src: civic, Icon: Banknote },
  { name: 'Car Inspection', to: '/book-inspection', src: crown, Icon: ClipboardCheck },
  { name: 'Inspected Used Cars', to: '/cars', src: crown, Icon: BadgeCheck },
  { name: 'Test Drive at a Branch', to: '/cars', src: civic, Icon: KeyRound },
];

function Offerings() {
  return (
    <Band>
      <SectionHead title="AK Motors Offerings" />
      <ul className="grid gap-5 md:grid-cols-2 max-sm:gap-3">
        {OFFERINGS.map(({ Icon, ...offering }) => (
          <li key={offering.name}>
            <Link
              to={offering.to}
              className="group flex min-h-[105px] items-center gap-5 border border-line px-5 py-3 hover:border-[#b5b5b5]"
            >
              <span className="relative w-[120px] shrink-0 pt-3">
                <img src={offering.src} alt="" loading="lazy" />
                <span className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-full bg-plate text-white">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
              </span>
              <span className="self-start pt-2.5 font-heading text-[15px] font-bold">
                <span className="block text-plate">AK Motors</span>
                <span className="block text-[16px] text-ink uppercase group-hover:text-petrol">
                  {offering.name}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  );
}

const BRANCH_PHOTOS = [branchShowroom2, branchShowroom3];

function Branches() {
  const branches = useBranches().data ?? [];
  if (branches.length === 0) return null;

  return (
    <Band isGrey id="branches">
      <SectionHead title="Visit Our Branches" />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((branch, place) => (
          <li key={branch.id} className="site-box overflow-hidden">
            <img
              src={BRANCH_PHOTOS[place % BRANCH_PHOTOS.length]}
              alt=""
              loading="lazy"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-3.5">
              <h3 className="font-heading text-[16px]">
                {branch.name}, {branch.city}
              </h3>
              {branch.address && (
                <p className="mt-1 flex items-start gap-1.5 text-muted">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {branch.address}
                </p>
              )}
              {branch.phone && (
                <a
                  href={`tel:${branch.phone}`}
                  className="site-link mt-1 inline-flex items-center gap-1.5 max-sm:min-h-11"
                >
                  <Phone aria-hidden="true" className="size-4" />
                  {branch.phone}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Band>
  );
}

// "/#branches" in the header scrolls to the branches, also when another page was open.
function useScrollToHash(isReady) {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash && isReady) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, isReady]);
}

export default function HomePage() {
  const facets = useCarFacets().data;
  const carsQuery = useCars(ALL_CARS);
  const branchesQuery = useBranches();
  const cars = carsQuery.data?.data ?? [];
  const bestCars = cars
    .filter((car) => car.rating !== null)
    .sort((first, second) => second.rating - first.rating);
  useScrollToHash(carsQuery.isFetched && branchesQuery.isFetched && Boolean(facets));

  const tabs = [
    { id: 'category', label: 'Category', content: <CarTiles links={CATEGORY_LINKS} /> },
    {
      id: 'city',
      label: 'City',
      content: <WordTiles links={makeFacetLinks(facets?.city, 'city')} />,
    },
    {
      id: 'make',
      label: 'Make',
      content: <WordTiles links={makeFacetLinks(facets?.make, 'make')} />,
    },
    {
      id: 'model',
      label: 'Model',
      content: <WordTiles links={makeFacetLinks(facets?.model, 'model').slice(0, 12)} />,
    },
    { id: 'budget', label: 'Budget', content: <WordTiles links={BUDGET_LINKS} /> },
    { id: 'body', label: 'Body Type', content: <CarTiles links={BODY_TYPE_LINKS} /> },
  ];

  return (
    <>
      <Hero cities={facets?.city ?? []} />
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
      {facets?.make.length > 0 && (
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
