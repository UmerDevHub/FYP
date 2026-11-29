// A-03: an accepted request is expired when its time is reached (now equal to or after expiresAt).
// The arrival check and the expiry job both ask this one function. now is a number (Date.now()).
export function isRequestExpired(expiresAt, now) {
  return now >= new Date(expiresAt).getTime();
}
