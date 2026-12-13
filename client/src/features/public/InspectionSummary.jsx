import { INSPECTION_RESULT } from '@v360/shared/constants';
import { describeResult, getRating, makeSections } from '@v360/shared/inspectionScore';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router';
import PercentBar from '../../components/site/PercentBar.jsx';
import { formatDate } from '../../lib/format.js';

// The inspection on the page of a car: the rating, one bar per section, and the way to the report.
export default function InspectionSummary({ carId, report }) {
  const sections = makeSections(report.results).filter((section) => section.percent !== null);

  return (
    <div className="bg-plate-tint/60 p-[25px] max-sm:p-4">
      <h2 className="site-heading">AK Motors Inspection Report</h2>
      <p className="mt-1.5 text-muted">
        <b className="font-heading">Inspected Date:</b> {formatDate(report.inspectedAt)}
      </p>
      <p className="mt-5 flex justify-between gap-3 border-b border-line pb-3 font-heading text-[16px] font-bold">
        Overall Rating
        <span className="text-plate">{getRating(report.results)}/10</span>
      </p>
      <ul className="mt-4 space-y-5">
        {sections.map((section) => (
          <li key={section.name}>
            <PercentBar name={section.name} percent={section.percent} />
          </li>
        ))}
      </ul>
      <div className="mt-7 grid grid-cols-[155px_1fr] gap-4 max-sm:grid-cols-1 max-sm:gap-2.5">
        <Link
          to="/book-inspection"
          className="site-btn min-h-[43px] border-ink font-heading text-[15px] font-bold hover:bg-white"
        >
          Learn More
        </Link>
        <Link
          to={`/cars/${carId}/inspection-report`}
          className="site-btn site-btn-accent min-h-[43px] font-heading text-[15px] font-bold"
        >
          View Full Inspection Report
        </Link>
      </div>
    </div>
  );
}

const FAULTS = [INSPECTION_RESULT.FAIR, INSPECTION_RESULT.POOR];

// What the inspector found, one grey bar per section. Nothing to open when a section has no fault.
export function InspectionFindings({ results }) {
  return (
    <div className="space-y-2">
      {makeSections(results).map((section) => {
        const faults = section.results.filter((item) => FAULTS.includes(item.result));
        return (
          <details
            key={section.name}
            className="group rounded-[3px] border border-line bg-[#f6f6f6]"
          >
            <summary className="flex min-h-[55px] cursor-pointer list-none items-center justify-between gap-3 px-[18px] py-2 font-heading text-[16px] font-bold [&::-webkit-details-marker]:hidden">
              {section.name}
              <span className="flex shrink-0 items-center gap-3 font-body text-[13px] font-normal text-muted">
                {faults.length === 0 && 'No faults'}
                {faults.length === 1 && '1 fault'}
                {faults.length > 1 && `${faults.length} faults`}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 text-ink transition-transform group-open:rotate-180"
                  strokeWidth={3}
                />
              </span>
            </summary>
            <div className="border-t border-line bg-white px-[18px] py-3">
              {faults.length === 0 ? (
                <p>
                  {section.results.length} points checked. The inspector found nothing wrong here.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {faults.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 py-2">
                      <span>{item.name}</span>
                      <span className="max-w-[60%] text-right">
                        <b className="font-heading">{describeResult(item)}</b>
                        {item.remarks && <span className="block text-muted">{item.remarks}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
