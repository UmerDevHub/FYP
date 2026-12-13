import { INSPECTION_RESULT } from './constants.js';

// How an inspection becomes a rating. The website and the PDF both count with this file, so the
// two always show the same numbers.

// A fault that can wait still counts for half. An urgent fault counts for nothing.
const POINTS = {
  [INSPECTION_RESULT.GOOD]: 1,
  [INSPECTION_RESULT.FAIR]: 0.5,
  [INSPECTION_RESULT.POOR]: 0,
};

const DEFAULT_WORDS = {
  [INSPECTION_RESULT.GOOD]: 'OK',
  [INSPECTION_RESULT.FAIR]: 'Minor issue',
  [INSPECTION_RESULT.POOR]: 'Needs repair',
  [INSPECTION_RESULT.NOT_APPLICABLE]: 'Not applicable',
};

// The words a report shows for an answer, such as "No leakage". Checks without their own words
// (older ones, or one the admin added) use the simple ones.
export function describeResult(item) {
  const ownWords = {
    [INSPECTION_RESULT.GOOD]: item.goodLabel,
    [INSPECTION_RESULT.FAIR]: item.fairLabel,
    [INSPECTION_RESULT.POOR]: item.poorLabel,
  };
  return ownWords[item.result] ?? DEFAULT_WORDS[item.result] ?? 'No answer';
}

// 0 to 100, or null when nothing in the list could be checked.
export function getPercent(results) {
  let points = 0;
  let count = 0;

  for (const item of results) {
    if (item.result in POINTS) {
      points += POINTS[item.result];
      count += 1;
    }
  }

  return count === 0 ? null : Math.round((points / count) * 100);
}

// The report's sections in order: [{ name, percent, results, groups: [{ name, results }] }]
export function makeSections(results) {
  const sections = new Map();

  for (const item of results) {
    if (!sections.has(item.category)) {
      sections.set(item.category, { name: item.category, results: [], groups: new Map() });
    }
    const section = sections.get(item.category);
    const groupName = item.groupName ?? '';

    if (!section.groups.has(groupName)) {
      section.groups.set(groupName, { name: groupName, results: [] });
    }
    section.results.push(item);
    section.groups.get(groupName).results.push(item);
  }

  return [...sections.values()].map((section) => ({
    ...section,
    percent: getPercent(section.results),
    groups: [...section.groups.values()],
  }));
}

// The overall rating out of 10: every section weighs the same. null when nothing was checked.
export function getRating(results) {
  const percents = makeSections(results)
    .map((section) => section.percent)
    .filter((percent) => percent !== null);

  if (percents.length === 0) return null;

  let total = 0;
  for (const percent of percents) total += percent;
  return Math.round(total / percents.length) / 10;
}
