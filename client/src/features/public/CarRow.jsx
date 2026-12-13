import { Image } from 'lucide-react';
import { Link } from 'react-router';
import { carWord } from '../../lib/carOptions.js';
import { formatMileage, formatPkrShort } from '../../lib/format.js';
import FavouriteButton from '../favourites/FavouriteButton.jsx';
import { CarPhoto, InspectedTag } from './CarCard.jsx';
import PhoneButton from './PhoneButton.jsx';

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function formatAge(date) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / (24 * 60 * 60 * 1000));
  if (days < 30) return relativeTime.format(-days, 'day');
  return relativeTime.format(-Math.floor(days / 30), 'month');
}

// A car in the list: photo on the left, facts in the middle, price and buttons on the right.
// actions: other buttons in place of the phone number, for the saved cars.
export default function CarRow({ car, actions }) {
  const facts = [
    car.year,
    formatMileage(car.mileageKm),
    carWord(car.fuelType),
    car.engineCc ? `${car.engineCc} cc` : null,
    carWord(car.transmission),
  ].filter(Boolean);
  const hasRating = car.rating !== null && car.rating !== undefined;

  return (
    <article className="relative flex gap-5 border border-line bg-white p-2.5 shadow-[0_0_0_1px_#ececec] max-sm:flex-col max-sm:gap-3">
      <Link to={`/cars/${car.id}`} className="relative shrink-0" tabIndex={-1} aria-hidden="true">
        <CarPhoto
          car={car}
          className="h-[124px] w-[165px] max-sm:h-auto max-sm:aspect-[4/3] max-sm:w-full"
        />
        {car.photoCount > 0 && (
          <span className="absolute bottom-0 left-0 inline-flex items-center gap-1 bg-black/60 px-2.5 py-px text-[13px] text-white">
            <Image className="size-3.5" />
            {car.photoCount}
          </span>
        )}
      </Link>
      {hasRating && <InspectedTag className="-top-px -left-px" />}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 max-sm:flex-col max-sm:gap-0.5">
          <h3 className="font-heading text-[16px] leading-[22px]">
            <Link to={`/cars/${car.id}`} className="mr-2.5 hover:text-plate">
              {car.make} {car.model} {car.year} {car.variant ?? ''} for Sale
            </Link>
            {hasRating && (
              <span
                title="Inspection rating"
                className="inline-block rounded-[7px] border border-plate px-2 text-[13px] leading-[19px] font-normal text-plate"
              >
                {car.rating}/10
              </span>
            )}
          </h3>
          <p className="shrink-0 font-heading text-[18px] leading-[22px] font-bold">
            {formatPkrShort(car.sellingPrice)}
          </p>
        </div>
        <p className="mt-2.5 text-[13px] max-sm:mt-1">{car.branchCity}</p>
        <ul className="mt-2 flex flex-wrap gap-y-1 text-[13px]">
          {facts.map((fact, place) => (
            <li key={fact} className={place > 0 ? 'ml-3 border-l border-[#c9c9c9] pl-3' : ''}>
              {fact}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2 max-sm:pt-3">
          <p className="text-[12px] text-muted">
            {car.listedAt ? `Listed ${formatAge(car.listedAt)}` : ''}
          </p>
          <div className="flex items-center gap-1.5">
            <FavouriteButton
              car={car}
              className="h-[27px] w-[37px] rounded-[2px] border border-line bg-white max-sm:size-11"
            />
            {actions ?? (
              <PhoneButton car={car} className="min-h-[27px] gap-1.5 px-3 py-1 text-[12px]" />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
