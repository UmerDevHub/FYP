import { CAR_SORT } from '@v360/shared/constants';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Car,
  CarFront,
  ClipboardList,
  Cog,
  Download,
  FileText,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { apiUrl } from '../../lib/api.js';
import { BODY_FILTER_OPTIONS, carWord } from '../../lib/carOptions.js';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import { formatMileage, formatPrice } from '../../lib/format.js';
import BookTestDrive from '../appointments/BookTestDrive.jsx';
import FavouriteButton from '../favourites/FavouriteButton.jsx';
import CarCard from './CarCard.jsx';
import CarDetailReport, { computeScore, ScoreRing } from './CarDetailReport.jsx';
import CarGallery from './CarGallery.jsx';
import { useCar, useCarReport, useCars } from './publicHooks.js';

const BODY_LABELS = {};
for (const option of BODY_FILTER_OPTIONS) {
  BODY_LABELS[option.value] = option.label;
}

const SIMILAR_CARS_QUERY = { sort: CAR_SORT.NEWEST, page: 1, limit: 5 };

function CarDetailsGrid({ car }) {
  const rows = [
    { Icon: CarFront, label: 'Make', value: car.make },
    { Icon: Tag, label: 'Model', value: car.model },
    car.variant ? { Icon: Sparkles, label: 'Variant', value: car.variant } : null,
    { Icon: Calendar, label: 'Year', value: car.year },
    { Icon: Gauge, label: 'Mileage', value: formatMileage(car.mileageKm) },
    { Icon: Fuel, label: 'Fuel', value: carWord(car.fuelType) },
    { Icon: Cog, label: 'Transmission', value: carWord(car.transmission) },
    car.engineCc ? { Icon: Zap, label: 'Engine capacity', value: `${car.engineCc} cc` } : null,
    car.bodyType ? { Icon: Car, label: 'Body type', value: BODY_LABELS[car.bodyType] } : null,
    car.colour ? { Icon: Palette, label: 'Colour', value: car.colour } : null,
    { Icon: MapPin, label: 'City', value: car.branchCity },
    { Icon: Building2, label: 'Branch', value: car.branchName },
  ].filter(Boolean);

  return (
    <div className="pt-5">
      <h2 className="font-heading text-[18px] font-bold text-petrol">Car details</h2>
      <dl className="mt-3 grid gap-x-10 sm:grid-cols-2">
        {rows.map(({ Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 border-b border-line py-2.5 text-[14px]"
          >
            <dt className="flex items-center gap-2 text-muted">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-petrol/75" />
              <span>{label}</span>
            </dt>
            <dd className="font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {car.description && (
        <div className="mt-5">
          <h2 className="font-heading text-[18px] font-bold text-petrol">Description</h2>
          <p className="mt-2 max-w-prose text-[14px] leading-relaxed text-ink/90">
            {car.description}
          </p>
        </div>
      )}
    </div>
  );
}

function SimilarCars({ currentCarId }) {
  const cars = useCars(SIMILAR_CARS_QUERY);
  if (!cars.isSuccess) return null;

  const similar = cars.data.data.filter((item) => item.id !== currentCarId).slice(0, 4);
  if (similar.length === 0) return null;

  return (
    <section className="mt-8 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-[22px] font-bold tracking-tight text-petrol">More cars</h2>
        <Link
          to="/cars"
          className="inline-flex min-h-target items-center text-[13.5px] font-semibold text-petrol hover:underline"
        >
          See all cars
        </Link>
      </div>
      {/* Full rows only: 2 cars on a phone, 3 on a laptop, 4 elsewhere. */}
      <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-sm:[&>*:nth-child(n+3)]:hidden lg:max-xl:[&>*:nth-child(n+4)]:hidden">
        {similar.map((item) => (
          <CarCard key={item.id} car={item} />
        ))}
      </div>
    </section>
  );
}

function LoadingSkeleton() {
  return (
    <div>
      <LoadingText>Loading the car.</LoadingText>
      <div className="mt-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="aspect-[16/10] animate-pulse rounded-xl bg-[#f1efec] motion-reduce:animate-none" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-petrol-tint motion-reduce:animate-none" />
            <div className="h-10 w-40 animate-pulse rounded-lg bg-plate-tint motion-reduce:animate-none" />
            <div className="h-24 animate-pulse rounded-xl bg-paper motion-reduce:animate-none" />
            <div className="h-11 animate-pulse rounded-xl bg-plate-tint motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}

// FR-CU-04: photos, specification, price, description and branch. Then the report (FR-CU-05).
export default function CarPage() {
  const { carId } = useParams();
  const carQuery = useCar(carId);
  const reportQuery = useCarReport(carQuery.isSuccess ? carQuery.data.id : undefined);

  if (carQuery.isPending) {
    return <LoadingSkeleton />;
  }

  if (carQuery.isError && [400, 404].includes(carQuery.error.status)) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-paper text-muted">
          <AlertTriangle aria-hidden="true" className="size-6" />
        </div>
        <h1 className="mt-3 font-heading text-[22px] font-bold text-petrol">
          This car is no longer available
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          It may have been sold or removed from the showroom list.
        </p>
        <Link
          to="/cars"
          className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95"
        >
          Browse other cars
        </Link>
      </div>
    );
  }

  if (carQuery.isError) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-10 text-center shadow-2xs"
      >
        <p className="font-semibold text-fail">{carQuery.error.message}</p>
        <button
          type="button"
          onClick={() => carQuery.refetch()}
          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-ink"
        >
          Try again
        </button>
      </div>
    );
  }

  const car = carQuery.data;
  const name = `${car.year} ${car.make} ${car.model}`;
  const reportResults = reportQuery.isSuccess ? reportQuery.data.results : null;
  const scoreSummary = reportResults ? computeScore(reportResults) : null;

  function scrollToReport() {
    const target = document.getElementById('inspection-report');
    if (!target) return;
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <div>
      <title>{`${name} | AK Motors`}</title>

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 text-[13px] print:hidden"
      >
        <Link
          to="/cars"
          className="inline-flex min-h-[32px] items-center gap-1.5 font-semibold text-petrol hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to cars
        </Link>
        <span aria-hidden="true" className="text-muted">
          ›
        </span>
        <Link
          to={`/cars?make=${encodeURIComponent(car.make)}`}
          className="inline-flex min-h-6 items-center text-muted hover:text-petrol hover:underline"
        >
          {car.make}
        </Link>
        <span aria-hidden="true" className="text-muted">
          ›
        </span>
        <span className="font-semibold text-ink">{car.model}</span>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-8">
        <div className="min-w-0 rounded-xl border border-line bg-white p-3 sm:p-4">
          <CarGallery key={car.id} photos={resolveCarGalleryPhotos(car)} carName={name} />
        </div>

        {/* The price and the buttons stay in view while the page scrolls. */}
        <aside className="rounded-xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24 lg:row-span-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-balance text-petrol sm:text-[28px]">
              {name}
            </h1>
            <div className="shrink-0 print:hidden">
              <FavouriteButton car={car} />
            </div>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[14px] text-muted">
            <MapPin aria-hidden="true" className="size-4 text-plate" />
            {car.branchName}, {car.branchCity}
          </p>
          <p className="mt-4 font-heading text-[32px] leading-none font-extrabold text-petrol tabular-nums">
            {formatPrice(car.sellingPrice)}
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {[
              { Icon: Gauge, label: 'Mileage', value: formatMileage(car.mileageKm) },
              { Icon: Calendar, label: 'Year', value: car.year },
              { Icon: Fuel, label: 'Fuel', value: carWord(car.fuelType) },
              { Icon: Cog, label: 'Transmission', value: carWord(car.transmission) },
            ].map(({ Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 bg-white p-3">
                <Icon aria-hidden="true" className="size-5 shrink-0 text-muted" />
                <div className="min-w-0">
                  <dt className="text-[12px] text-muted">{label}</dt>
                  <dd className="truncate text-[14px] font-semibold text-petrol">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex items-center gap-3 rounded-lg bg-paper p-3">
            {reportResults ? (
              <>
                <ScoreRing results={reportResults} size="sm" />
                <div>
                  <p className="text-[14px] font-bold text-petrol">
                    {scoreSummary.goodCount} of {scoreSummary.applicableCount} checks good
                  </p>
                  <p className="text-[13px] text-muted">24-point inspection</p>
                </div>
              </>
            ) : (
              <p className="text-[13px] text-muted">
                {reportQuery.isPending ? 'Loading inspection score…' : 'No inspection report yet'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={scrollToReport}
            className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-plate px-5 text-[15px] font-semibold text-white hover:brightness-95 print:hidden"
          >
            <FileText aria-hidden="true" className="size-4" />
            View inspection report
          </button>
          <BookTestDrive car={car} />
          {reportQuery.isSuccess && (
            <a
              href={apiUrl(`/vehicles/${car.id}/inspection-report/pdf`)}
              download
              className="mt-3 inline-flex min-h-target w-full items-center justify-center gap-2 text-[14px] font-semibold text-muted hover:text-plate print:hidden"
            >
              <Download aria-hidden="true" className="size-4" />
              Download report (PDF)
            </a>
          )}
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <div className="rounded-xl border border-line bg-white px-5 pb-5 sm:px-6 sm:pb-6">
            <CarDetailsGrid car={car} />
          </div>
          <section id="inspection-report" className="scroll-mt-24">
            {reportQuery.isPending && (
              <div className="rounded-2xl border border-line bg-white p-6">
                <LoadingText>Loading the report.</LoadingText>
              </div>
            )}
            {reportQuery.isError && reportQuery.error.status === 404 && (
              <div className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-10 text-center">
                <ClipboardList aria-hidden="true" className="size-8 text-petrol/40" />
                <p className="mt-2 font-heading text-[16px] font-bold text-petrol">
                  Inspection report not available yet
                </p>
                <p className="mt-1 text-[13.5px] text-muted">
                  This car has no inspection report yet.
                </p>
              </div>
            )}
            {reportQuery.isError && reportQuery.error.status !== 404 && (
              <div
                role="alert"
                className="rounded-2xl border border-line bg-white p-6 font-semibold text-fail"
              >
                {reportQuery.error.message}
              </div>
            )}
            {reportQuery.isSuccess && (
              <>
                <CarDetailReport car={car} report={reportQuery.data} />
              </>
            )}
          </section>
        </div>
      </div>

      <SimilarCars currentCarId={car.id} />

      <div
        data-buy-bar
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-line bg-white px-4 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden print:hidden"
      >
        <p className="min-w-0 truncate font-heading text-[18px] font-extrabold text-petrol tabular-nums">
          {formatPrice(car.sellingPrice)}
        </p>
        <div className="flex items-center gap-2">
          <FavouriteButton car={car} />
          <button
            type="button"
            onClick={scrollToReport}
            className="inline-flex min-h-target cursor-pointer items-center justify-center rounded-lg bg-plate px-4 font-heading text-[14px] font-bold text-ink shadow-2xs"
          >
            See report
          </button>
        </div>
      </div>
    </div>
  );
}
