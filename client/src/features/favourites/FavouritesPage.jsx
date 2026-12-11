import { AlertCircle, CarFront, Heart } from 'lucide-react';
import { EmptyState } from '../../components/feedback.jsx';
import { Link } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import CarCard from '../public/CarCard.jsx';
import FavouriteButton from './FavouriteButton.jsx';
import { useFavourites } from './favouriteHooks.js';

const SKELETON_SLOTS = [1, 2, 3, 4, 5, 6];

// A saved car that is sold or taken out of the list has no page any more.
function UnavailableCar({ car }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="relative flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-[#f1efec] p-4">
        <CarFront aria-hidden="true" className="size-10 text-muted/60" />
        <span className="inline-flex items-center rounded-full bg-muted px-3 py-0.5 text-[12px] font-semibold text-white">
          Not available
        </span>
        <div className="absolute top-2.5 right-2.5">
          <FavouriteButton car={car} />
        </div>
      </div>

      <div className="flex flex-1 items-center p-3.5">
        <h3 className="font-heading text-[16px] leading-snug font-bold text-ink">
          {car.year} {car.make} {car.model}
        </h3>
      </div>
    </article>
  );
}

function LoadingGrid() {
  return (
    <div className="mt-5">
      <LoadingText>Loading your saved cars.</LoadingText>
      <div aria-hidden="true" className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SKELETON_SLOTS.map((slot) => (
          <div key={slot} className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="aspect-[16/10] animate-pulse bg-[#f1efec] motion-reduce:animate-none" />
            <div className="space-y-2.5 p-3.5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-petrol-tint motion-reduce:animate-none" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-paper motion-reduce:animate-none" />
              <div className="h-3.5 w-1/2 animate-pulse rounded bg-paper motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// UC-07: the saved cars of the customer.
export default function FavouritesPage() {
  const favourites = useFavourites(true);

  return (
    <div>
      <title>Saved cars | AK Motors</title>

      <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
        Saved cars
      </h1>
      <p className="mt-1 text-[14px] text-muted">Cars you saved. Tap the heart to remove one.</p>

      {favourites.isPending && <LoadingGrid />}

      {favourites.isError && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail">
            <AlertCircle aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-3 font-heading text-[18px] font-bold text-petrol">
            We could not load your saved cars.
          </p>
          <p className="mt-1 max-w-md text-[13.5px] text-muted">{favourites.error.message}</p>
          <button
            type="button"
            onClick={() => favourites.refetch()}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
          >
            Try again
          </button>
        </div>
      )}

      {favourites.isSuccess && favourites.data.length === 0 && (
        <EmptyState
          icon={Heart}
          message="You have no saved cars yet. Select the heart on a car to save it."
          action={
            <Link
              to="/cars"
              className="inline-flex min-h-target items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[filter] hover:brightness-95"
            >
              See the cars
            </Link>
          }
        />
      )}

      {favourites.isSuccess && favourites.data.length > 0 && (
        <div className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favourites.data.map((car, index) => (
            <ScrollReveal key={car.id} delay={Math.min(index * 40, 200)} className="h-full">
              {car.isAvailable ? <CarCard car={car} /> : <UnavailableCar car={car} />}
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
