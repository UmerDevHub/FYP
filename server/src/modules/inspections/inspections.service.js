import {
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPE,
  INSPECTION_STATUS,
  VEHICLE_STATUS,
} from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { formatDateForPeople } from '../../lib/formatForPeople.js';
import { findAppointmentById } from '../appointments/appointments.service.js';
import { findVehicleById } from '../vehicles/vehicles.service.js';

const INSPECTION_COLUMNS = [
  'inspections.id',
  'inspections.vehicleId',
  'inspections.appointmentId',
  'inspections.inspectorId',
  'inspections.mileageKm',
  'inspections.documentsVerified',
  'inspections.documentNotes',
  'inspections.damageNotes',
  'inspections.status',
  'inspections.submittedAt',
  'inspections.reviewRemarks',
  'inspections.createdAt',
  'users.name as inspectorName',
  db.raw('coalesce(vehicles.branch_id, appointments.branch_id) as branch_id'),
  db.raw('coalesce(vehicles.make, appointments.car_make) as make'),
  db.raw('coalesce(vehicles.model, appointments.car_model) as model'),
  db.raw('coalesce(vehicles.year, appointments.car_year) as year'),
  db.raw('coalesce(vehicles.registration_no, appointments.car_registration_no) as registration_no'),
];

function selectInspections() {
  return db('inspections')
    .leftJoin('vehicles', 'vehicles.id', 'inspections.vehicleId')
    .leftJoin('appointments', 'appointments.id', 'inspections.appointmentId')
    .join('users', 'users.id', 'inspections.inspectorId')
    .select(INSPECTION_COLUMNS);
}

export function findChecklistItems() {
  return db('checklistItems')
    .select(['id', 'category', 'name'])
    .where({ isActive: true })
    .orderBy('sortOrder');
}

export function findInspectionByAppointmentId(appointmentId) {
  return selectInspections().where('inspections.appointmentId', appointmentId).first();
}

export function findResults(inspectionId) {
  return db('inspectionResults')
    .select(['checklistItemId', 'result', 'remarks'])
    .where({ inspectionId: inspectionId });
}

export function findPhotos(inspectionId) {
  return db('inspectionPhotos')
    .select(['id', 'filePath', 'caption'])
    .where({ inspectionId: inspectionId })
    .orderBy('id');
}

export function insertEvent(trx, event) {
  return trx('inspectionEvents').insert(event);
}

export function insertAcquisition(trx, acquisition) {
  return trx('acquisitions').insert(acquisition);
}

export function setAcquisitionApprover(trx, vehicleId, managerId) {
  return trx('acquisitions').where({ vehicleId: vehicleId }).update({ approvedBy: managerId });
}

export function listInspections(user, status) {
  const query = selectInspections().whereRaw(
    'coalesce(vehicles.branch_id, appointments.branch_id) = ?',
    [user.branchId],
  );

  if (status) {
    query.where('inspections.status', status);
  }

  return query.orderBy('inspections.createdAt', 'desc');
}

export async function loadInspection(user, inspectionId) {
  const inspection = await selectInspections().where('inspections.id', inspectionId).first();

  if (!inspection) {
    throw new ApiError(404, 'This inspection does not exist.');
  }

  assertBranchAccess(user, inspection.branchId);
  return inspection;
}

function findChecklistOf(inspection) {
  const isOpen =
    inspection.status === INSPECTION_STATUS.DRAFT ||
    inspection.status === INSPECTION_STATUS.RETURNED;

  if (isOpen) {
    return findChecklistItems();
  }

  return db('checklistItems')
    .join('inspectionResults', 'inspectionResults.checklistItemId', 'checklistItems.id')
    .select([
      'checklistItems.id',
      'checklistItems.category',
      'checklistItems.groupName',
      'checklistItems.name',
      'checklistItems.goodLabel',
      'checklistItems.fairLabel',
      'checklistItems.poorLabel',
    ])
    .where('inspectionResults.inspectionId', inspection.id)
    .orderBy('checklistItems.sortOrder');
}

