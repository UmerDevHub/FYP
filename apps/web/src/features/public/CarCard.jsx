import { Link } from 'react-router';
import { PriceTag } from '../../components/vehicle.jsx';
import { formatMileage } from '../../lib/format.js';
import FavouriteButton from '../favourites/FavouriteButton.jsx';

// FR-CU-01: cover photo, make, model, year, price, mileage and branch.
export default function CarCard({ car }) {
  const name = `${car.year} ${car.make} ${car.model}`;

  return (
    <article className="group relative overflow-hidden rounded-control border border-line bg-white transition-colors hover:border-petrol">
      <div className="relative aspect-[4/3] overflow-hidden bg-petrol-tint">
        {car.coverPhoto && (
          <img
            src={`/api/uploads/${car.coverPhoto}`}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {!car.coverPhoto && <p className="p-4 text-muted">No photo yet</p>}
        <div className="absolute bottom-3 left-3">
          <PriceTag price={car.sellingPrice} />
        </div>
        {/* Above the link that covers the card. */}
        <div className="absolute top-3 right-3 z-10">
          <FavouriteButton car={car} />
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-card font-bold">
          {/* The link covers the whole card, so the card is one large tap target. */}
          <Link to={`/cars/${car.id}`} className="after:absolute after:inset-[0px]">
            {name}
          </Link>
        </h3>
        <p className="mt-1">
          {formatMileage(car.mileageKm)}, {car.fuelType}, {car.transmission}
        </p>
        <p className="mt-1 text-small text-muted">
          {car.branchName}, {car.branchCity}
        </p>
      </div>
    </article>
  );
}
