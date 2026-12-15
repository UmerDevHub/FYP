import { BODY_TYPES, FUEL_TYPES, TRANSMISSIONS } from '@v360/shared/constants';

const LABELS = { cng: 'CNG', suv: 'SUV' };

function makeOptions(words, firstLabel) {
  const options = [{ value: '', label: firstLabel }];
  for (const word of words) {
    options.push({ value: word, label: carWord(word) });
  }
  return options;
}

// Model years for a form, the newest first (next year's models are on sale already)
const THIS_YEAR = new Date().getFullYear();
export const MODEL_YEARS = Array.from(
  { length: THIS_YEAR - 1980 + 2 },
  (_, place) => THIS_YEAR + 1 - place,
);

export const FUEL_OPTIONS = makeOptions(FUEL_TYPES, 'Choose the fuel type');
export const TRANSMISSION_OPTIONS = makeOptions(TRANSMISSIONS, 'Choose the transmission');
export const BODY_OPTIONS = makeOptions(BODY_TYPES, 'Not known');
export const BODY_FILTER_OPTIONS = makeOptions(BODY_TYPES, 'Any body type');

export function carWord(word) {
  if (!word) return '';
  return LABELS[word] ?? word.charAt(0).toUpperCase() + word.slice(1);
}
