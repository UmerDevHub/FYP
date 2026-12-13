// "status_change" and "sellRequest" become "status change" and "sell request".
export function toWords(name) {
  const spaced = name.replaceAll('_', ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.toLowerCase();
}
