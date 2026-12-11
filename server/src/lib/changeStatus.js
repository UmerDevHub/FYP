import {
  APPOINTMENT_TRANSITIONS,
  INSPECTION_TRANSITIONS,
  isTransitionAllowed,
  SELL_REQUEST_TRANSITIONS,
  VEHICLE_TRANSITIONS,
} from '../config/transitions.js';
import { ApiError } from './ApiError.js';
import { logActivity } from './activityLog.js';

const RECORD_TYPES = {
  sellRequest: {
    table: 'sellRequests',
    transitions: SELL_REQUEST_TRANSITIONS,
    label: 'sell request',
  },
  vehicle: {
    table: 'vehicles',
    transitions: VEHICLE_TRANSITIONS,
    label: 'car',
  },
  inspection: {
    table: 'inspections',
    transitions: INSPECTION_TRANSITIONS,
    label: 'inspection',
  },
  appointment: {
    table: 'appointments',
    transitions: APPOINTMENT_TRANSITIONS,
    label: 'appointment',
  },
};

function toWords(status) {
  return status.replaceAll('_', ' ');
}

export function addVehicleHistory(trx, { vehicleId, fromStatus, toStatus, userId, note }) {
  return trx('vehicleStatusHistory').insert({
    vehicleId: vehicleId,
    fromStatus: fromStatus,
    toStatus: toStatus,
    changedBy: userId,
    note: note,
  });
}

// Updates a record's status inside a transaction, then writes history and audit logs
export async function changeStatus(
  trx,
  { recordType, id, toStatus, userId, note = null, changes = {} },
) {
  const type = RECORD_TYPES[recordType];
  const record = await trx(type.table).where({ id: id }).forUpdate().first();

  if (!record) {
    throw new ApiError(404, `This ${type.label} does not exist.`);
  }

  if (!isTransitionAllowed(type.transitions, record.status, toStatus)) {
    throw new ApiError(
      409,
      `This ${type.label} is ${toWords(record.status)} and cannot become ${toWords(toStatus)}.`,
    );
  }

  const [updatedRecord] = await trx(type.table)
    .where({ id: id })
    .update({ ...changes, status: toStatus, updatedAt: trx.fn.now() })
    .returning('*');

  if (recordType === 'vehicle') {
    await addVehicleHistory(trx, {
      vehicleId: id,
      fromStatus: record.status,
      toStatus: toStatus,
      userId: userId,
      note: note,
    });
  }

  await logActivity(trx, {
    userId: userId,
    action: 'status_change',
    entityType: recordType,
    entityId: id,
    oldValue: { status: record.status },
    newValue: { status: toStatus },
  });

  return updatedRecord;
}
