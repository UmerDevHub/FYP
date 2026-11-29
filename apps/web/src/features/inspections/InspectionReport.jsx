import ResultMark from '../../components/ResultMark.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDate, formatMileage } from '../../lib/format.js';
import { groupByCategory } from '../../lib/groupByCategory.js';
import ReportSummary from './ReportSummary.jsx';

// break-inside-avoid: the printed page breaks between categories, never inside one.
function ReportCategory({ group }) {
  return (
    <section className="break-inside-avoid pb-8">
      <h3 className="text-card font-bold">{group.category}</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {group.items.map((item) => (
          <li key={item.id} className="py-2">
            <div className="flex justify-between gap-4">
              <span>{item.name}</span>
              <ResultMark result={item.result} />
            </div>
            {item.remarks && <p className="text-small text-muted">{item.remarks}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReportPhotos({ photos }) {
  return (
    <section className="break-inside-avoid">
      <h3 className="text-card font-bold">Photos from the inspection</h3>
      <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo.id}>
            <img
              src={`/api/uploads/${photo.filePath}`}
              alt={photo.caption ?? 'Inspection photo'}
              className="aspect-[4/3] w-full object-cover"
            />
            {photo.caption && <p className="mt-1 text-small text-muted">{photo.caption}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// FR-IN-07 and FR-CU-05: summary first, then the damage notes, then the checks by category.
export default function InspectionReport({ report }) {
  let documentsText = 'Documents were not checked.';
  if (report.documentsVerified) {
    documentsText = 'Documents were checked.';
  }

  return (
    <div>
      <ReportSummary results={report.results} />
      <p className="mt-3 text-muted">
        Inspected on {formatDate(report.inspectedAt)} at {formatMileage(report.mileageKm)}.{' '}
        {documentsText}
        {report.inspectorName && ` Inspector: ${report.inspectorName}.`}
      </p>
      <div className="mt-6 border-l-4 border-plate bg-plate-tint p-4">
        <h3 className="text-card font-bold">Damage and repaint</h3>
        <p className="mt-1">{report.damageNotes || 'The inspector wrote no damage notes.'}</p>
      </div>
      <div className="mt-8 gap-12 md:columns-2">
        {groupByCategory(report.results).map((group) => (
          <ReportCategory key={group.category} group={group} />
        ))}
      </div>
      <ReportPhotos photos={report.photos} />
      <div className="mt-8 print:hidden">
        <Button variant="secondary" onClick={() => window.print()}>
          Print the report
        </Button>
      </div>
    </div>
  );
}
