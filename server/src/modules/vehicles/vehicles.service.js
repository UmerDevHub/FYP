import { getAgeingGroup } from '@v360/shared/ageing';
import { SELL_REQUEST_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { getAcquisitionTerms } from '../../lib/acquisitionTerms.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { addVehicleHistory, changeStatus } from '../../lib/changeStatus.js';
import { notify } from '../../lib/notify.js';
import { insertAcquisition, setAcquisitionApprover } from '../inspections/inspections.service.js';
import { findSellRequestById } from '../sell-requests/sellRequests.service.js';

const ONE_DAY = 24 * 60 * 60 * 1000;
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' });

export function findVehicleById(vehicleId) {
  return db('vehicles').where({ id: vehicleId, isDeleted: false }).first();
}

export function findVehiclePhotos(vehicleId) {
  return db('vehiclePhotos')
    .select(['id', 'filePath', 'isCover'])
    .where({ vehicleId: vehicleId })
    .orderBy(['sortOrder', 'id']);
}

export async function loadVehicle(user, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);

  if (!vehicle) {
    throw new ApiError(404, 'This car does not exist.');
  }

  assertBranchAccess(user, vehicle.branchId);
  return vehicle;
}

export async function getVehicleForStaff(user, vehicleId) {
  const vehicle = await loadVehicle(user, vehicleId);
  const photos = await findVehiclePhotos(vehicleId);
  return { ...vehicle, photos: photos };
}

export async function savePriceChange(trx, { vehicleId, oldPrice, newPrice, reason, userId }) {
  await trx('priceChanges').insert({
    vehicleId: vehicleId,
    oldPrice: oldPrice,
    newPrice: newPrice,
    reason: reason,
    changedBy: userId,
  });

  await logActivity(trx, {
    userId: userId,
    action: 'selling_price_changed',
    entityType: 'vehicle',
    entityId: vehicleId,
    oldValue: { sellingPrice: oldPrice },
    newValue: { sellingPrice: newPrice },
  });
}

export async function notifySellerCarListed(vehicleId) {
  const seller = await db('vehicles')
    .join('sellRequests', 'sellRequests.id', 'vehicles.sellRequestId')
    .join('users', 'users.id', 'sellRequests.customerId')
    .select(['users.id', 'users.email', 'vehicles.make', 'vehicles.model', 'vehicles.year'])
    .where('vehicles.id', vehicleId)
    .first();

  if (!seller) {
    return;
  }

  await notify({
    user: seller,
    title: 'Your car is listed',
    message: `The ${seller.year} ${seller.make} ${seller.model} you sold is now listed for sale.`,
    isEmailNeeded: true,
  });
}

async function checkSellRequestCanArrive(staff, sellRequestId) {
  const sellRequest = await findSellRequestById(sellRequestId);

  if (!sellRequest) {
    throw new ApiError(404, 'This sell request does not exist.');
  }

  assertBranchAccess(staff, sellRequest.branchId);

  if (sellRequest.status !== SELL_REQUEST_STATUS.ACCEPTED) {
    throw new ApiError(
      409,
      `Only an accepted sell request can arrive. This one is ${sellRequest.status}.`,
    );
  }
}

export async function recordArrival(staff, form, now = Date.now()) {
  if (form.sellRequestId) {
    await checkSellRequestCanArrive(staff, form.sellRequestId);
  }

  let sellRequestId = null;
  if (form.sellRequestId) {
    sellRequestId = form.sellRequestId;
  }

  let arrivalNote = 'Walk-in arrival';
  if (form.sellRequestId) {
    arrivalNote = 'Arrived from a sell request';
  }

  return db.transaction(async (trx) => {
    if (form.sellRequestId) {
      await changeStatus(trx, {
        recordType: 'sellRequest',
        id: form.sellRequestId,
        toStatus: SELL_REQUEST_STATUS.COMPLETED,
        userId: staff.id,
      });
    }

    const [vehicle] = await trx('vehicles')
      .insert({
        ...form,
        sellRequestId: sellRequestId,
        branchId: staff.branchId,
        status: VEHICLE_STATUS.RECEIVED,
        receivedAt: new Date(now),
      })
      .returning('*');

    await addVehicleHistory(trx, {
      vehicleId: vehicle.id,
      fromStatus: null,
      toStatus: VEHICLE_STATUS.RECEIVED,
      userId: staff.id,
      note: arrivalNote,
    });

    await logActivity(trx, {
      userId: staff.id,
      action: 'vehicle_arrived',
      entityType: 'vehicle',
      entityId: vehicle.id,
    });

    return vehicle;
  });
}

// When the car got the status it has now: the newest history row with that status.
function selectStatusSince() {
  return db('vehicleStatusHistory')
    .max('createdAt')
    .whereRaw('vehicle_id = vehicles.id AND to_status = vehicles.status')
    .as('statusSince');
}

// Adds the days in stock, the days in the status and the ageing group. Calculated every time.
function addAgeing(vehicle, now) {
  const { statusSince, ...car } = vehicle;
  const daysInStock = countDaysInStock(car.receivedAt, now);
  return {
    ...car,
    daysInStock: daysInStock,
    daysInStatus: countDaysInStock(statusSince ?? car.receivedAt, now),
    ageingGroup: getAgeingGroup(daysInStock),
  };
}

export async function listBranchVehicles(user, status, now = Date.now()) {
  const query = db('vehicles')
    .select([
      'id',
      'branchId',
      'make',
      'model',
      'year',
      'mileageKm',
      'colour',
      'registrationNo',
      'status',
      'isExistingStock',
      'sellingPrice',
      'receivedAt',
      selectStatusSince(),
    ])
    .where({ branchId: user.branchId, isDeleted: false });

  if (status) {
    query.where({ status: status });
  }

  const vehicles = await query.orderBy('receivedAt', 'desc');
  return vehicles.map((vehicle) => addAgeing(vehicle, now));
}

