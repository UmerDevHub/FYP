// Small parts that several schemas use.
import { z } from 'zod';
import { BODY_TYPES } from './constants.js';

// A number box in a form sends text, and an empty box sends "". Without this step "" would turn
// into 0 and pass as a real value (a common mistake in the book), so "" becomes "no value".
export function emptyToUndefined(value) {
  if (value === '') return undefined;
  return value;
}

export function wholeNumber(message, min, max) {
  return z.preprocess(
    emptyToUndefined,
    z.coerce.number({ error: message }).int(message).min(min, message).max(max, message),
  );
}

const nextYear = new Date().getFullYear() + 1;

export const carMakeSchema = z
  .string()
  .trim()
  .min(1, 'Enter the make, for example Toyota.')
  .max(50);
export const carModelSchema = z
  .string()
  .trim()
  .min(1, 'Enter the model, for example Corolla.')
  .max(50);
export const carYearSchema = wholeNumber(`Enter a year from 1950 to ${nextYear}.`, 1950, nextYear);
export const mileageSchema = wholeNumber('Enter the mileage in km, for example 74000.', 0, 2000000);
export const descriptionSchema = z
  .string()
  .trim()
  .max(1000, 'Use at most 1000 characters.')
  .optional();

// Query strings arrive as text, so the numbers are converted. Proposal: 12 cars a page by default.
export const pagingSchema = z.object({
  page: z.coerce.number().int().min(1, 'The page starts at 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Show at least 1 item a page.')
    .max(50, 'Show at most 50 items a page.')
    .default(12),
});

// Stored in lower case, so one address can never make two accounts. 254 is the e-mail standard's maximum.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Enter an e-mail address of at most 254 characters.')
  .pipe(z.email('Enter a valid e-mail address, for example ali@example.com.'));

// A Pakistani mobile number: 03, then 9 digits. The dash in 0300-1234567 is removed before saving.
export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace('-', ''))
  .pipe(z.string().regex(/^03\d{9}$/, 'Enter a mobile number, for example 0300-1234567.'));

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Enter your name.')
  .max(100, 'Use at most 100 characters for your name.');

// A filter that is empty is the same as no filter.
export function optionalFilter(schema) {
  return z.preprocess(emptyToUndefined, schema.optional());
}

// An empty box in a form means the value is taken away, so it is saved as null.
function emptyToNull(value) {
  if (value === '') return null;
  return value;
}

export const engineSchema = wholeNumber('Enter the engine size in cc, for example 1300.', 1, 10000);
export const bodyTypeSchema = z.enum(BODY_TYPES, { error: 'Choose a body type from the list.' });
export const variantSchema = z.string().trim().max(50, 'Use at most 50 characters.');

// Details of a car that may be left empty (S10).
export const optionalCarDetails = {
  variant: z.preprocess(emptyToNull, variantSchema.nullish()),
  bodyType: z.preprocess(emptyToNull, bodyTypeSchema.nullish()),
  engineCc: z.preprocess(emptyToNull, engineSchema.nullish()),
};

// Registration and chassis numbers are saved in one form (upper case, no spaces at the ends),
// so "lea-123" and "LEA-123" count as the same car (a common mistake in the book).
export function upperCaseText(min, max, message) {
  return z.string().trim().toUpperCase().min(min, message).max(max, message);
}
