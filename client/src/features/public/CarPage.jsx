import { CAR_SORT } from '@v360/shared/constants';
import { getRating } from '@v360/shared/inspectionScore';
import {
  CalendarDays,
  ClipboardCheck,
  Download,
  FileCheck2,
  Fuel,
  Gauge,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Breadcrumb, PageError, PageLoading } from '../../components/site/parts.jsx';
import { apiUrl } from '../../lib/api.js';
import { BODY_FILTER_OPTIONS, carWord } from '../../lib/carOptions.js';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import { formatDate, formatMileage, formatPkrShort } from '../../lib/format.js';
import { TestDriveButton, TestDriveDialog } from '../appointments/BookTestDrive.jsx';
import FavouriteButton from '../favourites/FavouriteButton.jsx';
import { CarCarousel } from './browse.jsx';
import { InspectedTag } from './CarCard.jsx';
import CarGallery from './CarGallery.jsx';
import InspectionSummary, { InspectionFindings } from './InspectionSummary.jsx';
import { CallButton } from './PhoneButton.jsx';
import { useCar, useCarReport, useCars } from './publicHooks.js';

// The gear stick pattern, for the transmission
export function GearIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4 6v12M12 6v12M20 6v6H4" />
      {[4, 12, 20].map((x) => (
        <circle key={x} cx={x} cy="4" r="1.6" fill="currentColor" />
      ))}
      {[4, 12].map((x) => (
        <circle key={x} cx={x} cy="20" r="1.6" fill="currentColor" />
      ))}
    </svg>
  );
}

