import { BODY_TYPES, FUEL_TYPES, TRANSMISSIONS } from '@v360/shared/constants';

const LABELS = { cng: 'CNG', suv: 'SUV' };

// The choices of a Select, starting with an empty one that asks the person to choose.
function makeOptions(words, firstLabel) {
  const options = [{ value: '', label: firstLabel }];
  for (const word of words) {
    let label = word.charAt(0).toUpperCase() + word.slice(1);
    if (LABELS[word]) {
      label = LABELS[word];
    }
    options.push({ value: word, label });
  }
  return options;
}

export const FUEL_FILTER_OPTIONS = makeOptions(FUEL_TYPES, 'Any fuel');
export const FUEL_OPTIONS = makeOptions(FUEL_TYPES, 'Choose the fuel type');
export const TRANSMISSION_OPTIONS = makeOptions(TRANSMISSIONS, 'Choose the transmission');
export const TRANSMISSION_FILTER_OPTIONS = makeOptions(TRANSMISSIONS, 'Any transmission');
export const BODY_OPTIONS = makeOptions(BODY_TYPES, 'Not known');
export const BODY_FILTER_OPTIONS = makeOptions(BODY_TYPES, 'Any body type');

// A fuel or transmission as it is shown: "petrol" becomes "Petrol", "cng" becomes "CNG".
export function carWord(word) {
  if (!word) return '';
  return LABELS[word] ?? word.charAt(0).toUpperCase() + word.slice(1);
}
