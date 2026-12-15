import { CAR_SORT } from '@v360/shared/constants';
import { getRating } from '@v360/shared/inspectionScore';
import { MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { CarCarousel } from './browse.jsx';
import { Breadcrumb, PageError, PageLoading } from '../../components/site/parts.jsx';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import { formatPkrShort } from '../../lib/format.js';
import { TestDriveButton, TestDriveDialog } from '../appointments/BookTestDrive.jsx';
import FavouriteButton from '../favourites/FavouriteButton.jsx';
import { PriceBox, SafetyTips, SellerBox, ShareButtons, StickyBar } from './CarBuyBox.jsx';
import { InspectedTag } from './CarCard.jsx';
import CarDetailReport from './CarDetailReport.jsx';
import { FactTable, MainFacts } from './CarFacts.jsx';
import CarGallery from './CarGallery.jsx';
import { useCar, useCarReport, useCars } from './publicHooks.js';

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
  const reportQuery = useCarReport(car.id);
  const [isTestDriveOpen, setIsTestDriveOpen] = useState(false);
  const [isBarRaised, setIsBarRaised] = useState(false);
  const contactBox = useRef(null);

  let report = null;
  if (reportQuery.data) {
    report = reportQuery.data;
  }
  let rating = null;
  if (report) {
    rating = getRating(report.results);
  }

  // The sticky bar comes up when the contact box has scrolled out of sight.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      const isPhone = window.innerWidth < 1024;
      const hasScrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      setIsBarRaised(isPhone || hasScrolledPast);
    });
    observer.observe(contactBox.current);
    return () => observer.disconnect();
  }, []);

  const name = `${car.make} ${car.model} ${car.year}`;
  const price = formatPkrShort(car.sellingPrice);
  const cityAddress = `/cars?city=${encodeURIComponent(car.branchCity)}`;
  const makeAddress = `/cars?make=${encodeURIComponent(car.make)}`;

  const sideLinks = [
    { id: 'car-info', label: 'Car Info' },
    { id: 'car-details', label: 'Car Details' },
  ];
  if (report) {
    sideLinks.push({ id: 'inspection', label: 'Inspection Report' });
  }
  if (car.description) {
    sideLinks.push({ id: 'comments', label: "Seller's Comments" });
  }
  sideLinks.push({ id: 'similar', label: 'Similar Cars' });

  let inspectionSection = <ReportMissing query={reportQuery} />;
  if (report) {
    inspectionSection = <CarDetailReport car={car} report={report} />;
  }

  return (
    <div className="site-container pt-[52px] pb-32 max-md:pt-6">
      <title>{`${name} for sale | AK Motors`}</title>
      <Breadcrumb
        trail={[
          { label: 'Home', to: '/' },
          { label: 'Used Cars', to: '/used-cars' },
          { label: `Cars ${car.branchCity}`, to: cityAddress },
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
              {inspectionSection}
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
            <PriceBox
              car={car}
              price={price}
              rating={rating}
              report={report}
              contactRef={contactBox}
              onOpenTestDrive={() => setIsTestDriveOpen(true)}
            />
            <SellerBox car={car} />
            <SafetyTips />
            <ShareButtons car={car} name={name} report={report} />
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

// The links on the left of the page. They only show on a wide screen.
function SideLinks({ links }) {
  return (
    <nav
      aria-label="On this page"
      className="absolute top-0 right-full h-full w-[180px] min-[1400px]:block hidden"
    >
      <ul className="sticky top-6 pt-2 text-muted">
        {links.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} className="flex items-center gap-2.5 py-[7px] hover:text-plate">
              <span
                aria-hidden="true"
                className="border-y-4 border-l-4 border-y-transparent border-l-current"
              />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const SIMILAR_QUERY = { sort: CAR_SORT.NEWEST, page: 1, limit: 24 };

// Cars of the same maker first, then the same body type, then the newest.
function SimilarCars({ car }) {
  const carsQuery = useCars(SIMILAR_QUERY);
  let cars = [];
  if (carsQuery.data) {
    cars = carsQuery.data.data;
  }

  function getLikeness(other) {
    let points = 0;
    if (other.make === car.make) {
      points += 2;
    }
    if (other.bodyType === car.bodyType) {
      points += 1;
    }
    return points;
  }

  const otherCars = [];
  for (const other of cars) {
    if (other.id !== car.id) {
      otherCars.push(other);
    }
  }
  otherCars.sort((first, second) => getLikeness(second) - getLikeness(first));
  const similar = otherCars.slice(0, 8);

  if (similar.length === 0) return null;

  return (
    <section id="similar" className="scroll-mt-4 pt-10">
      <h2 className="site-heading mb-5 uppercase">Similar Cars</h2>
      <CarCarousel label="Similar cars" cars={similar} />
    </section>
  );
}

// A report that did not load is not the same as a car without a report.
function ReportMissing({ query }) {
  if (query.isPending) {
    return (
      <p role="status" className="bg-paper p-5">
        Loading the inspection report…
      </p>
    );
  }
  if (query.isError && query.error.status !== 404) {
    return (
      <div role="alert" className="bg-paper p-5">
        <p>The inspection report could not be loaded.</p>
        <button type="button" className="site-btn mt-3" onClick={() => query.refetch()}>
          Try again
        </button>
      </div>
    );
  }
  return <p className="bg-paper p-5">This car has no inspection report yet.</p>;
}
