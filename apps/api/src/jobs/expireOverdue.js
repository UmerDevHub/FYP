import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { db } from '../config/db.js';
import { changeStatus } from '../lib/changeStatus.js';
import { isRequestExpired } from '../lib/isRequestExpired.js';
import { notify } from '../lib/notify.js';
import { findAcceptedSellRequests } from '../modules/sell-requests/sellRequests.repository.js';

async function expireRequest(sellRequest) {
  // No user: the system does this. changeStatus writes the audit row.
  await db.transaction((trx) =>
    changeStatus(trx, {
      recordType: 'sellRequest',
      id: sellRequest.id,
      toStatus: SELL_REQUEST_STATUS.EXPIRED,
      userId: null,
    }),
  );
}

async function tellCustomer(sellRequest) {
  const car = `${sellRequest.year} ${sellRequest.make} ${sellRequest.model}`;
  await notify({
    user: { id: sellRequest.customerId, email: sellRequest.customerEmail },
    title: 'Sell request expired',
    message: `Your request for the ${car} expired because the car did not arrive at ${sellRequest.branchName} in time. Send a new request if you still want to sell.`,
    link: '/my-requests',
    isEmailNeeded: true,
  });
}

// FR-NT-04. A second run finds nothing, because an expired request is not Accepted any more.
// A problem with one request (or its e-mail) never stops the others (NFR-RL-02).
export async function expireOverdue(now) {
  let expiredCount = 0;
  for (const sellRequest of await findAcceptedSellRequests()) {
    if (!isRequestExpired(sellRequest.expiresAt, now)) continue;
    try {
      await expireRequest(sellRequest);
      expiredCount = expiredCount + 1;
      await tellCustomer(sellRequest);
    } catch (error) {
      console.error(`Expiry job: problem with sell request ${sellRequest.id}.`, error);
    }
  }
  return expiredCount;
}
