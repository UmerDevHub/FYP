import { ArrowLeft, Download } from 'lucide-react';
import { Link, useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Button } from '../../components/ui.jsx';
import InspectionReport from '../inspections/InspectionReport.jsx';
import { useDownloadOwnCarReport, useOwnCarReport } from './appointmentHooks.js';

// FR-CUS-10: the approved report of the own car. Only this customer and the staff of the branch.
export default function OwnCarReportPage() {
  const { appointmentId } = useParams();
  const report = useOwnCarReport(appointmentId);
  const download = useDownloadOwnCarReport(appointmentId);

  if (report.isPending) return <LoadingText>Loading the report.</LoadingText>;
  if (report.isError) {
    return <LoadError message={report.error.message} onRetry={report.refetch} />;
  }

  const data = report.data;
  return (
    <div>
      <title>{`Inspection report: ${data.car} | AK Motors`}</title>
      <Link
        to="/my-bookings"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-semibold text-petrol hover:underline print:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my bookings
      </Link>
      <div className="mt-1 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
            Inspection report: {data.car}
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            {data.registrationNo} at {data.branchName}
          </p>
        </div>
        <Button
          variant="accent"
          isBusy={download.isPending}
          onClick={() => download.mutate()}
          className="print:hidden"
        >
          <Download aria-hidden="true" className="size-4 shrink-0" />
          <span>{download.isPending ? 'Preparing…' : 'Download PDF'}</span>
        </Button>
      </div>
      {download.isError && (
        <p role="alert" className="mb-4 text-[13px] font-semibold text-fail">
          {download.error.message}
        </p>
      )}
      <InspectionReport report={data} />
    </div>
  );
}
