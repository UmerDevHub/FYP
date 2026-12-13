import { CAR_SORT } from '@v360/shared/constants';
import { Link } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import CarCard from './CarCard.jsx';
import { useCars } from './publicHooks.js';

const NEWEST_CARS = { sort: CAR_SORT.NEWEST, page: 1, limit: 8 };

// The newest cars, four across on a wide screen.
export default function HomeCars() {
  const cars = useCars(NEWEST_CARS);
  const total = cars.data?.meta.total;

  return (
    <section className="mx-auto max-w-page px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[26px] font-extrabold tracking-tight text-petrol sm:text-[32px]">
            Latest cars
          </h2>
          <p className="mt-1 text-muted">Just added at our branches.</p>
        </div>
        <Link
          to="/cars"
          className="inline-flex min-h-target items-center gap-1.5 font-semibold text-plate hover:underline"
        >
          {total ? `View all ${total} cars` : 'View all cars'}
        </Link>
      </div>
      <div className="mt-8">
        {cars.isPending && <LoadingText>Loading the cars.</LoadingText>}
        {cars.isError && <LoadError message={cars.error.message} onRetry={cars.refetch} />}
        {cars.isSuccess && cars.data.data.length === 0 && (
          <p className="text-muted">No cars are for sale today.</p>
        )}
        {/* Full rows only: 4 cars on a phone, 6 on a tablet or laptop, 8 on a wide screen. */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-xl:[&>*:nth-child(n+7)]:hidden max-sm:[&>*:nth-child(n+5)]:hidden">
          {cars.data?.data.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </div>
    </section>
  );
}
