import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import TextLink from '../../components/TextLink.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { Badge } from '../../components/ui.jsx';
import CarCard from '../public/CarCard.jsx';
import FavouriteButton from './FavouriteButton.jsx';
import { useFavourites } from './favouriteHooks.js';

// A saved car that is sold or taken out of the list has no page any more.
function UnavailableCar({ car }) {
  return (
    <article className="flex items-start justify-between gap-4 rounded-control border border-line p-4">
      <div>
        <h3 className="text-card">
          {car.year} {car.make} {car.model}
        </h3>
        <div className="mt-2">
          <Badge>Not available</Badge>
        </div>
      </div>
      <FavouriteButton car={car} />
    </article>
  );
}

// UC-07: the saved cars of the customer.
export default function FavouritesPage() {
  const favourites = useFavourites(true);

  return (
    <div>
      <h1 className="text-title">Saved cars</h1>
      {favourites.isPending && <LoadingText>Loading your saved cars.</LoadingText>}
      {favourites.isError && (
        <LoadError message={favourites.error.message} onRetry={favourites.refetch} />
      )}
      {favourites.isSuccess && favourites.data.length === 0 && (
        <EmptyState
          message="You have no saved cars yet. Select the heart on a car to save it."
          action={<TextLink to="/cars">See the cars</TextLink>}
        />
      )}
      {favourites.isSuccess && favourites.data.length > 0 && (
        <div className="mt-6 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favourites.data.map((car) =>
            car.isAvailable ? (
              <CarCard key={car.id} car={car} />
            ) : (
              <UnavailableCar key={car.id} car={car} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
