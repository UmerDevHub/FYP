// The two memorable elements of Vehicle 360 (split out of ui.jsx, see docs/progress.md).
// Nothing else on a screen gets decoration.
import { formatPrice } from '../lib/format.js';

const PRICE_SIZES = {
  list: 'text-[17px]',
  detail: 'text-[20px]',
};

// The price on a soft orange tag.
export function PriceTag({ price, size = 'list' }) {
  return (
    <p
      className={`inline-flex items-center rounded-lg bg-plate-tint px-3 py-1.5 leading-none font-semibold tracking-tight whitespace-nowrap text-[var(--tone-orange,#b8470d)] ${PRICE_SIZES[size]}`}
    >
      {formatPrice(price)}
    </p>
  );
}

// A registration number drawn like a number plate. Staff screens only (Q7: not on public pages).
export function PlateBadge({ registrationNumber }) {
  return (
    <span
      aria-label={`Registration number ${registrationNumber}`}
      className="inline-flex items-stretch overflow-hidden rounded-md border-[1.5px] border-petrol/80 bg-white whitespace-nowrap"
    >
      <span aria-hidden="true" className="w-1.5 shrink-0 bg-pass" />
      <span className="px-2 py-px font-mono text-[12.5px] leading-snug font-semibold tracking-wider text-petrol uppercase">
        {registrationNumber}
      </span>
    </span>
  );
}
