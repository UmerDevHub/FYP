import { ROLE } from '@v360/shared/constants';
import { Heart } from 'lucide-react';
import { useAuth } from '../../app/AuthProvider.jsx';
import { useFavourites, useSetFavourite } from './favouriteHooks.js';

// A visitor is asked to log in first. Staff have no saved cars, so no button.
export default function FavouriteButton({ car, className = 'size-9 rounded-[2px] bg-white' }) {
  const { user, openAuth } = useAuth();
  const isCustomer = user?.role === ROLE.CUSTOMER;
  const favourites = useFavourites(isCustomer);
  const setFavourite = useSetFavourite(car.id);

  if (user && !isCustomer) return null;

  const isSaved = favourites.data?.some((favourite) => favourite.id === car.id) ?? false;
  let label = 'Save this car';
  let fill = 'none';
  if (isSaved) {
    label = 'Remove from saved cars';
    fill = 'currentColor';
  }

  function handleClick() {
    if (isCustomer) {
      setFavourite.mutate(!isSaved);
      return;
    }
    openAuth('login');
  }

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={`${label}: ${car.year} ${car.make} ${car.model}`}
      title={label}
      disabled={setFavourite.isPending}
      onClick={handleClick}
      className={`flex cursor-pointer items-center justify-center text-plate disabled:opacity-60 ${className}`}
    >
      <Heart aria-hidden="true" className="size-[55%] max-h-5 max-w-5" fill={fill} />
    </button>
  );
}
