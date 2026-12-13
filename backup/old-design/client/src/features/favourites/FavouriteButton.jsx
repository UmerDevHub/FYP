import { ROLE } from '@v360/shared/constants';
import { Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { useFavourites, useSetFavourite } from './favouriteHooks.js';

// FR-CU-07: save a car or take it out of the saved cars. A visitor is asked to log in first
// (UC-07 1a). Staff have no saved cars, so they see no button.
export default function FavouriteButton({ car }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
    navigate('/login', { state: { returnTo: location.pathname + location.search } });
  }

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={`${label}: ${car.year} ${car.make} ${car.model}`}
      title={label}
      disabled={setFavourite.isPending}
      onClick={handleClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-petrol shadow-md transition-colors hover:text-fail aria-pressed:text-fail disabled:opacity-60"
    >
      <Heart aria-hidden="true" className="size-5" fill={fill} />
    </button>
  );
}
