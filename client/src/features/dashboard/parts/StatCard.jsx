import { Link } from 'react-router';

const TONES = {
  orange: 'bg-[#f76b15]/10 text-[#f76b15]',
  amber: 'bg-[#f59e0b]/12 text-[#d97706]',
  green: 'bg-[#30a46c]/10 text-[#30a46c]',
  red: 'bg-[#e5484d]/10 text-[#e5484d]',
  dark: 'bg-petrol-tint text-petrol',
};

// An icon in a soft square, the name of the number, and the number. The whole card opens the page
// behind the number.
export default function StatCard({ Icon, tone, label, value, to }) {
  return (
    <li>
      <Link
        to={to}
        className="ws-card flex h-full items-center gap-3.5 p-4 transition-shadow hover:shadow-md"
      >
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[12.5px] text-muted">{label}</span>
          {/* A dash until the number arrives. */}
          <span className="block text-[21px] leading-tight font-semibold tracking-tight text-petrol tabular-nums">
            {value ?? '–'}
          </span>
        </span>
      </Link>
    </li>
  );
}
