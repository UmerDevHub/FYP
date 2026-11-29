import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import heroCar from '../../assets/hero-car.svg';
import { Button, Field, Select } from '../../components/ui.jsx';
import { formatPrice } from '../../lib/format.js';
import { writeFilters } from './carFilters.js';

const PRICE_STEPS = [2500000, 3500000, 5000000, 8000000, 15000000];

const PRICE_OPTIONS = [{ value: '', label: 'Any price' }];
for (const price of PRICE_STEPS) {
  PRICE_OPTIONS.push({ value: price, label: `Up to ${formatPrice(price)}` });
}

// Sends the person to the list with these filters in the address.
function QuickSearch() {
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm({
    defaultValues: { make: '', model: '', maxPrice: '' },
  });

  function showCars(form) {
    navigate(`/cars?${writeFilters(form)}`);
  }

  return (
    <form
      onSubmit={handleSubmit(showCars)}
      aria-label="Find a car"
      className="grid items-end gap-4 rounded-control border border-line bg-white p-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <Field label="Make" placeholder="Toyota" {...register('make')} />
      <Field label="Model" placeholder="Corolla" {...register('model')} />
      <Select label="Price" options={PRICE_OPTIONS} {...register('maxPrice')} />
      <Button type="submit" variant="accent">
        Find cars
      </Button>
    </form>
  );
}

// The petrol showroom: the car stands on the floor, and the search desk stands in front of it.
export default function HomeHero() {
  return (
    <section>
      <div className="relative overflow-hidden bg-petrol text-paper">
        <div
          aria-hidden="true"
          className="absolute right-[0px] bottom-[0px] left-[0px] h-[30%] bg-petrol-floor"
        />
        <p
          aria-hidden="true"
          className="absolute right-4 bottom-[22%] font-heading text-[clamp(160px,36vw,480px)] leading-none font-bold text-petrol-light select-none"
        >
          360
        </p>
        <div className="relative mx-auto max-w-page px-4 pt-12 lg:pt-16">
          <div className="max-w-2xl">
            <h1 className="text-hero leading-none font-bold text-paper">
              Know the car before you visit the showroom
            </h1>
            <p className="mt-6 max-w-prose text-card">
              We check 24 points on every used car we sell. The full report is on its page, with the
              faults too.
            </p>
          </div>
          <img
            src={heroCar}
            alt=""
            className="mt-6 ml-auto w-full max-w-[860px] pb-12 lg:-mt-12 lg:pb-16"
          />
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-12 max-w-page px-4">
        <QuickSearch />
      </div>
    </section>
  );
}
