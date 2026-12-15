import { WarningIcon } from '@phosphor-icons/react';
import Section from '../../components/staff/Section.jsx';
import { formatDate, formatMileage } from '../../lib/format.js';
import { groupByCategory } from '../../lib/groupByCategory.js';
import InspectionPhotos from './InspectionPhotos.jsx';
import ReportSummary from './ReportSummary.jsx';
import ResultWord from './ResultWord.jsx';
import { isProblem } from './resultWords.js';

function CheckRow({ item, detail }) {
  return (
    <li className="flex items-baseline justify-between gap-6 px-5 py-2 print:py-1">
      <div className="min-w-0">
        <p>{item.name}</p>
        {detail && <p className="text-(length:--ws-note) break-words text-muted">{detail}</p>}
      </div>
      <ResultWord result={item.result} />
    </li>
  );
}

function Fact({ label, children }) {
  return (
    <div className="px-5 py-3">
      <dt className="text-(length:--ws-note) text-muted">{label}</dt>
      <dd className="text-petrol">{children}</dd>
    </div>
  );
}

export default function InspectionReport({ report }) {
  const problems = report.results.filter((item) => isProblem(item.result));

  return (
    <div className="flex flex-col gap-5">
      <div className="ws-card overflow-hidden">
        <ReportSummary results={report.results.map((item) => item.result)} />
        <dl className="grid border-t border-line sm:grid-cols-4">
          <Fact label="Inspected on">{formatDate(report.inspectedAt)}</Fact>
          <Fact label="Inspector">{report.inspectorName}</Fact>
          <Fact label="Mileage">{formatMileage(report.mileageKm)}</Fact>
          <Fact label="Documents">{report.documentsVerified ? 'Checked' : 'Not checked'}</Fact>
        </dl>
      </div>

      <Section title="Damage and repaint">
        <p className="break-words">
          {report.damageNotes || 'The inspector wrote no damage notes.'}
        </p>
      </Section>

      {problems.length > 0 && (
        <Section
          title="Fair and poor checks"
          text="What the inspector found"
          Icon={WarningIcon}
          tone="warn"
          isFlush
        >
          <ul className="ws-rows">
            {problems.map((item) => (
              <CheckRow
                key={item.id}
                item={item}
                detail={[item.category, item.remarks].filter(Boolean).join('. ')}
              />
            ))}
          </ul>
        </Section>
      )}

      {/* break-inside-avoid: a page or a column never breaks inside a category. */}
      <div className="gap-5 md:columns-2 print:columns-2">
        {groupByCategory(report.results).map((group) => (
          <Section
            key={group.category}
            title={group.category}
            isFlush
            className="mb-5 break-inside-avoid"
          >
            <ul className="ws-rows">
              {group.items.map((item) => (
                <CheckRow key={item.id} item={item} detail={item.remarks} />
              ))}
            </ul>
          </Section>
        ))}
      </div>

      <Section title="Photos from the inspection">
        <InspectionPhotos photos={report.photos} />
      </Section>
    </div>
  );
}
