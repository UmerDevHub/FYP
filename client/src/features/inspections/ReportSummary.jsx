import { countResults, isProblem, RESULT_ICONS, resultTone } from './resultWords.js';

function ResultIcon({ result }) {
  const Icon = RESULT_ICONS[result];
  return <Icon aria-hidden="true" weight="fill" className="ws-tone size-[18px] shrink-0" />;
}

export default function ReportSummary({ results }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden bg-line sm:grid-cols-5">
      <div className="bg-white px-5 py-3 max-sm:col-span-2">
        <dt className="text-(length:--ws-note) text-muted">Checks</dt>
        <dd className="text-[20px] font-semibold text-petrol tabular-nums">{results.length}</dd>
      </div>
      {countResults(results).map(({ result, label, count }) => (
        <div key={result} data-tone={resultTone(result)} className="bg-white px-5 py-3">
          <dt className="flex items-center gap-1.5 text-(length:--ws-note) text-muted">
            <ResultIcon result={result} />
            {label}
          </dt>
          <dd
            className={`text-[20px] tabular-nums ${
              isProblem(result) && count > 0 ? 'ws-tone font-semibold' : 'font-medium text-ink'
            }`}
          >
            {count}
          </dd>
        </div>
      ))}
    </dl>
  );
}