export async function getInspection(user, inspectionId) {
  const inspection = await loadInspection(user, inspectionId);
  const checklist = await findChecklistOf(inspection);
  const savedResults = await findResults(inspectionId);
  // A draft that was started with the older, shorter checklist is answered again from the start.
  const itemIds = new Set(checklist.map((item) => item.id));
  const results = savedResults.filter((result) => itemIds.has(result.checklistItemId));
  const photos = await findPhotos(inspectionId);
  const events = await db('inspectionEvents')
    .join('users', 'users.id', 'inspectionEvents.userId')
    .select(['inspectionEvents.action', 'inspectionEvents.remarks', 'inspectionEvents.createdAt'])
    .select('users.name as userName')
    .where({ inspectionId: inspectionId })
    .orderBy('inspectionEvents.id');

  return {
    ...inspection,
    checklist: checklist,
    results: results,
    photos: photos,
    events: events,
  };
}

export async function getInspectionPdf(user, inspectionId) {
  const inspection = await getInspection(user, inspectionId);

  if (inspection.status === INSPECTION_STATUS.DRAFT) {
    throw new ApiError(409, 'A draft has no report yet. Submit the inspection first.');
  }

  const answerByItemId = {};
  for (const answer of inspection.results) {
    answerByItemId[answer.checklistItemId] = answer;
  }

  const results = [];
  for (const item of inspection.checklist) {
    const answer = answerByItemId[item.id];
    let resultValue = undefined;
    let remarksValue = undefined;

    if (answer) {
      resultValue = answer.result;
      remarksValue = answer.remarks;
    }

    results.push({
      ...item,
      result: resultValue,
      remarks: remarksValue,
    });
  }

  let docsVerifiedText = 'No';
  if (inspection.documentsVerified) {
    docsVerifiedText = 'Yes';
  }

  return {
    fileName: `inspection-${inspectionId}.pdf`,
    title: `${inspection.year} ${inspection.make} ${inspection.model}`,
    facts: [
      ['Registration number', inspection.registrationNo],
      ['Inspector', inspection.inspectorName],
      ['Submitted on', formatDateForPeople(inspection.submittedAt)],
      ['Mileage', `${inspection.mileageKm} km`],
      ['Documents verified', docsVerifiedText],
      ['Status', inspection.status],
    ],
    documentNotes: inspection.documentNotes,
    damageNotes: inspection.damageNotes,
    results: results,
    photos: inspection.photos,
  };
}

async function startOwnCarInspection(staff, appointmentId) {
  const appointment = await findAppointmentById(appointmentId);

  if (!appointment || appointment.type !== APPOINTMENT_TYPE.INSPECTION) {
    throw new ApiError(404, 'This booking does not exist.');
  }

  assertBranchAccess(staff, appointment.branchId);

  if (appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
    throw new ApiError(409, 'Only a confirmed booking can be inspected.');
  }

  return db.transaction(async (trx) => {
    const [saved] = await trx('inspections')
      .insert({
        appointmentId: appointmentId,
        inspectorId: staff.id,
        status: INSPECTION_STATUS.DRAFT,
      })
      .returning(['id']);

    await insertEvent(trx, { inspectionId: saved.id, action: 'started', userId: staff.id });
    return { id: saved.id };
  });
}

async function startStockInspection(staff, vehicleId) {
  const vehicle = await findVehicleById(vehicleId);

  if (!vehicle) {
    throw new ApiError(404, 'This car does not exist.');
  }

  assertBranchAccess(staff, vehicle.branchId);

  if (vehicle.status !== VEHICLE_STATUS.RECEIVED) {
    throw new ApiError(409, 'Only a received car can be inspected.');
  }

  if (vehicle.isExistingStock) {
    throw new ApiError(409, 'Existing stock is not inspected. The manager confirms it.');
  }

  return db.transaction(async (trx) => {
    const [saved] = await trx('inspections')
      .insert({
        vehicleId: vehicleId,
        inspectorId: staff.id,
        status: INSPECTION_STATUS.DRAFT,
      })
      .returning(['id']);

    await changeStatus(trx, {
      recordType: 'vehicle',
      id: vehicleId,
      toStatus: VEHICLE_STATUS.UNDER_INSPECTION,
      userId: staff.id,
      note: 'Inspection started',
    });

    await insertEvent(trx, { inspectionId: saved.id, action: 'started', userId: staff.id });
    return { id: saved.id };
  });
}

export function startInspection(staff, { vehicleId, appointmentId }) {
  if (appointmentId) {
    return startOwnCarInspection(staff, appointmentId);
  }

  return startStockInspection(staff, vehicleId);
}
