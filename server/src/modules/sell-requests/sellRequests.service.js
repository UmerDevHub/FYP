import { ROLE, SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { notify } from '../../lib/notify.js';

const SELL_REQUEST_COLUMNS = [
  'sellRequests.id',
  'sellRequests.customerId',
  'sellRequests.branchId',
  'sellRequests.make',
  'sellRequests.model',
  'sellRequests.year',
  'sellRequests.mileageKm',
  'sellRequests.expectedPrice',
  'sellRequests.description',
  'sellRequests.status',
  'sellRequests.decisionReason',
  'sellRequests.createdAt',
  'branches.name as branchName',
  'users.name as customerName',
  'users.phone as customerPhone',
  'users.email as customerEmail',
];

function selectSellRequests() {
  return db('sellRequests')
    .join('branches', 'branches.id', 'sellRequests.branchId')
    .join('users', 'users.id', 'sellRequests.customerId')
    .select(SELL_REQUEST_COLUMNS);
}

export function findSellRequestById(id) {
  return selectSellRequests().where('sellRequests.id', id).first();
}

export function findBranchManagers(branchId) {
  return db('users')
    .select(['id', 'email'])
    .where({ role: ROLE.BRANCH_MANAGER, branchId: branchId, isActive: true });
}

function describeCar(sellRequest) {
  return `${sellRequest.year} ${sellRequest.make} ${sellRequest.model}`;
}

export async function createSellRequest(customerId, form) {
  const branch = await db('branches')
    .select(['id', 'name'])
    .where({ id: form.branchId, isActive: true })
    .first();

  if (!branch) {
    throw new ApiError(400, 'Choose a branch from the list.');
  }

  const sellRequestId = await db.transaction(async (trx) => {
    const [saved] = await trx('sellRequests')
      .insert({ ...form, customerId: customerId })
      .returning(['id']);

    await logActivity(trx, {
      userId: customerId,
      action: 'sell_request_sent',
      entityType: 'sellRequest',
      entityId: saved.id,
    });

    return saved.id;
  });

  const sellRequest = await findSellRequestById(sellRequestId);
  const managers = await findBranchManagers(sellRequest.branchId);

  for (const manager of managers) {
    await notify({
      user: manager,
      title: 'New sell request',
      message: `${sellRequest.customerName} wants to sell a ${describeCar(sellRequest)} at ${branch.name}.`,
      link: '/staff/sell-requests',
      isEmailNeeded: true,
    });
  }

  return sellRequest;
}

export function listMySellRequests(customerId) {
  return selectSellRequests()
    .where('sellRequests.customerId', customerId)
    .orderBy('sellRequests.createdAt', 'desc');
}

export function listBranchSellRequests(user, status) {
  const query = selectSellRequests().where('sellRequests.branchId', user.branchId);

  if (status) {
    query.where('sellRequests.status', status);
  }

  return query.orderBy('sellRequests.createdAt', 'desc');
}

export async function getSellRequest(user, sellRequestId) {
  const sellRequest = await findSellRequestById(sellRequestId);

  if (!sellRequest) {
    throw new ApiError(404, 'This sell request does not exist.');
  }

  if (user.role === ROLE.CUSTOMER) {
    if (sellRequest.customerId !== user.id) {
      throw new ApiError(404, 'This sell request does not exist.');
    }
    return sellRequest;
  }

  assertBranchAccess(user, sellRequest.branchId);
  return sellRequest;
}

export async function getSellRequestWithTimeline(user, sellRequestId) {
  const sellRequest = await getSellRequest(user, sellRequestId);
  const timeline = [
    { status: SELL_REQUEST_STATUS.PENDING, createdAt: sellRequest.createdAt },
  ];

  const logRows = await db('activityLogs')
    .select(['id', 'newValue', 'createdAt'])
    .where({ entityType: 'sellRequest', entityId: sellRequestId, action: 'status_change' })
    .orderBy('id');

  for (const row of logRows) {
    timeline.push({ status: row.newValue.status, createdAt: row.createdAt });
  }

  return { ...sellRequest, timeline: timeline };
}

export async function acceptSellRequest(manager, sellRequestId, now = Date.now()) {
  const sellRequest = await getSellRequest(manager, sellRequestId);

  await db.transaction((trx) => {
    return changeStatus(trx, {
      recordType: 'sellRequest',
      id: sellRequestId,
      toStatus: SELL_REQUEST_STATUS.ACCEPTED,
      userId: manager.id,
      changes: { decidedBy: manager.id, decidedAt: new Date(now) },
    });
  });

  await notify({
    user: { id: sellRequest.customerId, email: sellRequest.customerEmail },
    title: 'Sell request accepted',
    message: `${sellRequest.branchName} accepted your request for the ${describeCar(sellRequest)}. Please bring the car to the branch.`,
    link: '/my-requests',
    isEmailNeeded: true,
  });

  return findSellRequestById(sellRequestId);
}

export async function rejectSellRequest(manager, sellRequestId, reason, now = Date.now()) {
  const sellRequest = await getSellRequest(manager, sellRequestId);

  await db.transaction((trx) => {
    return changeStatus(trx, {
      recordType: 'sellRequest',
      id: sellRequestId,
      toStatus: SELL_REQUEST_STATUS.REJECTED,
      userId: manager.id,
      note: reason,
      changes: {
        decidedBy: manager.id,
        decidedAt: new Date(now),
        decisionReason: reason,
      },
    });
  });

  await notify({
    user: { id: sellRequest.customerId, email: sellRequest.customerEmail },
    title: 'Sell request not accepted',
    message: `${sellRequest.branchName} could not accept your request for the ${describeCar(sellRequest)}. Reason: ${reason}`,
    link: '/my-requests',
    isEmailNeeded: true,
  });

  return findSellRequestById(sellRequestId);
}
