import { useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import TextLink from '../../components/TextLink.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { useInspection } from './inspectionHooks.js';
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

// UC-16 and FR-IN-07: the printable report for staff, with the plate and the inspector.
export default function StaffReportPage() {
  const { inspectionId } = useParams();
  const query = useInspection(inspectionId);

  if (query.isPending) return <LoadingText>Loading the report.</LoadingText>;
  if (query.isError) return <LoadError message={query.error.message} onRetry={query.refetch} />;

  const inspection = query.data;
  return (
    <div>
      <div className="print:hidden">
        <TextLink to={`/staff/inspections/${inspection.id}`}>Back to the inspection</TextLink>
      </div>
      <h1 className="text-title">
        Inspection report: {inspection.year} {inspection.make} {inspection.model}
      </h1>
      <div className="mt-2 mb-6">
        <PlateBadge registrationNumber={inspection.registrationNo} />
      </div>
      {inspection.submittedAt === null && <p>This inspection is not submitted yet.</p>}
      {inspection.submittedAt !== null && <InspectionReport report={makeReport(inspection)} />}
    </div>
  );
}
