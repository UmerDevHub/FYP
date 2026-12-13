import { Link } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import CarOutline from '../../components/site/CarOutline.jsx';
import { EmptyBox } from '../../components/site/parts.jsx';
import { AccountHeading } from '../account/MyAccountShell.jsx';
import CarRow from '../public/CarRow.jsx';
import FavouriteButton from './FavouriteButton.jsx';
import { useFavourites } from './favouriteHooks.js';

// A saved car that is sold or taken out of the list has no page any more.
function UnavailableCar({ car }) {
  return (
    <article className="site-box flex items-center gap-5 p-2.5 max-sm:gap-3">
      <span className="flex h-[124px] w-[165px] shrink-0 items-center justify-center bg-[#f4f4f4] max-sm:h-[76px] max-sm:w-[88px]">
        <CarOutline className="w-3/5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-[16px] leading-[22px]">
          {car.make} {car.model} {car.year}
        </h3>
        <p className="mt-1.5 text-muted">This car is no longer for sale.</p>
      </div>
      <FavouriteButton
        car={car}
        className="h-[27px] w-[37px] rounded-[2px] border border-line bg-white max-sm:size-11"
      />
    </article>
  );
}

// UC-07: the saved cars of the customer, as rows like the search results.
export default function FavouritesPage() {
  const favourites = useFavourites(true);

  return (
    <>
      <title>My saved cars | AK Motors</title>
      <AccountHeading title="My Saved Cars">
        <Link to="/cars" className="site-btn site-btn-accent min-h-9 text-[14px]">
          Find Used Cars
        </Link>
      </AccountHeading>

      {favourites.isPending && <LoadingText>Loading your saved cars.</LoadingText>}
      {favourites.isError && (
        <EmptyBox message="We could not load your saved cars.">
          <button
            type="button"
            onClick={() => favourites.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        </EmptyBox>
      )}
      {favourites.data?.length === 0 && <EmptyBox message="No saved cars found." />}
      {favourites.data?.length > 0 && (
        <ul className="space-y-5 max-sm:space-y-3">
          {favourites.data.map((car) => (
            <li key={car.id}>
              {car.isAvailable ? <CarRow car={car} /> : <UnavailableCar car={car} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
