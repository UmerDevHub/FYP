import { Camera, CheckCircle2, Printer, TriangleAlert } from 'lucide-react';
import ResultMark from '../../components/ResultMark.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDate, formatMileage } from '../../lib/format.js';
import { groupByCategory } from '../../lib/groupByCategory.js';
import ReportSummary from './ReportSummary.jsx';

// break-inside-avoid: the printed page breaks between categories, never inside one.
function ReportCategory({ group }) {
  return (
    <section className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-white shadow-2xs print:mb-4 print:rounded-none print:border-line print:shadow-none">
      <div className="border-b border-line bg-paper/45 px-4 py-3 print:bg-transparent print:px-3 print:py-2">
        <h3 className="font-heading text-[16px] font-bold text-petrol">{group.category}</h3>
      </div>
      <ul className="divide-y divide-line">
        {group.items.map((item) => (
          <li key={item.id} className="px-4 py-2.5 print:px-3 print:py-2">
            <div className="flex items-center justify-between gap-4 text-[14px]">
              <span className="font-medium text-ink">{item.name}</span>
              <ResultMark result={item.result} />
            </div>
            {item.remarks && <p className="mt-1 text-[12.5px] text-muted">{item.remarks}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReportPhotos({ photos }) {
  return (
    <section className="mt-6 break-inside-avoid rounded-2xl border border-line bg-white p-5 shadow-2xs print:rounded-none print:border-line print:p-3 print:shadow-none">
      <h3 className="flex items-center gap-2 font-heading text-[16px] font-bold text-petrol">
        <Camera aria-hidden="true" className="size-4 shrink-0 text-petrol print:hidden" />
        <span>Photos from the inspection</span>
      </h3>
      {photos.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-line bg-paper/45 px-4 py-8 text-center text-[14px] font-medium text-muted">
          No photos available
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="overflow-hidden rounded-xl border border-line bg-paper/45 print:rounded-none"
            >
              <img
                src={`/api/uploads/${photo.filePath}`}
                alt={photo.caption ?? 'Inspection photo'}
                className="aspect-[4/3] w-full object-cover"
              />
              {photo.caption && (
                <p className="px-2.5 py-1.5 text-[12.5px] text-muted">{photo.caption}</p>
              )}
            </li>
          ))}
        </ul>
      )}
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
      <div className="rounded-2xl border border-line bg-white p-5 shadow-2xs print:rounded-none print:border-line print:p-3 print:shadow-none">
        <ReportSummary results={report.results} />
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted">
          {report.documentsVerified && (
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-pass print:hidden" />
          )}
          <span>
            Inspected on {formatDate(report.inspectedAt)} at {formatMileage(report.mileageKm)}.{' '}
            {documentsText}
            {report.inspectorName && ` Inspector: ${report.inspectorName}.`}
          </span>
        </p>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber/60 bg-amber-tint/70 p-4 print:rounded-none print:border-line print:bg-transparent">
        <TriangleAlert
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-warn print:hidden"
        />
        <div>
          <h3 className="font-heading text-[15px] font-bold text-petrol">Damage and repaint</h3>
          <p className="mt-0.5 text-[14px] text-ink">
            {report.damageNotes || 'The inspector wrote no damage notes.'}
          </p>
        </div>
      </div>

      <div className="mt-6 gap-5 md:columns-2 print:columns-2 print:gap-4">
        {groupByCategory(report.results).map((group) => (
          <ReportCategory key={group.category} group={group} />
        ))}
      </div>

      <ReportPhotos photos={report.photos} />

      <div className="mt-6 print:hidden">
        <Button variant="accent" onClick={() => window.print()} className="w-full sm:w-auto">
          <Printer aria-hidden="true" className="size-4 shrink-0" />
          <span>Print the report</span>
        </Button>
      </div>
    </div>
  );
}
