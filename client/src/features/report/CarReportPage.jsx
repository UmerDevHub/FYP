import {
  CalendarDays,
  CarFront,
  ClipboardList,
  Cog,
  Download,
  Eye,
  FileCheck2,
  Fuel,
  Gauge,
  Hash,
  KeyRound,
  MapPin,
  Palette,
  UserRound,
  Zap,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { PageError, PageLoading } from '../../components/site/parts.jsx';
import { apiUrl } from '../../lib/api.js';
import { carWord } from '../../lib/carOptions.js';
import { formatDate, formatMileage } from '../../lib/format.js';
import { useCar, useCarReport } from '../public/publicHooks.js';
import ReportView from './ReportView.jsx';

// FR-CU-05: the full inspection report of a car that is for sale. Everyone may read it.
export default function CarReportPage() {
  const { carId } = useParams();
  const carQuery = useCar(carId);
  const reportQuery = useCarReport(carId);
  const failed = [carQuery, reportQuery].find((query) => query.isError);

  if (failed) {
    return <PageError query={failed} missing="There is no inspection report for this car." />;
  }
  if (carQuery.isPending || reportQuery.isPending) return <PageLoading />;

  const car = carQuery.data;
  const report = reportQuery.data;
  const name = `${car.make} ${car.model} ${car.year}`;
  const facts = [
    { Icon: UserRound, label: 'Dealer Name', value: `AK Motors ${car.branchName}` },
    { Icon: Zap, label: 'Engine Capacity', value: car.engineCc && `${car.engineCc} cc` },
    { Icon: Gauge, label: 'Mileage', value: formatMileage(report.mileageKm) },
    { Icon: Cog, label: 'Transmission Type', value: carWord(car.transmission) },
    { Icon: CalendarDays, label: 'Inspection Date', value: formatDate(report.inspectedAt) },
    { Icon: Hash, label: 'Chassis No', value: report.chassisNo },
    { Icon: ClipboardList, label: 'Registration No', value: report.registrationNo },
    { Icon: Fuel, label: 'Fuel Type', value: carWord(car.fuelType) },
    { Icon: Palette, label: 'Color', value: car.colour },
    { Icon: MapPin, label: 'Location', value: car.branchCity },
    {
      Icon: FileCheck2,
      label: 'Documents',
      value: report.documentsVerified ? 'Checked' : 'Not checked',
    },
  ];
  const nextSteps = {
    title: "Buying this car? Here's what's next.",
    cards: [
      {
        Icon: KeyRound,
        name: 'Book a Test Drive',
        text: 'Choose a day and a time that suits you',
        to: `/cars/${car.id}`,
      },
      {
        Icon: MapPin,
        name: 'Visit the Branch',
        text: `${car.branchName}, ${car.branchCity}`,
        to: '/#branches',
      },
      {
        Icon: CarFront,
        name: `More ${car.make} Cars`,
        text: 'See the other cars we have for sale',
        to: `/cars?make=${encodeURIComponent(car.make)}`,
      },
    ],
  };

  return (
    <>
      <title>{`Inspection report: ${name} | AK Motors`}</title>
      <ReportView
        title={name}
        report={report}
        facts={facts}
        phone={car.branchPhone}
        nextSteps={nextSteps}
        renderButtons={(className) => (
          <>
            <a
              href={apiUrl(`/vehicles/${car.id}/inspection-report/pdf`)}
              download
              className={`${className} site-btn-dark`}
            >
              <Download aria-hidden="true" className="size-4" />
              Download PDF
            </a>
            <Link to={`/cars/${car.id}`} className={`${className} site-btn-accent`}>
              <Eye aria-hidden="true" className="size-4" />
              View Car
            </Link>
          </>
        )}
      />
    </>
  );
}
