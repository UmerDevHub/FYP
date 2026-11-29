import { Link, useParams } from 'react-router';
import { NotFoundPage } from '../../app/pages.jsx';
import { Spinner } from '../../components/ui.jsx';
import { PriceTag } from '../../components/vehicle.jsx';
import { formatMileage } from '../../lib/format.js';
import InspectionReport from '../inspections/InspectionReport.jsx';
import CarGallery from './CarGallery.jsx';
import { useCar, useCarReport } from './publicHooks.js';

function Specification({ car }) {
  const rows = [
    ['Year', car.year],
    ['Mileage', formatMileage(car.mileageKm)],
    ['Fuel', car.fuelType],
    ['Transmission', car.transmission],
    ['Colour', car.colour],
  ];
  return (
    <dl className="mt-6 divide-y divide-line border-y border-line">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 py-2">
          <dt className="text-muted">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReportSection({ carId }) {
  const report = useCarReport(carId);

  return (
    <section className="mt-12 border-t-4 border-petrol pt-6">
      <h2 className="text-title font-bold">Inspection report</h2>
      <div className="mt-4">
        {report.isPending && (
          <p className="flex items-center gap-2 text-muted" role="status">
            <Spinner /> Loading the report.
          </p>
        )}
        {report.isError && report.error.status === 404 && (
          <p>This car has no inspection report yet.</p>
        )}
        {report.isError && report.error.status !== 404 && (
          <p role="alert" className="font-semibold text-fail">
            {report.error.message}
          </p>
        )}
        {report.isSuccess && <InspectionReport report={report.data} />}
      </div>
    </section>
  );
}

// FR-CU-04: photos, specification, price, description and branch. Then the report (FR-CU-05).
export default function CarPage() {
  const { carId } = useParams();
  const carQuery = useCar(carId);

  if (carQuery.isPending) {
    return (
      <p className="flex items-center gap-2 text-muted" role="status">
        <Spinner /> Loading the car.
      </p>
    );
  }
  // 404: not for sale. 400: the address holds no car number.
  if (carQuery.isError && [400, 404].includes(carQuery.error.status)) {
    return <NotFoundPage />;
  }
  if (carQuery.isError) {
    return (
      <p role="alert" className="font-semibold text-fail">
        {carQuery.error.message}
      </p>
    );
  }

  const car = carQuery.data;
  const name = `${car.year} ${car.make} ${car.model}`;

  return (
    <div>
      <title>{`${name} | AK Motors`}</title>
      <Link
        to="/cars"
        className="inline-flex min-h-target items-center font-semibold text-petrol underline print:hidden"
      >
        Back to all cars
      </Link>
      <div className="mt-2 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <CarGallery key={car.id} photos={car.photos} carName={name} />
        <div>
          <h1 className="text-title leading-none font-bold">{name}</h1>
          <div className="mt-4">
            <PriceTag price={car.sellingPrice} size="detail" />
          </div>
          <Specification car={car} />
          <p className="mt-6">
            See this car at <span className="font-semibold">{car.branchName}</span>,{' '}
            {car.branchCity}.
          </p>
          {car.description && <p className="mt-4 max-w-prose">{car.description}</p>}
        </div>
      </div>
      <ReportSection carId={car.id} />
    </div>
  );
}
