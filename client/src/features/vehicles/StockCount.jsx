import { Link } from 'react-router';

// filter: { status, age }. tone: a colour for a number that needs a look.
export default function StockCount({ count, label, filter, branchId, tone }) {
  if (count === undefined) return <span className="text-muted">–</span>;
  if (count === 0) return <span className="text-muted">0</span>;
  const params = new URLSearchParams({ ...filter, ...(branchId && { branchId }) });
  return (
    <Link
      to={`/staff/stock?${params}`}
      aria-label={`${label}: ${count}`}
      data-tone={tone}
      className={`ws-link ${tone ? 'ws-tone font-semibold!' : ''} inline-block min-w-6 py-0.5 text-right`}
    >
      {count}
    </Link>
  );
}
