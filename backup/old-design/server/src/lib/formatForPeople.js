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
