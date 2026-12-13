import { Cog, Fuel, Gauge, Leaf, Plug, Sparkles, Star, Tag, Users } from 'lucide-react';
import { Link } from 'react-router';
import CarOutline from '../../components/site/CarOutline.jsx';
import { Carousel } from '../../components/site/parts.jsx';
import CarCard from './CarCard.jsx';

const MARKS = {
  gear: Cog,
  leaf: Leaf,
  plug: Plug,
  gauge: Gauge,
  spark: Sparkles,
  family: Users,
  fuel: Fuel,
  price: Tag,
  star: Star,
};

const TILE =
  'flex flex-col items-center justify-center rounded-[5px] bg-white text-center shadow-[0_0_5px_rgb(0_0_0/0.1)] hover:text-plate hover:shadow-[0_0_8px_rgb(0_0_0/0.2)]';

// White tiles with a drawing of the car
export function CarTiles({ links }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6 max-sm:gap-3">
      {links.map((link) => {
        const Mark = MARKS[link.mark];
        return (
          <li key={link.label}>
            <Link to={link.to} className={`h-[120px] px-2 text-[16px] ${TILE}`}>
              <span className="relative mb-2.5">
                <CarOutline body={link.body} />
                {Mark && (
                  <Mark
                    aria-hidden="true"
                    className="absolute -top-2 -left-2 size-5 rounded-full bg-white p-px text-plate"
                    strokeWidth={1.75}
                  />
                )}
              </span>
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// White tiles with words only, and the number of cars when it is known
export function WordTiles({ links }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6 max-sm:gap-3">
      {links.map((link) => (
        <li key={link.label}>
          <Link to={link.to} className={`min-h-[76px] px-2 py-3 text-[16px] leading-tight ${TILE}`}>
            {link.label}
            {link.count !== undefined && (
              <span className="mt-1 text-[13px] text-muted">
                {link.count} {link.count === 1 ? 'car' : 'cars'}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Plain links in columns
export function LinkGrid({ links, columns = 'lg:grid-cols-4' }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 max-sm:gap-y-1 ${columns}`}>
      {links.map((link) => (
        <li key={link.label}>
          <Link
            to={link.to}
            className="inline-flex items-center text-[16px] hover:text-plate max-sm:min-h-11"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// The maker in a round badge, and its models under it when asked for
export function MakeGrid({ makes = [], models }) {
  return (
    <ul className="grid grid-cols-3 gap-x-4 gap-y-8 md:grid-cols-5 lg:grid-cols-6">
      {makes.map((make) => {
        const makeAddress = `/cars?make=${encodeURIComponent(make.value)}`;
        const ownModels = models?.filter((model) => model.make === make.value).slice(0, 8);
        return (
          <li key={make.value} className="text-center">
            <Link to={makeAddress} className="group inline-block">
              <span
                aria-hidden="true"
                className="mx-auto flex size-[76px] items-center justify-center rounded-full border border-line bg-white font-heading text-[26px] font-black text-petrol group-hover:border-plate group-hover:text-plate"
              >
                {make.value.charAt(0)}
              </span>
              <span className="mt-2.5 block font-heading text-[16px] font-bold text-petrol group-hover:text-plate">
                {make.value}
              </span>
            </Link>
            {ownModels && (
              <ul className="mt-2">
                {ownModels.map((model) => (
                  <li key={model.value}>
                    <Link
                      to={`${makeAddress}&model=${encodeURIComponent(model.value)}`}
                      className="inline-flex min-h-[30px] items-center hover:text-plate max-sm:min-h-11"
                    >
                      {model.value}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// Four car cards on a laptop, two on a tablet, one and a half on a phone
export function CarCarousel({ label, cars }) {
  return (
    <Carousel label={label} itemClassName="w-1/4 max-lg:w-1/3 max-md:w-1/2 max-sm:w-[68%]">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </Carousel>
  );
}
