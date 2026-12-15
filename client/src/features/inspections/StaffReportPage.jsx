import { useParams } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { FormError } from '../../components/staff/FormParts.jsx';
import PageHeader, { Facts } from '../../components/staff/PageHeader.jsx';
import { Button } from '../../components/ui.jsx';
import { vehicleName } from '../vehicles/stock.js';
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

export default function StaffReportPage() {
  const { inspectionId } = useParams();
  const query = useInspection(inspectionId);
  const downloadReport = useDownloadReport(inspectionId);
  const inspection = query.data;
  const back = { to: `/staff/inspections/${inspectionId}`, label: 'Inspection' };

  if (!inspection) {
    return (
      <div>
        <title>Inspection report | AK Motors</title>
        <PageHeader title="Inspection report" back={back} />
        <div className="ws-card">
          {query.isError ? (
            <TableError message={query.error.message} onRetry={query.refetch} />
          ) : (
            <TableSkeleton label="Loading the report." />
          )}
        </div>
      </div>
    );
  }

  const isSubmitted = inspection.submittedAt !== null;
  return (
    <div>
      <title>{`Inspection report: ${vehicleName(inspection)} | AK Motors`}</title>
      <div className="mb-4 hidden items-center justify-between border-b border-black pb-3 print:flex">
        <BrandLogo tone="dark" className="h-10 w-auto" />
        <span className="text-[18px] font-semibold text-black">Inspection report</span>
      </div>

      <PageHeader
        title={`Inspection report: ${vehicleName(inspection)}`}
        back={back}
        actions={
          isSubmitted && (
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button variant="secondary" onClick={() => window.print()}>
                Print
              </Button>
              <Button
                variant="accent"
                isBusy={downloadReport.isPending}
                onClick={() => downloadReport.mutate()}
              >
                {downloadReport.isPending ? 'Preparing…' : 'Download PDF'}
              </Button>
            </div>
          )
        }
      >
        <Facts>
          <span>{inspection.registrationNo}</span>
        </Facts>
      </PageHeader>

      {downloadReport.isError && (
        <div className="mb-5 print:hidden">
          <FormError error={downloadReport.error} />
        </div>
      )}

      {isSubmitted ? (
        <InspectionReport report={makeReport(inspection)} />
      ) : (
        <div className="ws-card">
          <TableEmpty message="There is no report yet. It appears when the inspection is submitted." />
        </div>
      )}

      <p className="mt-8 hidden border-t border-black pt-3 text-[12px] text-black print:block">
        AK Motors — Used cars with an inspection report.
      </p>
    </div>
  );
}
