import { Link } from 'react-router';
import IconTile from './IconTile.jsx';

// metrics: [{ label, value, detail, to, Icon, tone }]. No colour while the number is 0.
export default function MetricStrip({ label, metrics }) {
  return (
    <ul
      aria-label={label}
      className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none"
    >
      {metrics.map((metric) => (
        <li key={metric.label} className="sm:last:odd:col-span-2 xl:last:odd:col-span-1">
          <Link
            to={metric.to}
            className="ws-card grid h-full grid-cols-[auto_1fr_auto] content-start items-center gap-x-3 px-4 py-3.5 sm:grid-cols-[auto_1fr] sm:gap-x-2.5 sm:p-5"
          >
            <IconTile
              Icon={metric.Icon}
              tone={metric.value > 0 ? metric.tone : 'neutral'}
              className="size-9 max-sm:row-span-2 sm:size-7"
            />
            <span className="text-(length:--ws-text) font-medium text-petrol">{metric.label}</span>
            <span className="text-(length:--ws-figure) leading-none font-semibold tracking-[-0.03em] text-petrol tabular-nums max-sm:row-span-2 sm:col-span-2 sm:mt-4 sm:mb-1.5">
              {metric.value ?? '–'}
            </span>
            <span className="text-(length:--ws-note) text-muted sm:col-span-2">
              {metric.detail}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
