const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Karachi',
});

export function formatDateForPeople(date) {
  return dateFormat.format(new Date(date));
}

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Karachi',
});

export function formatDateTimeForPeople(date) {
  return dateTimeFormat.format(new Date(date)).replace(',', ' at');
}

// "petrol" becomes "Petrol", "cng" becomes "CNG"
export function carWord(word) {
  if (!word) return 'Not recorded';
  if (word === 'cng') return 'CNG';
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// Keeps the first and the last characters: "LEA-19-4521" becomes "LE*******21"
export function maskNumber(value) {
  if (!value) return 'Not recorded';
  if (value.length <= 4) return '*'.repeat(value.length);
  return `${value.slice(0, 2)}${'*'.repeat(value.length - 4)}${value.slice(-2)}`;
}
