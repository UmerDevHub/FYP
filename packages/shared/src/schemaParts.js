// Small parts that several schemas use.
import { z } from 'zod';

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
