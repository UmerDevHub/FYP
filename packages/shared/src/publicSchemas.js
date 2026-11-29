// The filters of the public car list (S7). The server checks them and the filter form uses them.
import { z } from 'zod';
import { CAR_SORT, CAR_SORTS, FUEL_TYPES } from './constants.js';
import { carYearSchema, emptyToUndefined, pagingSchema, wholeNumber } from './schemaParts.js';

// A filter that is empty is the same as no filter.
function optional(schema) {
  return z.preprocess(emptyToUndefined, schema.optional());
}

const wordSchema = z.string().trim().max(50, 'Use at most 50 characters.');
const priceSchema = wholeNumber('Enter a price in rupees, for example 2500000.', 0, 1000000000);

export const carListSchema = z.object({
  make: optional(wordSchema),
  model: optional(wordSchema),
  yearFrom: optional(carYearSchema),
  yearTo: optional(carYearSchema),
  minPrice: optional(priceSchema),
  maxPrice: optional(priceSchema),
  fuel: optional(z.enum(FUEL_TYPES, { error: 'Choose a fuel type from the list.' })),
  sort: z.enum(CAR_SORTS, { error: 'Choose a sorting from the list.' }).default(CAR_SORT.NEWEST),
  ...pagingSchema.shape,
});
