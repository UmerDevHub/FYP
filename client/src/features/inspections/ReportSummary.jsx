import { INSPECTION_RESULTS } from '@v360/shared/constants';
import { RESULT_LOOKS } from '../../components/ResultMark.jsx';

// "175 checks: 159 good, 13 fair, 3 poor"
function describeResults(results) {
  const parts = [];
  for (const result of INSPECTION_RESULTS) {
    const count = results.filter((item) => item.result === result).length;
    if (count > 0) {
      parts.push(`${count} ${RESULT_LOOKS[result].label.toLowerCase()}`);
    }
  }
  return `${results.length} checks: ${parts.join(', ')}`;
}

// One line of words, and one mark for every check in checklist order. The words carry the
// meaning, so screen readers skip the marks.
export default function ReportSummary({ results }) {
  return (
    <div>
      <p className="font-heading text-[20px] font-bold text-petrol sm:text-section">
        {describeResults(results)}
      </p>
      <div aria-hidden="true" className="mt-3 flex gap-1 print:hidden">
        {results.map((item) => (
          <span
            key={item.id}
            className={`h-[18px] flex-1 rounded-xs ${RESULT_LOOKS[item.result].bar}`}
          />
        ))}
      </div>
    </div>
  );
}
