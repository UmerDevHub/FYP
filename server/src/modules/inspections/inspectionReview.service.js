import { INSPECTION_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { getAcquisitionTerms } from '../../lib/acquisitionTerms.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { notify } from '../../lib/notify.js';
import { findAppointmentById } from '../appointments/appointments.service.js';
import { notifySellerCarListed, savePriceChange } from '../vehicles/vehicles.service.js';
import {
  getInspection,
  insertAcquisition,
  insertEvent,
  loadInspection,
  setAcquisitionApprover,
} from './inspections.service.js';

function describeCar(inspection) {
  return `${inspection.year} ${inspection.make} ${inspection.model}`;
}

async function decideInspection(trx, manager, inspectionId, toStatus, remarks) {
  await changeStatus(trx, {
    recordType: 'inspection',
    id: inspectionId,
    toStatus: toStatus,
    userId: manager.id,
    note: remarks,
    changes: {
      reviewedBy: manager.id,
      reviewedAt: trx.fn.now(),
      reviewRemarks: remarks,
    },
  });

  await insertEvent(trx, {
    inspectionId: inspectionId,
    action: toStatus,
    userId: manager.id,
    remarks: remarks,
  });
}

export async function approveInspection(manager, inspectionId, form) {
  const inspection = await loadInspection(manager, inspectionId);

  if (inspection.appointmentId) {
    throw new ApiError(
      409,
      "This is the inspection of a customer's own car. Approve it as an own-car report.",
    );
  }

  if (inspection.isExistingStock) {
    throw new ApiError(409, 'This is existing stock. Approve it as existing stock.');
  }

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
      changes: { sellingPrice: form.sellingPrice, listedAt: listedAt },
    });

    await savePriceChange(trx, {
      vehicleId: inspection.vehicleId,
      oldPrice: null,
      newPrice: form.sellingPrice,
      reason: 'Price set at the approval',
      userId: manager.id,
    });
  });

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

// Existing stock has its acquisition from the day it was recorded. The approval only sets the
// manager as its approver, and the selling price.
export async function approveExistingStockInspection(manager, inspectionId, form) {
  const inspection = await loadInspection(manager, inspectionId);

  if (inspection.appointmentId || !inspection.isExistingStock) {
    throw new ApiError(409, 'Only the inspection of existing stock is approved this way.');
  }

  let vehicleStatus = VEHICLE_STATUS.READY_FOR_SALE;
  if (form.needsRepairs) {
    vehicleStatus = VEHICLE_STATUS.RECONDITIONING;
  }

  await db.transaction(async (trx) => {
    await decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.APPROVED, null);
    await setAcquisitionApprover(trx, inspection.vehicleId, manager.id);

    let listedAt = null;
    if (!form.needsRepairs) {
      listedAt = trx.fn.now();
    }

    await changeStatus(trx, {
      recordType: 'vehicle',
      id: inspection.vehicleId,
      toStatus: vehicleStatus,
      userId: manager.id,
      note: 'Inspection of existing stock approved',
      changes: { sellingPrice: form.sellingPrice, listedAt: listedAt },
    });

    await savePriceChange(trx, {
      vehicleId: inspection.vehicleId,
      oldPrice: null,
      newPrice: form.sellingPrice,
      reason: 'Price set at the approval',
      userId: manager.id,
    });
  });

  await notify({
    user: { id: inspection.inspectorId },
    title: 'Inspection approved',
    message: `The manager approved your inspection of the ${describeCar(inspection)}.`,
    link: `/staff/inspections/${inspectionId}`,
  });

  return getInspection(manager, inspectionId);
}

export async function approveOwnCarInspection(manager, inspectionId) {
  const inspection = await loadInspection(manager, inspectionId);

  if (!inspection.appointmentId) {
    throw new ApiError(409, "Only the inspection of a customer's own car is approved this way.");
  }

  await db.transaction((trx) => {
    return decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.APPROVED, null);
  });

  await notify({
    user: { id: inspection.inspectorId },
    title: 'Inspection approved',
    message: `The manager approved your inspection of the ${describeCar(inspection)}.`,
    link: `/staff/inspections/${inspectionId}`,
  });

  const appointment = await findAppointmentById(inspection.appointmentId);
  if (appointment.customerId) {
    await notify({
      user: { id: appointment.customerId, email: appointment.customerEmail },
      title: 'Your inspection report is ready',
      message: `The inspection report of your ${describeCar(inspection)} is ready. Open My bookings to read it or download the PDF.`,
      link: '/my-bookings',
      isEmailNeeded: true,
    });
  }

  return getInspection(manager, inspectionId);
}

export async function returnInspection(manager, inspectionId, remarks) {
  const inspection = await loadInspection(manager, inspectionId);

  await db.transaction((trx) => {
    return decideInspection(trx, manager, inspectionId, INSPECTION_STATUS.RETURNED, remarks);
  });

  await notify({
    user: { id: inspection.inspectorId },
    title: 'Inspection returned',
    message: `The manager returned your inspection of the ${describeCar(inspection)}: ${remarks}`,
    link: `/staff/inspections/${inspectionId}`,
  });

  return getInspection(manager, inspectionId);
}

export async function rejectInspection(manager, inspectionId, reason) {
  const inspection = await loadInspection(manager, inspectionId);

  if (inspection.appointmentId) {
    throw new ApiError(
      409,
      'The car of a customer cannot be rejected. Return the inspection with remarks instead.',
    );
  }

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
