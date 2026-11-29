import { FUEL_TYPES, TRANSMISSIONS } from '@v360/shared/constants';

const LABELS = { cng: 'CNG' };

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
