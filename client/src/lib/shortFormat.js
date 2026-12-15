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

export function shortDate(value) {
  return shortDateFormat.format(new Date(value));
}

export function shortDateTime(value) {
  return shortTimeFormat.format(new Date(value));
}

export function sentence(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function shortRupees(value) {
  if (value >= 10000000) return `Rs ${(value / 10000000).toFixed(2)} Cr`;
  return `Rs ${(value / 100000).toFixed(1)} lakh`;
}
