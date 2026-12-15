import { useState } from 'react';
import Section from '../../components/staff/Section.jsx';
import { countArrivals, VIEWS } from './arrivalPeriods.js';

// vehicles: every record, not only what is still in stock.
export default function ArrivalsChart({ vehicles = [], className }) {
  const [viewName, setViewName] = useState('monthly');
  const periods = countArrivals(vehicles, viewName);
  const most = Math.max(1, ...periods.map((period) => period.count));
  const total = periods.reduce((sum, period) => sum + period.count, 0);

  return (
    <Section
      title="Vehicles received"
      text={`${total} since ${periods[0].fullName}`}
      className={className}
      actions={
        <div role="group" aria-label="Period" className="ws-segments">
          {Object.entries(VIEWS).map(([name, { label }]) => (
            <button
              key={name}
              type="button"
              aria-pressed={viewName === name}
              onClick={() => setViewName(name)}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <ol className="flex min-h-52 flex-1">
        {periods.map((period) => (
          <li key={period.fullName} className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col items-center justify-end border-b border-line">
              <span
                className={`mb-1.5 text-(length:--ws-note) tabular-nums ${
                  period.count > 0 ? 'font-semibold text-petrol' : 'text-muted'
                }`}
              >
                {period.count}
              </span>
              <span
                aria-hidden="true"
                data-tone="brand"
                className="ws-mark w-3/5 max-w-10 rounded-t-[6px]"
                style={{ height: `${(period.count / most) * 82}%` }}
              />
            </div>
            <span className="pt-2 text-center text-(length:--ws-note) whitespace-nowrap text-muted">
              {period.label}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
