import { CarFront } from 'lucide-react';
import { Link } from 'react-router';
import { resolveCarCoverSrc } from '../../lib/carPhoto.js';
import { formatPkr } from '../../lib/format.js';

// The small flag on the photo of a car that has an approved inspection report
export function InspectedTag({ className = '' }) {
  return (
    <span
      className={`absolute bg-plate px-1.5 py-1 text-[12px] leading-[17px] text-white uppercase ${className}`}
    >
      Inspected
    </span>
  );
}

export function CarPhoto({ car, className }) {
  const src = resolveCarCoverSrc(car);
  if (!src) {
    return (
      <span className={`flex items-center justify-center bg-[#ececec] text-[#a5a5a5] ${className}`}>
        <CarFront aria-hidden="true" className="size-12" strokeWidth={1.25} />
        <span className="sr-only">No photo yet</span>
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={`${car.make} ${car.model} ${car.year}`}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}

// A car in a carousel or in the grid: photo, name, price and city.
export default function CarCard({ car }) {
  return (
    <Link
      to={`/cars/${car.id}`}
      className="group site-box relative block h-full overflow-hidden hover:shadow-[0_1px_8px_rgb(0_0_0/0.12)]"
    >
      <CarPhoto car={car} className="aspect-[4/3] w-full" />
      {car.rating !== null && car.rating !== undefined && <InspectedTag className="top-0 left-0" />}
      <div className="px-2.5 pt-3 pb-3.5">
        <h3 className="truncate font-heading text-[16px] leading-[22px] group-hover:text-plate">
          {car.make} {car.model} {car.year}
        </h3>
        <p className="text-plate">{formatPkr(car.sellingPrice)}</p>
        <p className="text-muted">{car.branchCity}</p>
      </div>
    </Link>
  );
}