export async function editVehicle(staff, vehicleId, changes) {
  await loadVehicle(staff, vehicleId);

  await db('vehicles')
    .where({ id: vehicleId })
    .update({ ...changes, updatedAt: db.fn.now() });

  await logActivity(db, {
    userId: staff.id,
    action: 'listing_edited',
    entityType: 'vehicle',
    entityId: vehicleId,
    newValue: changes,
  });

  return getVehicleForStaff(staff, vehicleId);
}

export async function deleteVehicle(staff, vehicleId) {
  const vehicle = await loadVehicle(staff, vehicleId);

  await db.transaction(async (trx) => {
    await trx('vehicles')
      .where({ id: vehicleId })
      .update({ isDeleted: true, deletedAt: trx.fn.now(), deletedBy: staff.id });

    await addVehicleHistory(trx, {
      vehicleId: vehicleId,
      fromStatus: vehicle.status,
      toStatus: vehicle.status,
      userId: staff.id,
      note: 'Listing deleted',
    });

    await logActivity(trx, {
      userId: staff.id,
      action: 'listing_deleted',
      entityType: 'vehicle',
      entityId: vehicleId,
    });
  });
}

export async function changePrice(manager, vehicleId, form) {
  await loadVehicle(manager, vehicleId);

  await db.transaction(async (trx) => {
    const vehicle = await trx('vehicles').where({ id: vehicleId }).forUpdate().first();

    if (vehicle.status !== VEHICLE_STATUS.READY_FOR_SALE) {
      throw new ApiError(409, 'Only the price of a car that is ready for sale can be changed.');
    }

    await trx('vehicles')
      .where({ id: vehicleId })
      .update({ sellingPrice: form.newPrice, updatedAt: trx.fn.now() });

    await savePriceChange(trx, {
      vehicleId: vehicleId,
      oldPrice: vehicle.sellingPrice,
      newPrice: form.newPrice,
      reason: form.reason,
      userId: manager.id,
    });
  });

  return getVehicleForStaff(manager, vehicleId);
}

function countDaysInStock(receivedAt, now) {
  const firstDay = new Date(dayFormat.format(receivedAt));
  const today = new Date(dayFormat.format(now));
  return (today - firstDay) / ONE_DAY;
}

export async function listStock(filters, now = Date.now()) {
  const query = db('vehicles')
    .join('branches', 'branches.id', 'vehicles.branchId')
    .where('vehicles.isDeleted', false)
    .select([
      'vehicles.id',
      'vehicles.registrationNo',
      'vehicles.make',
      'vehicles.model',
      'vehicles.year',
      'vehicles.status',
      'vehicles.receivedAt',
      'vehicles.branchId',
      'branches.name as branchName',
      'branches.city as branchCity',
      selectStatusSince(),
    ]);

  if (filters.branchId) {
    query.where('vehicles.branchId', filters.branchId);
  }

  if (filters.status) {
    query.where('vehicles.status', filters.status);
  }

  if (filters.make) {
    query.whereILike('vehicles.make', `%${filters.make}%`);
  }

  const vehicles = await query.orderBy('vehicles.receivedAt', 'asc');
  return vehicles.map((vehicle) => addAgeing(vehicle, now));
}

export async function recordExistingStock(staff, form) {
  const { arrivedOn, acquisitionType, purchasePrice, commissionPercent, ...car } = form;

  return db.transaction(async (trx) => {
    const [vehicle] = await trx('vehicles')
      .insert({
        ...car,
        branchId: staff.branchId,
        status: VEHICLE_STATUS.RECEIVED,
        isExistingStock: true,
        receivedAt: arrivedOn,
      })
      .returning('*');

    await insertAcquisition(trx, {
      vehicleId: vehicle.id,
      type: acquisitionType,
      ...getAcquisitionTerms({ acquisitionType, purchasePrice, commissionPercent }),
    });

    await addVehicleHistory(trx, {
      vehicleId: vehicle.id,
      fromStatus: null,
      toStatus: VEHICLE_STATUS.RECEIVED,
      userId: staff.id,
      note: 'Existing stock recorded',
    });

    await logActivity(trx, {
      userId: staff.id,
      action: 'existing_stock_recorded',
      entityType: 'vehicle',
      entityId: vehicle.id,
    });

    return vehicle;
  });
}

export async function confirmExistingStock(manager, vehicleId, form) {
  const vehicle = await loadVehicle(manager, vehicleId);

  if (!vehicle.isExistingStock || vehicle.status !== VEHICLE_STATUS.RECEIVED) {
    throw new ApiError(409, 'Only existing stock that is Received can be confirmed.');
  }

  await db.transaction(async (trx) => {
    await setAcquisitionApprover(trx, vehicleId, manager.id);

    await changeStatus(trx, {
      recordType: 'vehicle',
      id: vehicleId,
      toStatus: VEHICLE_STATUS.READY_FOR_SALE,
      userId: manager.id,
      note: 'Existing stock confirmed',
      changes: { sellingPrice: form.sellingPrice, listedAt: trx.fn.now() },
    });

    await savePriceChange(trx, {
      vehicleId: vehicleId,
      oldPrice: null,
      newPrice: form.sellingPrice,
      reason: 'Price set when the existing stock was confirmed',
      userId: manager.id,
    });
  });

  return getVehicleForStaff(manager, vehicleId);
}
