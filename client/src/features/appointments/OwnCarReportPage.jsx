import {
  CalendarDays,
  ClipboardList,
  Download,
  Eye,
  FileCheck2,
  Gauge,
  MapPin,
  Tags,
  UserRound,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Notice, PageError, PageLoading } from '../../components/site/parts.jsx';
import { formatDate, formatMileage } from '../../lib/format.js';
import { useBranchPhone } from '../public/PhoneButton.jsx';
import ReportView from '../report/ReportView.jsx';
import { useDownloadOwnCarReport, useOwnCarReport } from './appointmentHooks.js';

const NEXT_STEPS = {
  title: "Thinking about selling this car? Here's what's next.",
  cards: [
    {
      Icon: Tags,
      name: 'Sell Your Car',
      text: 'Tell us the price you expect',
      to: '/sell',
    },
    {
      Icon: ClipboardList,
      name: 'Inspect It Again',
      text: 'Book a new inspection after a repair',
      to: '/book-inspection',
    },
    {
      Icon: MapPin,
      name: 'Visit the Branch',
      text: 'See where our branches are',
      to: '/#branches',
    },
  ],
};

// FR-CUS-10: the approved report of the own car. Only this customer and the staff of the branch.
export default function OwnCarReportPage() {
  const { appointmentId } = useParams();
  const query = useOwnCarReport(appointmentId);
  const download = useDownloadOwnCarReport(appointmentId);
  const phone = useBranchPhone(query.data?.branchName);

  if (query.isPending) return <PageLoading />;
  if (query.isError) {
    return (
      <PageError
        query={query}
        missing={query.error.message}
        to="/my-bookings"
        linkLabel="My Bookings"
      />
    );
  }

  const report = query.data;
  const facts = [
    { Icon: ClipboardList, label: 'Registration No', value: report.registrationNo },
    { Icon: Gauge, label: 'Mileage', value: formatMileage(report.mileageKm) },
    { Icon: CalendarDays, label: 'Inspection Date', value: formatDate(report.inspectedAt) },
    { Icon: UserRound, label: 'Inspector', value: report.inspectorName },
    { Icon: MapPin, label: 'Branch', value: report.branchName },
    {
      Icon: FileCheck2,
      label: 'Documents',
      value: report.documentsVerified ? 'Checked' : 'Not checked',
    },
  ];

  return (
    <>
      <title>{`Inspection report: ${report.car} | AK Motors`}</title>
      {download.isError && (
        <div className="site-container pt-6 print:hidden">
          <Notice>{download.error.message}</Notice>
        </div>
      )}
      <ReportView
        title={report.car}
        report={report}
        facts={facts}
        phone={phone}
        nextSteps={NEXT_STEPS}
        renderButtons={(className) => (
          <>
            <button
              type="button"
              disabled={download.isPending}
              onClick={() => download.mutate()}
              className={`${className} site-btn-dark`}
            >
              <Download aria-hidden="true" className="size-4" />
              {download.isPending ? 'Preparing…' : 'Download PDF'}
            </button>
            <Link to="/my-bookings" className={`${className} site-btn-accent`}>
              <Eye aria-hidden="true" className="size-4" />
              My Bookings
            </Link>
          </>
        )}
      />
    </>
  );
}
