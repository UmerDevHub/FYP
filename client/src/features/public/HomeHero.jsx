import { CarFront, Palette, Search, Tag, Wallet } from 'lucide-react';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { writeFilters } from './carFilters.js';
import HeroSlides from './HeroSlides.jsx';
import { useCars } from './publicHooks.js';

// The most cars one request can give: enough to know which brands are for sale.
const ALL_CARS = { page: 1, limit: 50 };

// The value of a choice is "from-to" in rupees. An empty side means no limit.
const PRICE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: '-3000000', label: 'Under Rs 30 lakh' },
  { value: '3000000-5000000', label: 'Rs 30 – 50 lakh' },
  { value: '5000000-8000000', label: 'Rs 50 – 80 lakh' },
  { value: '8000000-', label: 'Above Rs 80 lakh' },
];

// The choices of a list, from the cars that are for sale now.
function choices(cars, field, anyLabel) {
  const values = [...new Set(cars.map((car) => car[field]).filter(Boolean))].sort();
  return [{ value: '', label: anyLabel }, ...values.map((value) => ({ value, label: value }))];
}

function SearchField({ Icon, label, options, ...props }) {
  const id = useId();
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-line py-3 sm:border-b-0 lg:border-r lg:px-5 lg:first:pl-0">
      <Icon aria-hidden="true" className="size-5 shrink-0 text-plate max-sm:hidden" />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-[14px] text-muted">
          {label}
        </label>
        <select
          id={id}
          className="min-h-8 w-full cursor-pointer appearance-none truncate bg-transparent text-[16px] sm:text-[15px] font-semibold text-petrol"
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// Sends the person to the list with these filters in the address.
function QuickSearch() {
  const navigate = useNavigate();
  const cars = useCars(ALL_CARS).data?.data ?? [];
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: { make: '', model: '', colour: '', price: '' },
  });

  const make = watch('make');
  // Only the models of the chosen make are offered.
  const ofMake = make ? cars.filter((car) => car.make === make) : cars;
  const modelOptions = choices(ofMake, 'model', 'Any model');

  function showCars({ price, ...chosen }) {
    const [minPrice, maxPrice] = price.split('-');
    navigate(`/cars?${writeFilters({ ...chosen, minPrice, maxPrice })}`);
  }

  return (
    <form
      onSubmit={handleSubmit(showCars)}
      aria-label="Find a car"
      className="grid grid-cols-2 gap-x-5 px-5 pt-2 pb-5 sm:gap-x-6 sm:py-3 lg:grid-cols-[1fr_1.2fr_1fr_1.2fr_auto] lg:items-center lg:gap-x-0 lg:px-6 lg:py-4"
    >
      {/* The key makes a list pick up its options when they arrive. */}
      <SearchField
        key={`make-${cars.length}`}
        Icon={CarFront}
        label="Make"
        options={choices(cars, 'make', 'Any make')}
        {...register('make', { onChange: () => setValue('model', '') })}
      />
      <SearchField
        key={`model-${make}-${cars.length}`}
        Icon={Tag}
        label="Model"
        options={modelOptions}
        {...register('model')}
      />
      <SearchField
        key={`colour-${cars.length}`}
        Icon={Palette}
        label="Colour"
        options={choices(cars, 'colour', 'Any colour')}
        {...register('colour')}
      />
      <SearchField Icon={Wallet} label="Price" options={PRICE_OPTIONS} {...register('price')} />
      <button
        type="submit"
        aria-label="Find cars"
        className="rounded-lg mt-3 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 bg-plate px-4 font-semibold text-white hover:brightness-95 col-span-2 lg:col-span-1 lg:mt-0 lg:ml-2 lg:size-12 lg:px-0"
      >
        <Search aria-hidden="true" className="size-5" />
        <span className="lg:hidden">Find cars</span>
      </button>
    </form>
  );
}

// The large slides, with the search box across the bottom edge.
export default function HomeHero() {
  return (
    <section className="relative overflow-clip">
      {/* The tinted background stops above the bottom of the search box. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bottom-16 bg-linear-100 from-[#fdf5ed] from-40% to-[#feecdc] to-80%"
      />

      <div className="relative mx-auto max-w-page px-4 sm:px-8 lg:px-12 pt-6 lg:pt-0">
        <HeroSlides />

        <div className="relative z-10 mt-8 rounded-2xl bg-white shadow-[0_24px_60px_rgb(0_0_0_/_0.12)] lg:mt-6">
          <h2 className="px-5 pt-5 text-[20px] font-bold text-petrol lg:px-6">
            Which one is yours?
          </h2>
          <QuickSearch />
        </div>
      </div>
    </section>
  );
}
