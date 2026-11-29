import { CAR_SORT } from '@v360/shared/constants';
import TextLink from '../../components/TextLink.jsx';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import CarCard from './CarCard.jsx';
import HomeHero from './HomeHero.jsx';
import { Branches, LatestReport, SellSteps } from './HomeSections.jsx';
import { useCars } from './publicHooks.js';

const NEWEST_CARS = { sort: CAR_SORT.NEWEST, page: 1, limit: 6 };

function NewestCars({ cars }) {
  return (
    <section className="mx-auto max-w-page px-4 py-16">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-title font-bold">New in the showroom</h2>
        <TextLink to="/cars">See all cars</TextLink>
      </div>
      {cars.isPending && <LoadingText>Loading the cars.</LoadingText>}
      {cars.isError && <LoadError message={cars.error.message} onRetry={cars.refetch} />}
      {cars.isSuccess && cars.data.data.length === 0 && (
        <p className="mt-6">No cars are for sale today. New cars are listed after inspection.</p>
      )}
      {cars.isSuccess && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.data.data.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </section>
  );
}

// The public home page (Proposal, asked for by Umer): search, newest cars, a real report, selling.
export default function HomePage() {
  const cars = useCars(NEWEST_CARS);

  return (
    <>
      <title>AK Motors | Inspected used cars</title>
      <HomeHero />
      <NewestCars cars={cars} />
      <LatestReport car={cars.data?.data[0]} />
      <SellSteps />
      <Branches />
    </>
  );
}
