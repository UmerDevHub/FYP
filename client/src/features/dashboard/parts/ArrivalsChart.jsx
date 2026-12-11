import { ChartColumn } from 'lucide-react';
import { useState } from 'react';
import { countArrivals, VIEWS } from './arrivalPeriods.js';
import Panel from './Panel.jsx';

const STEPS = 5;

function LegendDot({ colour, children }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-1.5 rounded-full ${colour}`} />
      {children}
    </span>
  );
}

function Tooltip({ period, side }) {
  return (
    <span
      className={`ws-card pointer-events-none absolute top-6 z-10 block w-40 rounded-xl p-3 text-left shadow-lg ${
        side === 'left' ? 'right-[calc(50%+22px)]' : 'left-[calc(50%+22px)]'
      }`}
    >
      <span className="block text-[12px] text-muted">
        <LegendDot colour="bg-[#e8590c]/25">Not yet for sale</LegendDot>
      </span>
      <span className="block text-[13px] font-semibold text-petrol tabular-nums">{period.preparing} cars</span>
      <span className="mt-2 block border-t border-line pt-2 text-[12px] text-muted">
        <LegendDot colour="bg-[#e8590c]">Ready for sale</LegendDot>
      </span>
      <span className="block text-[13px] font-semibold text-petrol tabular-nums">{period.forSale} cars</span>
    </span>
  );
}

// One bar per period. The pale bar is every car that arrived; the filled part is ready for sale.
export default function ArrivalsChart({ cars, className }) {
  const [viewName, setViewName] = useState('monthly');
  const [pointed, setPointed] = useState(null);
  const periods = countArrivals(cars, viewName);
  const largest = Math.max(...periods.map((period) => period.forSale + period.preparing));
  // The top of the scale is the next number that divides into equal steps.
  const top = Math.max(1, Math.ceil(largest / STEPS)) * STEPS;
  const ticks = Array.from({ length: STEPS + 1 }, (_, step) => top - (top / STEPS) * step);

  return (
    <Panel
      Icon={ChartColumn}
      title="Cars received"
      className={className}
      actions={
        <div className="flex gap-1 rounded-xl bg-paper p-1">
          {Object.entries(VIEWS).map(([name, view]) => (
            <button
              key={name}
              type="button"
              aria-pressed={viewName === name}
              onClick={() => setViewName(name)}
              className={`cursor-pointer rounded-lg px-3 py-1 text-[12.5px] ${
                viewName === name
                  ? 'bg-white font-semibold text-petrol shadow-sm'
                  : 'text-muted hover:text-petrol'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="mt-1 flex gap-4 text-[12px] text-ink">
        <LegendDot colour="bg-[#e8590c]/25">Not yet for sale</LegendDot>
        <LegendDot colour="bg-[#e8590c]">Ready for sale</LegendDot>
      </div>

      <div className="mt-5 flex min-h-56 flex-1 gap-3">
        <div aria-hidden="true" className="flex flex-col justify-between pb-7 text-[12px] text-muted tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="h-0 leading-0">
              {tick}
            </span>
          ))}
        </div>
        <div className="relative flex flex-1">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
            {ticks.map((tick) => (
              <span key={tick} className="h-0 border-t border-line" />
            ))}
          </div>
          <ul className="relative flex flex-1">
            {periods.map((period, index) => {
              const total = period.forSale + period.preparing;
              const isPointed = pointed === index;
              return (
                <li key={period.label} className="flex flex-1 flex-col">
                  <button
                    type="button"
                    aria-label={`${period.label}: ${period.forSale} ready for sale, ${period.preparing} not yet for sale`}
                    onMouseEnter={() => setPointed(index)}
                    onMouseLeave={() => setPointed(null)}
                    onFocus={() => setPointed(index)}
                    onBlur={() => setPointed(null)}
                    className="relative flex flex-1 cursor-pointer items-end justify-center"
                  >
                    {total > 0 && (
                      <span
                        className={`flex w-7 max-w-[60%] flex-col justify-end overflow-hidden rounded-t-lg bg-[#e8590c]/25 transition-shadow ${
                          isPointed ? 'ring-2 ring-[var(--ws-orange)]/70' : ''
                        }`}
                        style={{ height: `${(total / top) * 100}%` }}
                      >
                        <span
                          className={`block transition-colors ${
                            isPointed ? 'bg-[#c2410c]' : 'bg-[#e8590c]'
                          }`}
                          style={{ height: `${(period.forSale / total) * 100}%` }}
                        />
                      </span>
                    )}
                    {isPointed && (
                      <Tooltip period={period} side={index > periods.length / 2 ? 'left' : 'right'} />
                    )}
                  </button>
                  <span className="flex h-7 items-end justify-center text-[12px] text-muted">
                    {period.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