// The links on the left of the page. There is only room for them on a wide screen.
function SideLinks({ links }) {
  return (
    <nav
      aria-label="On this page"
      className="absolute top-0 right-full h-full w-[180px] min-[1400px]:block hidden"
    >
      <ul className="sticky top-6 pt-2 text-muted">
        {links.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} className="flex items-center gap-2.5 py-[7px] hover:text-plate">
              <span
                aria-hidden="true"
                className="border-y-4 border-l-4 border-y-transparent border-l-current"
              />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Four boxes in a row: year, mileage, fuel and gearbox
function MainFacts({ car }) {
  const facts = [
    [CalendarDays, car.year, `/cars?yearFrom=${car.year}&yearTo=${car.year}`],
    [Gauge, formatMileage(car.mileageKm)],
    [Fuel, carWord(car.fuelType), `/cars?fuel=${car.fuelType}`],
    [GearIcon, carWord(car.transmission), `/cars?transmission=${car.transmission}`],
  ];
  return (
    <ul className="grid grid-cols-4 border border-line text-center text-[16px] max-sm:grid-cols-2">
      {facts.map(([Icon, text, to], place) => (
        <li
          key={text}
          className={`flex flex-col items-center gap-3 border-line px-2 py-[18px] ${
            place > 0 ? 'border-l max-sm:border-l-0' : ''
          } ${place % 2 === 1 ? 'max-sm:border-l' : ''} ${place > 1 ? 'max-sm:border-t' : ''}`}
        >
          <Icon aria-hidden="true" className="size-[26px]" strokeWidth={2} />
          {to ? (
            <Link to={to} className="site-link">
              {text}
            </Link>
          ) : (
            text
          )}
        </li>
      ))}
    </ul>
  );
}

function FactTable({ car }) {
  const body = BODY_FILTER_OPTIONS.find((option) => option.value === car.bodyType);
  const facts = [
    ['City', car.branchCity, `/cars?city=${encodeURIComponent(car.branchCity)}`],
    ['Color', car.colour],
    ['Variant', car.variant],
    ['Engine Capacity', car.engineCc ? `${car.engineCc} cc` : null],
    ['Body Type', body?.label, `/cars?bodyType=${car.bodyType}`],
    ['Listed On', formatDate(car.listedAt)],
    ['Branch', car.branchName],
    ['Car Ref #', car.id],
  ].filter(([, value]) => value);

  return (
    <dl className="grid grid-cols-2 gap-x-6 text-[14px] max-sm:grid-cols-1">
      {facts.map(([label, value, to], place) => (
        <div
          key={label}
          className={`flex justify-between gap-3 border-line px-2.5 py-3 ${
            place > 1 ? 'border-t' : 'sm:border-t'
          } ${place === 1 ? 'max-sm:border-t' : ''}`}
        >
          <dt>{label}</dt>
          <dd className="text-right">
            {to ? (
              <Link to={to} className="site-link">
                {value}
              </Link>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TrustBlock({ report }) {
  const points = [
    [ClipboardCheck, report ? 'Inspected By AK Motors' : 'Inspection Not Done Yet'],
    [FileCheck2, report?.documentsVerified ? 'Documents Checked' : 'Documents Not Checked'],
    [ShieldCheck, 'Secure Transaction'],
  ];
  return (
    <div className="bg-plate-tint px-4 pt-6 pb-7 text-center">
      <p className="font-heading text-[16px] leading-6 font-bold">
        Buy This AK Motors
        <br />
        Car with Trust
      </p>
      <ul className="mt-5 grid grid-cols-3 gap-2">
        {points.map(([Icon, text]) => (
          <li key={text} className="font-heading text-[13px] leading-[18px] font-bold">
            <span className="mx-auto mb-2.5 flex size-[50px] items-center justify-center rounded-full bg-petrol text-white">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function maskPhone(phone) {
  return phone.slice(0, 4) + 'X'.repeat(Math.max(phone.length - 4, 0));
}

// The large button: first the hidden number, and after a click the number that calls.
function LargePhoneButton({ phone, isShown, onShow }) {
  const classes =
    'site-btn site-btn-accent min-h-[58px] w-full gap-3.5 rounded-[2px] text-left leading-tight';
  const content = (
    <>
      <Phone aria-hidden="true" className="size-6 fill-current" strokeWidth={1} />
      <span>
        <span className="block text-[21px] tabular-nums">{isShown ? phone : maskPhone(phone)}</span>
        <span className="mt-0.5 block text-[12px]">
          {isShown ? 'Call the branch' : 'Show Phone Number'}
        </span>
      </span>
    </>
  );
  if (isShown) {
    return (
      <a href={`tel:${phone}`} className={classes}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={onShow} className={classes}>
      {content}
    </button>
  );
}

function SellerBox({ car }) {
  return (
    <section className="site-box text-center">
      <h2 className="border-b border-line py-[15px] font-body text-[18px]">Seller Details</h2>
      <div className="px-5 py-6 leading-6">
        <p className="font-heading text-[16px] font-bold">AK Motors, {car.branchName}</p>
        <p>{[car.branchAddress, car.branchCity].filter(Boolean).join(', ')}</p>
        <Link
          to={`/cars?city=${encodeURIComponent(car.branchCity)}`}
          className="site-link mt-2 inline-block"
        >
          View all cars in {car.branchCity}
        </Link>
      </div>
    </section>
  );
}

const SAFETY_TIPS = [
  'See the car at our branch',
  'Read the inspection report before you buy',
  'Pay only at the branch, and take a receipt',
];

function SmallButtons({ car, name, report }) {
  const [isCopied, setIsCopied] = useState(false);
  const classes =
    'site-btn site-btn-outline w-full min-h-8 rounded-[2px] py-1 text-[14px] bg-transparent';

  async function share() {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      // Closing the share window is an error for the browser, but not for the person.
      await navigator.share({ title: name, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  }

  return (
    <div className="space-y-2.5">
      {report && (
        <a href={apiUrl(`/vehicles/${car.id}/inspection-report/pdf`)} download className={classes}>
          <Download aria-hidden="true" className="size-4" />
          Download Inspection Report
        </a>
      )}
      <button type="button" onClick={share} className={classes}>
        <Share2 aria-hidden="true" className="size-4" />
        <span aria-live="polite">{isCopied ? 'Link Copied' : 'Share This Car'}</span>
      </button>
    </div>
  );
}

// The dark bar at the bottom. On a laptop it comes when the buttons on the right are out of sight;
// on a phone it is always there.
function StickyBar({ name, price, rating, car, isRaised, phoneButton, testDriveButton }) {
  return (
    <div
      inert={!isRaised}
      data-buy-bar
      className={`fixed inset-x-0 bottom-0 z-20 bg-petrol text-white transition-transform duration-200 motion-reduce:transition-none print:hidden ${
        isRaised ? '' : 'translate-y-full'
      }`}
    >
      <div className="site-container flex items-center gap-6 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2.5 font-heading text-[16px] font-bold max-sm:justify-between">
            <span className="truncate">{name}</span>
            {rating !== null && (
              <span className="shrink-0 rounded-full bg-plate px-2.5 py-0.5 font-body text-[12px] font-normal max-sm:hidden">
                Inspected {rating}/10
              </span>
            )}
            <span className="shrink-0 sm:hidden">{price}</span>
          </p>
          <div className="mt-2 grid auto-cols-fr grid-flow-col gap-5 max-sm:gap-2">
            {phoneButton}
            {testDriveButton}
          </div>
        </div>
        <p className="w-[230px] border-l border-white/20 py-3 pl-6 text-center max-md:hidden">
          <b className="block font-heading text-[18px]">{price}</b>
          {car.branchName}, {car.branchCity}
        </p>
      </div>
    </div>
  );
}

const SIMILAR_QUERY = { sort: CAR_SORT.NEWEST, page: 1, limit: 24 };

// Cars of the same maker first, then the same body type, then the newest.
function SimilarCars({ car }) {
  const cars = useCars(SIMILAR_QUERY).data?.data ?? [];
  const likeness = (other) =>
    (other.make === car.make ? 2 : 0) + (other.bodyType === car.bodyType ? 1 : 0);
  const similar = cars
    .filter((other) => other.id !== car.id)
    .sort((a, b) => likeness(b) - likeness(a))
    .slice(0, 8);
  if (similar.length === 0) return null;

  return (
    <section id="similar" className="scroll-mt-4 pt-10">
      <h2 className="site-heading mb-5 uppercase">Similar Cars</h2>
      <CarCarousel label="Similar cars" cars={similar} />
    </section>
  );
}

// FR-CU-04: photos, specification, price, description and branch, and the inspection (FR-CU-05).
export default function CarPage() {
  const { carId } = useParams();
  const carQuery = useCar(carId);

  if (carQuery.isPending) return <PageLoading />;
  if (carQuery.isError) {
    return (
      <PageError
        query={carQuery}
        missing="This car is no longer available. It may have been sold."
      />
    );
  }
  // The key gives every car a fresh page: first photo, hidden phone number.
  return <CarView key={carQuery.data.id} car={carQuery.data} />;
}

function CarView({ car }) {
  const report = useCarReport(car.id).data ?? null;
  const rating = report ? getRating(report.results) : null;
  const [isPhoneShown, setIsPhoneShown] = useState(false);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [isBarRaised, setIsBarRaised] = useState(false);
  const contactBox = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      const isPhone = window.innerWidth < 1024;
      setIsBarRaised(isPhone || (!entry.isIntersecting && entry.boundingClientRect.top < 0));
    });
    observer.observe(contactBox.current);
    return () => observer.disconnect();
  }, []);

  const name = `${car.make} ${car.model} ${car.year}`;
  const price = formatPkrShort(car.sellingPrice);
  const makeAddress = `/cars?make=${encodeURIComponent(car.make)}`;
  const sideLinks = [
    ['car-info', 'Car Info'],
    ['car-details', 'Car Details'],
    report && ['inspection', 'Inspection Report'],
    car.description && ['comments', "Seller's Comments"],
    ['similar', 'Similar Cars'],
  ].filter(Boolean);

  return (
    <div className="site-container pt-[52px] pb-32 max-md:pt-6">
      <title>{`${name} for sale | AK Motors`}</title>
      <Breadcrumb
        trail={[
          { label: 'Home', to: '/' },
          { label: 'Used Cars', to: '/used-cars' },
          {
            label: `Cars ${car.branchCity}`,
            to: `/cars?city=${encodeURIComponent(car.branchCity)}`,
          },
          { label: car.make, to: makeAddress },
          {
            label: `${car.make} ${car.model}`,
            to: `${makeAddress}&model=${encodeURIComponent(car.model)}`,
          },
          { label: name },
        ]}
      />

      <div className="relative mt-[22px]">
        <SideLinks links={sideLinks} />
        <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-5 max-lg:grid-cols-1">
          <article className="site-box px-[29px] pt-8 pb-12 max-sm:px-4 max-sm:pt-5">
            <section id="car-info" className="scroll-mt-4">
              <h1 className="site-title">{name}</h1>
              <p className="mt-0.5 mb-4 flex items-center gap-1 text-plate">
                <MapPin
                  aria-hidden="true"
                  className="size-3.5 fill-current [&>circle]:fill-white"
                />
                {car.branchName}, {car.branchCity}
              </p>
              <CarGallery photos={resolveCarGalleryPhotos(car)} carName={name}>
                {rating !== null && <InspectedTag className="top-0 left-0" />}
                <FavouriteButton
                  car={car}
                  className="absolute! top-5 right-5 size-9 rounded-[2px] bg-white max-sm:size-11"
                />
              </CarGallery>
            </section>

            <section id="car-details" className="scroll-mt-4 pt-[30px]">
              <h2 className="sr-only">Car details</h2>
              <MainFacts car={car} />
              <div className="mt-[30px]">
                <FactTable car={car} />
              </div>
            </section>

            <section id="inspection" className="scroll-mt-4 pt-[30px]">
              {report ? (
                <>
                  <InspectionSummary carId={car.id} report={report} />
                  <h2 className="site-heading mt-8 mb-4">What the Inspector Found</h2>
                  <InspectionFindings results={report.results} />
                </>
              ) : (
                <p className="bg-paper p-5">This car has no inspection report yet.</p>
              )}
            </section>

            {car.description && (
              <section id="comments" className="scroll-mt-4 pt-8">
                <h2 className="site-heading">Seller&rsquo;s Comments</h2>
                <p className="mt-3 leading-5 whitespace-pre-line">{car.description}</p>
                <p className="mt-4">Tell the branch the Car Ref # {car.id} when you call.</p>
              </section>
            )}
          </article>

          <aside className="space-y-5 max-lg:order-none">
            <div className="site-box overflow-hidden">
              <div className="px-4 py-[22px] text-center">
                <p className="font-heading text-[24px] leading-7 font-bold text-plate">{price}</p>
                {rating !== null && (
                  <p className="mt-2.5 inline-block rounded-full bg-petrol px-3 py-0.5 text-[13px] text-white">
                    Inspected {rating}/10
                  </p>
                )}
              </div>
              <TrustBlock report={report} />
              <div ref={contactBox} className="space-y-5 px-8 py-5 max-sm:px-4">
                {car.branchPhone && (
                  <LargePhoneButton
                    phone={car.branchPhone}
                    isShown={isPhoneShown}
                    onShow={() => setIsPhoneShown(true)}
                  />
                )}
                <TestDriveButton
                  onOpen={() => setIsTestDriveOpen(true)}
                  className="site-btn-outline min-h-[46px] w-full rounded-[5px] text-[18px]"
                />
              </div>
            </div>

            <SellerBox car={car} />

            <section className="site-box px-5 py-9">
              <h2 className="text-center font-heading text-[16px] font-bold text-petrol">
                Safety tips for transaction
              </h2>
              <ol className="mt-3 ml-9 list-decimal leading-5 max-sm:ml-5">
                {SAFETY_TIPS.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ol>
            </section>

            <SmallButtons car={car} name={name} report={report} />
          </aside>
        </div>
      </div>

      <SimilarCars car={car} />

      <StickyBar
        name={name}
        price={price}
        rating={rating}
        car={car}
        isRaised={isBarRaised}
        phoneButton={
          car.branchPhone && (
            <CallButton
              phone={car.branchPhone}
              isShown={isPhoneShown}
              onShow={() => setIsPhoneShown(true)}
              className="text-[14px] max-sm:px-2"
            />
          )
        }
        testDriveButton={
          <TestDriveButton
            onOpen={() => setIsTestDriveOpen(true)}
            className="bg-white text-[14px] text-petrol hover:bg-plate-tint max-sm:px-2"
          />
        }
      />
      <TestDriveDialog
        car={car}
        isOpen={isTestDriveOpen}
        onClose={() => setIsTestDriveOpen(false)}
      />
    </div>
  );
}
