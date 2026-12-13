import { INSPECTION_STATUS, LIMITS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { deletePhoto, savePhoto } from '../../lib/files.js';
import { notify } from '../../lib/notify.js';
import { findBranchManagers } from '../sell-requests/sellRequests.service.js';
import {
  findChecklistItems,
  findResults,
  getInspection,
  insertEvent,
  loadInspection,
} from './inspections.service.js';

async function loadEditableInspection(staff, inspectionId) {
  const inspection = await loadInspection(staff, inspectionId);

  if (inspection.inspectorId !== staff.id) {
    throw new ApiError(403, 'Only the inspector of this inspection can change it.');
  }

  const isEditable =
    inspection.status === INSPECTION_STATUS.DRAFT ||
    inspection.status === INSPECTION_STATUS.RETURNED;

  if (!isEditable) {
    throw new ApiError(409, 'This inspection is submitted and cannot be changed.');
  }

  return inspection;
}

export async function saveDraft(staff, inspectionId, form) {
  await loadEditableInspection(staff, inspectionId);

  let mileageKm = null;
  if (form.mileageKm !== undefined) {
    mileageKm = form.mileageKm;
  }

  let documentNotes = null;
  if (form.documentNotes !== undefined) {
    documentNotes = form.documentNotes;
  }

  let damageNotes = null;
  if (form.damageNotes !== undefined) {
    damageNotes = form.damageNotes;
  }

  await db.transaction(async (trx) => {
    await trx('inspections')
      .where({ id: inspectionId })
      .update({
        mileageKm: mileageKm,
        documentsVerified: form.documentsVerified,
        documentNotes: documentNotes,
        damageNotes: damageNotes,
        updatedAt: trx.fn.now(),
      });

    // Replace all saved answers with the latest list
    await trx('inspectionResults').where({ inspectionId: inspectionId }).delete();

    if (form.results.length > 0) {
      const rows = [];
      for (const result of form.results) {
        rows.push({ ...result, inspectionId: inspectionId });
      }
      await trx('inspectionResults').insert(rows);
    }
  });

  return getInspection(staff, inspectionId);
}

export async function addPhoto(staff, inspectionId, file, caption) {
  await loadEditableInspection(staff, inspectionId);
  const fileName = await savePhoto(file.buffer);

  let photoCaption = null;
  if (caption !== undefined) {
    photoCaption = caption;
  }

  try {
    await db('inspectionPhotos').insert({
      inspectionId: inspectionId,
      filePath: fileName,
      caption: photoCaption,
    });
  } catch (error) {
    await deletePhoto(fileName);
    throw error;
  }

  return getInspection(staff, inspectionId);
}

async function findMissingParts(inspection) {
  const missing = [];
  const checklist = await findChecklistItems();
  const results = await findResults(inspection.id);

  const answeredIds = new Set();
  for (const result of results) {
    answeredIds.add(result.checklistItemId);
  }

  let unansweredCount = 0;
  for (const item of checklist) {
    if (!answeredIds.has(item.id)) {
      unansweredCount += 1;
    }
  }

  if (unansweredCount > 0) {
    missing.push(`${unansweredCount} checklist items have no answer.`);
  }

  if (inspection.mileageKm === null) {
    missing.push('Enter the mileage.');
  }

  const [photoRow] = await db('inspectionPhotos')
    .where({ inspectionId: inspection.id })
    .count('id as total');
  const photoCount = Number(photoRow.total);

  if (photoCount < LIMITS.MIN_INSPECTION_PHOTOS) {
    missing.push(`Add at least ${LIMITS.MIN_INSPECTION_PHOTOS} photos (now ${photoCount}).`);
  }

  return missing;
}

export async function submitInspection(staff, inspectionId) {
  const inspection = await loadEditableInspection(staff, inspectionId);
  const missing = await findMissingParts(inspection);

  if (missing.length > 0) {
    throw new ApiError(400, 'The inspection is not complete yet.', { missing: missing });
  }

  await db.transaction(async (trx) => {
    await changeStatus(trx, {
      recordType: 'inspection',
      id: inspectionId,
      toStatus: INSPECTION_STATUS.SUBMITTED,
      userId: staff.id,
      changes: { submittedAt: trx.fn.now() },
    });

    await insertEvent(trx, {
      inspectionId: inspectionId,
      action: INSPECTION_STATUS.SUBMITTED,
      userId: staff.id,
    });
  });

  const managers = await findBranchManagers(inspection.branchId);
  for (const manager of managers) {
    await notify({
      user: manager,
      title: 'Inspection submitted',
      message: `${inspection.inspectorName} submitted the inspection of the ${inspection.year} ${inspection.make} ${inspection.model}.`,
      link: `/staff/inspections/${inspectionId}`,
    });
  }

  return getInspection(staff, inspectionId);
}
