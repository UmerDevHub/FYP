import { ACQUISITION_TYPE, INSPECTION_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { logActivity } from '../../lib/activityLog.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { notify } from '../../lib/notify.js';
import { notifySellerCarListed } from '../vehicles/vehicles.service.js';
import { insertAcquisition, insertEvent } from './inspections.repository.js';
import { getInspection, loadInspection } from './inspections.service.js';

// The manager's decision on a submitted inspection (FR-BM-02). loadInspection checks the branch;
// changeStatus locks the inspection row and refuses anything that is not Submitted.

function describeCar(inspection) {
  return `${inspection.year} ${inspection.make} ${inspection.model}`;
}

// Saves the decision on the inspection and writes it in the inspection history (FR-IN-08).
async function decideInspection(trx, manager, inspectionId, toStatus, remarks) {
  await changeStatus(trx, {
    recordType: 'inspection',
    id: inspectionId,
    toStatus,
    userId: manager.id,
    note: remarks,
    changes: { reviewedBy: manager.id, reviewedAt: trx.fn.now(), reviewRemarks: remarks },
  });
  await insertEvent(trx, { inspectionId, action: toStatus, userId: manager.id, remarks });
}

// Only the term that belongs to the chosen type is saved. A value left in the other box is ignored.
function getAcquisitionTerms(form) {
  if (form.acquisitionType === ACQUISITION_TYPE.PURCHASE) {
    return { purchasePrice: form.purchasePrice, commissionPercent: null };
  }
  return { purchasePrice: null, commissionPercent: form.commissionPercent };
}

// FR-BM-03, FR-AC-04 and A-20. One transaction: the inspection is approved, the acquisition is
// saved, and the car becomes Ready for sale, or Reconditioning when it needs repairs first.
export async function approveInspection(manager, inspectionId, form) {
  const inspection = await loadInspection(manager, inspectionId);
  let vehicleStatus = VEHICLE_STATUS.READY_FOR_SALE;
  if (form.needsRepairs) {
    vehicleStatus = VEHICLE_STATUS.RECONDITIONING;
  }

  await db.transaction(async (trx) => {
    await decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.APPROVED, null);
    await insertAcquisition(trx, {
      vehicleId: inspection.vehicleId,
      type: form.acquisitionType,
      ...getAcquisitionTerms(form),
      approvedBy: manager.id,
    });
    let listedAt = null;
    if (!form.needsRepairs) {
      listedAt = trx.fn.now();
    }
    await changeStatus(trx, {
      recordType: 'vehicle',
      id: inspection.vehicleId,
      toStatus: vehicleStatus,
      userId: manager.id,
      note: 'Inspection approved',
      changes: { sellingPrice: form.sellingPrice, listedAt },
    });
    // NFR-SC-10: a price change is kept in the activity log.
    await logActivity(trx, {
      userId: manager.id,
      action: 'selling_price_set',
      entityType: 'vehicle',
      entityId: inspection.vehicleId,
      newValue: { sellingPrice: form.sellingPrice },
    });
  });

  // Notifications go out after the save (Table 3.1).
  await notify({
    user: { id: inspection.inspectorId },
    title: 'Inspection approved',
    message: `The manager approved your inspection of the ${describeCar(inspection)}.`,
    link: `/staff/inspections/${inspectionId}`,
  });
  if (!form.needsRepairs) {
    await notifySellerCarListed(inspection.vehicleId);
  }
  return getInspection(manager, inspectionId);
}

// FR-BM-02: back to the inspector with remarks. The car stays Under inspection.
export async function returnInspection(manager, inspectionId, remarks) {
  const inspection = await loadInspection(manager, inspectionId);
  await db.transaction((trx) =>
    decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.RETURNED, remarks),
  );
  await notify({
    user: { id: inspection.inspectorId },
    title: 'Inspection returned',
    message: `The manager returned your inspection of the ${describeCar(inspection)}: ${remarks}`,
    link: `/staff/inspections/${inspectionId}`,
  });
  return getInspection(manager, inspectionId);
}

// FR-BM-02 and A-02: the car is refused after the inspection, with a reason.
export async function rejectInspection(manager, inspectionId, reason) {
  const inspection = await loadInspection(manager, inspectionId);
  await db.transaction(async (trx) => {
    await decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.REJECTED, reason);
    await changeStatus(trx, {
      recordType: 'vehicle',
      id: inspection.vehicleId,
      toStatus: VEHICLE_STATUS.REJECTED,
      userId: manager.id,
      note: reason,
    });
  });
  await notify({
    user: { id: inspection.inspectorId },
    title: 'Car rejected',
    message: `The manager rejected the ${describeCar(inspection)} after your inspection: ${reason}`,
    link: `/staff/inspections/${inspectionId}`,
  });
  return getInspection(manager, inspectionId);
}
