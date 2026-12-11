import { Link } from 'react-router';
import Panel from './Panel.jsx';

// Orange from strong to pale, then greys that still show on the dark theme.
const COLOURS = ['#f76b15', '#ffa057', '#ffcca3', '#8b8b94', '#c2410c', '#d4d4d8'];

const RADIUS = 62;
const WIDTH = 13;
const AROUND = 2 * Math.PI * RADIUS;
// The space between two parts, wide enough for their round ends.
const GAP = WIDTH + 5;
// More parts than this cannot be told apart by colour, so the smallest are counted together.
const MOST_PARTS = 6;

function joinSmallest(rows, othersLabel) {
  if (rows.length <= MOST_PARTS) return rows;
  const biggestFirst = [...rows].sort((a, b) => b.value - a.value);
  const others = biggestFirst.slice(MOST_PARTS - 1);
  return [
    ...biggestFirst.slice(0, MOST_PARTS - 1),
    { label: othersLabel, value: others.reduce((sum, row) => sum + row.value, 0) },
  ];
}

// A ring split into parts, with every part's name, number and share written below it.
export default function Donut({ Icon, title, rows, to, linkLabel = 'See all', othersLabel = 'Others' }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const coloured = joinSmallest(rows, othersLabel).map((row, index) => ({
    ...row,
    colour: row.color ?? COLOURS[index % COLOURS.length],
  }));
  const parts = coloured.filter((row) => row.value > 0);
  let used = 0;

  return (
    <Panel
      Icon={Icon}
      title={title}
      actions={
        to && (
          <Link to={to} className="ws-button">
            {linkLabel}
          </Link>
        )
      }
    >
      <div className="relative mx-auto my-4 size-40">
        <svg viewBox="0 0 160 160" aria-hidden="true" className="size-full -rotate-90">
          {total === 0 && (
            <circle
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              stroke="var(--color-petrol-tint)"
              strokeWidth={WIDTH}
            />
          )}
          {parts.map((row) => {
            const length = (row.value / total) * AROUND;
            const start = used;
            used += length;
            const isWhole = parts.length === 1;
            return (
              <circle
                key={row.label}
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                stroke={row.colour}
                strokeWidth={WIDTH}
                strokeLinecap="round"
                strokeDasharray={isWhole ? undefined : `${Math.max(0.1, length - GAP)} ${AROUND}`}
                strokeDashoffset={-(start + GAP / 2)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[12px] text-muted">Total cars</span>
          <span className="text-[21px] font-semibold text-petrol tabular-nums">{total}</span>
        </div>
      </div>
      <ul className="mt-auto flex flex-col gap-2.5 text-[12.5px]">
        {coloured.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: row.colour }}
            />
            <span className="min-w-0 flex-1 truncate text-ink">{row.label}</span>
            <span className="text-muted tabular-nums">
              {row.value} {row.value === 1 ? 'car' : 'cars'}
            </span>
            <span className="w-9 text-right font-semibold text-petrol tabular-nums">
              {total ? Math.round((row.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
