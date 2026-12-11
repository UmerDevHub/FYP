import { CarFront, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { resolveCarCoverSrc } from '../../lib/carPhoto.js';
import { formatMileage, formatPrice } from '../../lib/format.js';
import { carWord } from '../../lib/carOptions.js';
import FavouriteButton from '../favourites/FavouriteButton.jsx';

// FR-CU-01: cover photo, make, model, year, price, mileage and branch.
export default function CarCard({ car }) {
  const name = `${car.year} ${car.make} ${car.model}`;
  const coverSrc = resolveCarCoverSrc(car);
  const facts = [
    formatMileage(car.mileageKm),
    carWord(car.fuelType),
    carWord(car.transmission),
  ].filter(Boolean);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow focus-within:border-petrol hover:shadow-[0_12px_32px_rgb(0_0_0_/_0.10)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-petrol-tint">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={name}
            loading="lazy"
            width="640"
            height="480"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-muted">
            <CarFront aria-hidden="true" className="size-8" />
            <span className="text-[13px]">No photo yet</span>
          </div>
        )}
        {/* Above the link that covers the card. */}
        <div className="absolute top-3 right-3 z-10">
          <FavouriteButton car={car} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 title={name} className="truncate text-[17px] font-bold text-petrol">
          {/* The link covers the whole card, so the card is one large tap target. */}
          <Link to={`/cars/${car.id}`} className="after:absolute after:inset-[0px]">
            {name}
          </Link>
        </h3>
        {/* The outer box clips the divider before the first fact on each line. */}
        <div className="mt-1 overflow-hidden">
          <p className="-ml-2.75 flex flex-wrap text-[14px] text-muted tabular-nums [&>span]:border-l [&>span]:border-line [&>span]:px-2.5">
            {facts.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3">
          <p className="font-heading text-[19px] font-extrabold text-petrol tabular-nums">
            {formatPrice(car.sellingPrice)}
          </p>
          <p className="flex min-w-0 items-center gap-1 text-[13px] text-muted">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-plate" />
            <span className="truncate">{car.branchCity}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
