import { INSPECTION_RESULT, LIMITS } from '@v360/shared/constants';
import { Link } from 'react-router';
import ResultMark from '../../components/ResultMark.jsx';
import ReportSummary from '../inspections/ReportSummary.jsx';
import { useBranches } from '../sell/sellHooks.js';
import { useCarReport } from './publicHooks.js';

const BUTTON_LINK =
  'mt-6 inline-flex min-h-target items-center rounded-control bg-petrol px-4 font-heading text-card font-semibold text-paper hover:brightness-125';

// A real report, not a promise: the findings of the newest car, good and bad.
export function LatestReport({ car }) {
  const report = useCarReport(car?.id);
  if (!report.isSuccess) return null;

  const { results } = report.data;
  const findings = results.filter((item) => item.result !== INSPECTION_RESULT.GOOD).slice(0, 4);

  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-16 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 className="text-title leading-none font-bold">We show you what we found</h2>
          <p className="mt-4 max-w-prose">
            This is from the report of the {car.year} {car.make} {car.model} at {car.branchName}.
            Every mark is one check, in the order of the checklist.
          </p>
          <Link to={`/cars/${car.id}`} className={BUTTON_LINK}>
            Read the full report
          </Link>
        </div>
        <div>
          <ReportSummary results={results} />
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {findings.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-x-6 py-3">
                <span>
                  <span className="font-semibold">{item.name}</span>
                  {item.remarks && <span className="text-muted">: {item.remarks}</span>}
                </span>
                <ResultMark result={item.result} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Selling really is a sequence, so the steps are a numbered list.
export function SellSteps() {
  const steps = [
    'Tell us about the car and the price you expect.',
    `If we accept, bring it to the branch within ${LIMITS.SELL_REQUEST_EXPIRY_DAYS} days.`,
    'We inspect it. If the manager approves it, we list it for sale.',
  ];
  return (
    <section className="bg-petrol-tint">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-16 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 className="text-title leading-none font-bold">Sell your car to us</h2>
          <Link to="/sell" className={BUTTON_LINK}>
            Sell your car
          </Link>
        </div>
        <ol className="divide-y divide-petrol/20 border-y border-petrol/20">
          {steps.map((step, place) => (
            <li key={step} className="flex items-baseline gap-6 py-4">
              <span className="font-heading text-title leading-none font-bold text-petrol">
                {place + 1}
              </span>
              <span className="text-card">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Branches() {
  const branches = useBranches();
  if (!branches.isSuccess) return null;

  return (
    <section className="mx-auto max-w-page px-4 py-16">
      <h2 className="text-title font-bold">Visit a branch</h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {branches.data.map((branch) => (
          <li key={branch.id} className="border-t-4 border-petrol pt-4">
            <p className="font-heading text-section font-bold text-petrol">{branch.city}</p>
            <p className="text-muted">{branch.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
