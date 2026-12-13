// How the screens show money, dates and mileage. Every screen uses these three; none formats on its own.

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

// A-04: times are shown in the Pakistan time zone.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Karachi',
});

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Karachi',
});

function isEmpty(value) {
  return value === null || value === undefined || value === '';
}

// Money arrives from the API as text ("5400000.00"); it is only turned into a number to show it.
export function formatPrice(value) {
  if (isEmpty(value)) return '';
  return `Rs ${numberFormat.format(Number(value))}`;
}

// The customer website writes prices with the currency code: "PKR 4,450,000".
export function formatPkr(value) {
  if (isEmpty(value)) return '';
  return `PKR ${numberFormat.format(Number(value))}`;
}

// And large prices the way people say them: "PKR 44.5 lacs", "PKR 1.25 crore".
export function formatPkrShort(value) {
  if (isEmpty(value)) return '';
  const amount = Number(value);
  const twoPlaces = (number) => Number(number.toFixed(2)).toString();
  if (amount >= 10000000) return `PKR ${twoPlaces(amount / 10000000)} crore`;
  if (amount >= 100000) return `PKR ${twoPlaces(amount / 100000)} lacs`;
  return formatPkr(amount);
}

// Like formatPrice, but keeps the paisa, for repair costs: "Rs 15,000.50".
const amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 });

export function formatAmount(value) {
  if (isEmpty(value)) return '';
  return `Rs ${amountFormat.format(Number(value))}`;
}

export function formatDate(value) {
  if (isEmpty(value)) return '';
  return dateFormat.format(new Date(value));
}

export function formatMileage(value) {
  if (isEmpty(value)) return '';
  return `${numberFormat.format(Number(value))} km`;
}

// For things that happen at a moment, such as a notification: "14 March 2027 at 1:30 am".
export function formatDateTime(value) {
  if (isEmpty(value)) return '';
  return dateTimeFormat.format(new Date(value));
}

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Karachi',
});

// Only the time, for a list already grouped by day: "1:30 am".
export function formatTime(value) {
  if (isEmpty(value)) return '';
  return timeFormat.format(new Date(value));
}
