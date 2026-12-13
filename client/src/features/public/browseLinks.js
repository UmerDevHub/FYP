import { carWord } from '../../lib/carOptions.js';

// The ways to browse the cars. Each one opens the car list with a filter already chosen. They are
// used by the home page, the used cars page and the footer.

const LAC = 100000;
const CRORE = 100 * LAC;

export const BUDGET_LINKS = [
  { label: 'Cars under 10 Lakhs', to: `/cars?maxPrice=${10 * LAC}` },
  { label: 'Cars under 20 Lakhs', to: `/cars?maxPrice=${20 * LAC}` },
  { label: 'Cars under 30 Lakhs', to: `/cars?maxPrice=${30 * LAC}` },
  { label: 'Cars under 40 Lakhs', to: `/cars?maxPrice=${40 * LAC}` },
  { label: 'Cars under 50 Lakhs', to: `/cars?maxPrice=${50 * LAC}` },
  { label: 'Cars under 60 Lakhs', to: `/cars?maxPrice=${60 * LAC}` },
  { label: 'Cars under 80 Lakhs', to: `/cars?maxPrice=${80 * LAC}` },
  { label: 'Cars under 1 Crore', to: `/cars?maxPrice=${CRORE}` },
  { label: 'Cars under 1.5 Crore', to: `/cars?maxPrice=${1.5 * CRORE}` },
  { label: 'Cars under 2 Crore', to: `/cars?maxPrice=${2 * CRORE}` },
  { label: 'Cars above 2 Crore', to: `/cars?minPrice=${2 * CRORE}` },
];

const THIS_YEAR = new Date().getFullYear();

// body: the drawing on the tile. mark: the small icon beside it (CategoryTiles in browse.jsx).
export const CATEGORY_LINKS = [
  { label: 'Automatic Cars', to: '/cars?transmission=automatic', body: 'sedan', mark: 'gear' },
  { label: 'Manual Cars', to: '/cars?transmission=manual', body: 'hatchback', mark: 'gear' },
  { label: 'Hybrid Cars', to: '/cars?fuel=hybrid', body: 'hatchback', mark: 'leaf' },
  { label: 'Electric Cars', to: '/cars?fuel=electric', body: 'sedan', mark: 'plug' },
  { label: 'Low Mileage', to: '/cars?maxMileage=50000', body: 'sedan', mark: 'gauge' },
  { label: 'New Models', to: `/cars?yearFrom=${THIS_YEAR - 5}`, body: 'suv', mark: 'spark' },
  { label: 'Small Cars', to: '/cars?maxEngine=1000', body: 'hatchback' },
  { label: 'Family Cars', to: '/cars?bodyType=suv', body: 'suv', mark: 'family' },
  { label: 'Diesel Cars', to: '/cars?fuel=diesel', body: 'pickup', mark: 'fuel' },
  { label: 'CNG Cars', to: '/cars?fuel=cng', body: 'sedan', mark: 'fuel' },
  { label: 'Low Priced Cars', to: `/cars?maxPrice=${30 * LAC}`, body: 'hatchback', mark: 'price' },
  { label: 'Luxury Cars', to: `/cars?minPrice=${80 * LAC}`, body: 'sedan', mark: 'star' },
];

export const BODY_TYPE_LINKS = [
  { label: 'Hatchback', to: '/cars?bodyType=hatchback', body: 'hatchback' },
  { label: 'Sedan', to: '/cars?bodyType=sedan', body: 'sedan' },
  { label: 'SUV', to: '/cars?bodyType=suv', body: 'suv' },
  { label: 'Van', to: '/cars?bodyType=van', body: 'van' },
  { label: 'Pickup', to: '/cars?bodyType=pickup', body: 'pickup' },
];

// The links of one filter, made from the cars that are really for sale.
// makeFacetLinks(facets.make, 'make') gives [{ label: 'Toyota', to: '/cars?make=Toyota', count }]
export function makeFacetLinks(values = [], filterName) {
  return values.map(({ value, count }) => ({
    label: carWord(value),
    to: `/cars?${filterName}=${encodeURIComponent(value)}`,
    count,
  }));
}

export function makeYearLinks(years = []) {
  return years.map((year) => ({
    label: `${year} Cars`,
    to: `/cars?yearFrom=${year}&yearTo=${year}`,
  }));
}
