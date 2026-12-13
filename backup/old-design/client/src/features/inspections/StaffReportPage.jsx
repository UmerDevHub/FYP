import { ArrowLeft, ClipboardList, Download, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import LoadError from '../../components/LoadError.jsx';
import { Button } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useDownloadReport, useInspection } from './inspectionHooks.js';
import InspectionReport from './InspectionReport.jsx';

// Turns an inspection into the shape of the report: each result gets the words of its check.
function makeReport(inspection) {
  const results = [];
  for (const item of inspection.checklist) {
    const answer = inspection.results.find((result) => result.checklistItemId === item.id);
    if (answer) {
      results.push({ ...item, result: answer.result, remarks: answer.remarks });
    }
  }
  return {
    results,
    inspectedAt: inspection.submittedAt,
    inspectorName: inspection.inspectorName,
    mileageKm: inspection.mileageKm,
    documentsVerified: inspection.documentsVerified,
    damageNotes: inspection.damageNotes,
    photos: inspection.photos,
  };
}

function ReportSkeleton() {
  return (
    <div role="status" aria-label="Loading the report" className="flex flex-col gap-5">
      <span className="sr-only">Loading the report.</span>
      <div className="space-y-2">
        <div className="h-8 w-80 animate-pulse rounded-lg bg-line/60" />
        <div className="h-7 w-32 animate-pulse rounded-lg bg-line/40" />
      </div>
      <div className="h-28 animate-pulse rounded-2xl border border-line bg-white p-5" />
      <div className="h-64 animate-pulse rounded-2xl border border-line bg-white p-5" />
    </div>
  );
}

// UC-16 and FR-IN-07: the printable report for staff, with the plate and the inspector.
export default function StaffReportPage() {
  const { inspectionId } = useParams();
  const query = useInspection(inspectionId);
  const downloadReport = useDownloadReport(inspectionId);

  if (query.isPending) return <ReportSkeleton />;
  if (query.isError) return <LoadError message={query.error.message} onRetry={query.refetch} />;

  const inspection = query.data;
  return (
    <div>
      <title>{`Inspection report: ${inspection.year} ${inspection.make} ${inspection.model} | AK Motors`}</title>
      <div className="mb-4 hidden items-center justify-between border-b border-black pb-3 print:flex">
        <BrandLogo tone="dark" className="h-10 w-auto" />
        <span className="font-heading text-[18px] font-bold text-black">Inspection report</span>
      </div>

      <div className="print:hidden">
        <Link
          to={`/staff/inspections/${inspection.id}`}
          className="inline-flex min-h-target items-center gap-1.5 text-[13.5px] font-semibold text-petrol hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Back to the inspection</span>
        </Link>
      </div>

      <div className="mt-1 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
            Inspection report: {inspection.year} {inspection.make} {inspection.model}
          </h1>
          <div className="mt-2.5">
            <PlateBadge registrationNumber={inspection.registrationNo} />
          </div>
        </div>
        {inspection.submittedAt !== null && (
          <div className="flex w-full flex-col gap-2 print:hidden sm:w-auto sm:flex-row">
            <Button
              variant="accent"
              isBusy={downloadReport.isPending}
              onClick={() => downloadReport.mutate()}
            >
              <Download aria-hidden="true" className="size-4 shrink-0" />
              <span>{downloadReport.isPending ? 'Preparing…' : 'Download PDF'}</span>
            </Button>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer aria-hidden="true" className="size-4 shrink-0" />
              <span>Print the report</span>
            </Button>
          </div>
        )}
      </div>

      {downloadReport.isError && (
        <p role="alert" className="mb-4 text-[13px] font-semibold text-fail print:hidden">
          {downloadReport.error.message}
        </p>
      )}

      {inspection.submittedAt === null && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
          <span
            aria-hidden="true"
            className="inline-flex size-12 items-center justify-center rounded-full bg-petrol-tint text-petrol"
          >
            <ClipboardList className="size-6" />
          </span>
          <p className="text-[15px] font-semibold text-muted">
            This inspection is not submitted yet.
          </p>
        </div>
      )}
      {inspection.submittedAt !== null && <InspectionReport report={makeReport(inspection)} />}

      <p className="mt-8 hidden border-t border-black pt-3 text-[12px] text-black print:block">
        AK Motors — Used cars with an inspection report.
      </p>
    </div>
  );
}
