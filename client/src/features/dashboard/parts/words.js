// Short words and dates for the small dashboard lists.

const shortDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Karachi',
});

const shortTimeFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Karachi',
});

// "12 Dec 2026"
export function shortDate(value) {
  return shortDateFormat.format(new Date(value));
}

// "Sat 12 Dec, 10:00 am"
export function shortDateTime(value) {
  return shortTimeFormat.format(new Date(value));
}

// "status change" becomes "Status change".
export function sentence(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "Rs 2.17 Cr" or "Rs 45.0 lakh": a large price in few characters.
export function shortRupees(value) {
  if (value >= 10000000) return `Rs ${(value / 10000000).toFixed(2)} Cr`;
  return `Rs ${(value / 100000).toFixed(1)} lakh`;
}
