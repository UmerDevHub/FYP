// The filters of the public car list (S7). The server checks them and the filter form uses them.
import { z } from 'zod';
import { CAR_SORT, CAR_SORTS, FUEL_TYPES, TRANSMISSIONS } from './constants.js';
import {
  bodyTypeSchema,
  carYearSchema,
  engineSchema,
  mileageSchema,
  optionalFilter,
  pagingSchema,
  variantSchema,
  wholeNumber,
} from './schemaParts.js';

const wordSchema = z.string().trim().max(50, 'Use at most 50 characters.');
const priceSchema = wholeNumber('Enter a price in rupees, for example 2500000.', 0, 1000000000);

export const carListSchema = z.object({
  keyword: optionalFilter(wordSchema),
  make: optionalFilter(wordSchema),
  model: optionalFilter(wordSchema),
  variant: optionalFilter(variantSchema),
  yearFrom: optionalFilter(carYearSchema),
  yearTo: optionalFilter(carYearSchema),
  minPrice: optionalFilter(priceSchema),
  maxPrice: optionalFilter(priceSchema),
  fuel: optionalFilter(z.enum(FUEL_TYPES, { error: 'Choose a fuel type from the list.' })),
  transmission: optionalFilter(
    z.enum(TRANSMISSIONS, { error: 'Choose a transmission from the list.' }),
  ),
  bodyType: optionalFilter(bodyTypeSchema),
  minMileage: optionalFilter(mileageSchema),
  maxMileage: optionalFilter(mileageSchema),
  minEngine: optionalFilter(engineSchema),
  maxEngine: optionalFilter(engineSchema),
  colour: optionalFilter(wordSchema),
  city: optionalFilter(wordSchema),
  branchId: optionalFilter(wholeNumber('Choose a branch.', 1, Number.MAX_SAFE_INTEGER)),
  sort: z.enum(CAR_SORTS, { error: 'Choose a sorting from the list.' }).default(CAR_SORT.NEWEST),
  ...pagingSchema.shape,
});
