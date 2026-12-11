import {
  APPOINTMENT_SLOTS,
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPE,
  LIMITS,
  ROLE,
  VEHICLE_STATUS,
} from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { logActivity } from '../../lib/activityLog.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { changeStatus } from '../../lib/changeStatus.js';
import { formatDateTimeForPeople } from '../../lib/formatForPeople.js';
import { notify } from '../../lib/notify.js';
import { findVehicleById } from '../vehicles/vehicles.service.js';

const MINUTE = 60 * 1000;

const CUSTOMER_COLUMNS = [
  'appointments.id',
  'appointments.type',
  'appointments.status',
  'appointments.branchId',
  'appointments.customerId',
  'appointments.vehicleId',
  'appointments.carMake',
  'appointments.carModel',
  'appointments.carYear',
  'appointments.carRegistrationNo',
  'appointments.slotStart',
  'appointments.slotEnd',
  'appointments.cancelReason',
  'appointments.createdAt',
  'branches.name as branchName',
  'vehicles.make as vehicleMake',
  'vehicles.model as vehicleModel',
  'vehicles.year as vehicleYear',
  'inspections.id as inspectionId',
  'inspections.status as inspectionStatus',
];

const STAFF_COLUMNS = [
  ...CUSTOMER_COLUMNS,
  'vehicles.registrationNo as vehiclePlate',
  'users.email as customerEmail',
  db.raw('coalesce(users.name, appointments.contact_name) as contact_name'),
  db.raw('coalesce(users.phone, appointments.contact_phone) as contact_phone'),
];

function selectAppointments(columns) {
  return db('appointments')
    .join('branches', 'branches.id', 'appointments.branchId')
    .leftJoin('users', 'users.id', 'appointments.customerId')
    .leftJoin('vehicles', 'vehicles.id', 'appointments.vehicleId')
    .leftJoin('inspections', 'inspections.appointmentId', 'appointments.id')
    .select(columns);
}

export function findAppointmentById(id) {
  return selectAppointments(STAFF_COLUMNS).where('appointments.id', id).first();
}

function findCustomerAppointmentById(id) {
  return selectAppointments(CUSTOMER_COLUMNS).where('appointments.id', id).first();
}

function makeSlot(date, time) {
  const slotStart = new Date(`${date}T${time}:00+05:00`);
  const slotEnd = new Date(slotStart.getTime() + LIMITS.APPOINTMENT_SLOT_MINUTES * MINUTE);
  return { slotStart: slotStart, slotEnd: slotEnd };
}

function checkSlotIsInFuture(slotStart, now) {
  if (slotStart.getTime() <= now) {
    throw new ApiError(400, 'Choose a time in the future.');
  }
}

function describeAppointment(appointment) {
  if (appointment.type === APPOINTMENT_TYPE.TEST_DRIVE) {
    return `test drive of the ${appointment.vehicleYear} ${appointment.vehicleMake} ${appointment.vehicleModel}`;
  }

  return `inspection of the ${appointment.carYear} ${appointment.carMake} ${appointment.carModel}`;
}

export async function listFreeSlots({ date, vehicleId, branchId }, now = Date.now()) {
  const dayStart = makeSlot(date, '00:00').slotStart;
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * MINUTE);

  let type = APPOINTMENT_TYPE.INSPECTION;
  if (vehicleId) {
    type = APPOINTMENT_TYPE.TEST_DRIVE;
  }

  const query = db('appointments')
    .select(['slotStart'])
    .where({ type: type })
    .whereIn('status', [APPOINTMENT_STATUS.REQUESTED, APPOINTMENT_STATUS.CONFIRMED])
    .where('slotStart', '>=', dayStart)
    .where('slotStart', '<', dayEnd);

  if (vehicleId) {
    query.where({ vehicleId: vehicleId });
  } else {
    query.where({ branchId: branchId });
  }

  const takenRows = await query;
  const takenTimes = new Set();
  for (const row of takenRows) {
    takenTimes.add(new Date(row.slotStart).getTime());
  }

  const slots = [];
  for (const time of APPOINTMENT_SLOTS) {
    const { slotStart } = makeSlot(date, time);
    const slotMs = slotStart.getTime();
    const isTaken = takenTimes.has(slotMs) || slotMs <= now;
    slots.push({ time: time, isTaken: isTaken });
  }

  return slots;
}

async function notifyBranchSalesStaff(branchId, title, message) {
  const staffList = await db('users')
    .select(['id', 'email'])
    .where({ role: ROLE.SALES_STAFF, branchId: branchId, isActive: true });

  for (const staff of staffList) {
    await notify({
      user: staff,
      title: title,
      message: message,
      link: '/staff/appointments',
    });
  }
}

async function saveCustomerRequest(customer, appointment, title) {
  const id = await db.transaction(async (trx) => {
    const [saved] = await trx('appointments')
      .insert({
        ...appointment,
        status: APPOINTMENT_STATUS.REQUESTED,
        customerId: customer.id,
        createdBy: customer.id,
      })
      .returning(['id']);

    await logActivity(trx, {
      userId: customer.id,
      action: 'appointment_requested',
      entityType: 'appointment',
      entityId: saved.id,
    });

    return saved.id;
  });

  const saved = await findAppointmentById(id);
  const when = formatDateTimeForPeople(saved.slotStart);
  await notifyBranchSalesStaff(
    saved.branchId,
    title,
    `${saved.contactName} chose ${when} for a ${describeAppointment(saved)}.`,
  );

  return findCustomerAppointmentById(id);
}

export async function requestTestDrive(customer, form, now = Date.now()) {
  const vehicle = await findVehicleById(form.vehicleId);
  if (!vehicle || vehicle.status !== VEHICLE_STATUS.READY_FOR_SALE) {
    throw new ApiError(409, 'This car is not available for a test drive.');
  }

  const { slotStart, slotEnd } = makeSlot(form.date, form.slot);
  checkSlotIsInFuture(slotStart, now);

  return saveCustomerRequest(
    customer,
    {
      type: APPOINTMENT_TYPE.TEST_DRIVE,
      branchId: vehicle.branchId,
      vehicleId: vehicle.id,
      slotStart: slotStart,
      slotEnd: slotEnd,
    },
    'New test drive request',
  );
}

export async function requestOwnCarInspection(customer, form, now = Date.now()) {
  const branch = await db('branches')
    .select(['id', 'name'])
    .where({ id: form.branchId, isActive: true })
    .first();

  if (!branch) {
    throw new ApiError(400, 'Choose a branch from the list.');
  }

  const { slotStart, slotEnd } = makeSlot(form.date, form.slot);
  checkSlotIsInFuture(slotStart, now);

  return saveCustomerRequest(
    customer,
    {
      type: APPOINTMENT_TYPE.INSPECTION,
      branchId: branch.id,
      carMake: form.make,
      carModel: form.model,
      carYear: form.year,
      carRegistrationNo: form.registrationNo,
      slotStart: slotStart,
      slotEnd: slotEnd,
    },
    'New inspection booking',
  );
}

export function listMyAppointments(customerId) {
  return selectAppointments(CUSTOMER_COLUMNS)
    .where('appointments.customerId', customerId)
    .orderBy('appointments.slotStart', 'desc');
}

export function listBranchAppointments(user, filters) {
  const query = selectAppointments(STAFF_COLUMNS).where('appointments.branchId', user.branchId);

  if (filters.status) {
    query.where('appointments.status', filters.status);
  }

  if (filters.type) {
    query.where('appointments.type', filters.type);
  }

  return query.orderBy('appointments.slotStart');
}

async function loadStaffAppointment(staff, appointmentId) {
  const appointment = await findAppointmentById(appointmentId);
  if (!appointment) {
    throw new ApiError(404, 'This appointment does not exist.');
  }

  assertBranchAccess(staff, appointment.branchId);
  return appointment;
}

export async function confirmAppointment(staff, appointmentId) {
  const appointment = await loadStaffAppointment(staff, appointmentId);

  await db.transaction((trx) => {
    return changeStatus(trx, {
      recordType: 'appointment',
      id: appointmentId,
      toStatus: APPOINTMENT_STATUS.CONFIRMED,
      userId: staff.id,
    });
  });

  if (appointment.customerId) {
    const when = formatDateTimeForPeople(appointment.slotStart);
    await notify({
      user: { id: appointment.customerId, email: appointment.customerEmail },
      title: 'Appointment confirmed',
      message: `${appointment.branchName} confirmed your ${describeAppointment(appointment)} for ${when}.`,
      link: '/my-bookings',
      isEmailNeeded: true,
    });
  }

  return findAppointmentById(appointmentId);
}

export async function completeAppointment(staff, appointmentId) {
  await loadStaffAppointment(staff, appointmentId);

  await db.transaction((trx) => {
    return changeStatus(trx, {
      recordType: 'appointment',
      id: appointmentId,
      toStatus: APPOINTMENT_STATUS.COMPLETED,
      userId: staff.id,
    });
  });

  return findAppointmentById(appointmentId);
}

export async function createWalkInAppointment(staff, form, now = Date.now()) {
  const { slotStart, slotEnd } = makeSlot(form.date, form.slot);
  checkSlotIsInFuture(slotStart, now);

  let details = {
    carMake: form.make,
    carModel: form.model,
    carYear: form.year,
    carRegistrationNo: form.registrationNo,
  };

  if (form.type === APPOINTMENT_TYPE.TEST_DRIVE) {
    const vehicle = await findVehicleById(form.vehicleId);
    if (!vehicle) {
      throw new ApiError(404, 'This car does not exist.');
    }

    assertBranchAccess(staff, vehicle.branchId);

    if (vehicle.status !== VEHICLE_STATUS.READY_FOR_SALE) {
      throw new ApiError(409, 'This car is not available for a test drive.');
    }

    details = { vehicleId: vehicle.id };
  }

  const id = await db.transaction(async (trx) => {
    const [saved] = await trx('appointments')
      .insert({
        type: form.type,
        status: APPOINTMENT_STATUS.CONFIRMED,
        branchId: staff.branchId,
        contactName: form.contactName,
        contactPhone: form.contactPhone,
        ...details,
        slotStart: slotStart,
        slotEnd: slotEnd,
        createdBy: staff.id,
      })
      .returning(['id']);

    await logActivity(trx, {
      userId: staff.id,
      action: 'appointment_created',
      entityType: 'appointment',
      entityId: saved.id,
    });

    return saved.id;
  });

  return findAppointmentById(id);
}

export async function cancelAppointment(user, appointmentId, form, now = Date.now()) {
  const appointment = await findAppointmentById(appointmentId);
  const isCustomer = user.role === ROLE.CUSTOMER;

  if (!appointment) {
    throw new ApiError(404, 'This appointment does not exist.');
  }

  if (isCustomer && appointment.customerId !== user.id) {
    throw new ApiError(404, 'This appointment does not exist.');
  }

  if (isCustomer && new Date(appointment.slotStart).getTime() <= now) {
    throw new ApiError(409, 'The time of this appointment has passed, so it cannot be cancelled.');
  }

  if (!isCustomer) {
    assertBranchAccess(user, appointment.branchId);
    if (!form.reason) {
      throw new ApiError(400, 'Write the reason for the cancellation.');
    }
  }

  if (appointment.inspectionId) {
    throw new ApiError(409, 'The inspection has started, so this booking cannot be cancelled.');
  }

  let cancelReason = null;
  if (form.reason) {
    cancelReason = form.reason;
  }

  await db.transaction((trx) => {
    return changeStatus(trx, {
      recordType: 'appointment',
      id: appointmentId,
      toStatus: APPOINTMENT_STATUS.CANCELLED,
      userId: user.id,
      changes: { cancelReason: cancelReason },
    });
  });

  const when = formatDateTimeForPeople(appointment.slotStart);
  if (isCustomer) {
    await notifyBranchSalesStaff(
      appointment.branchId,
      'Appointment cancelled',
      `${appointment.contactName} cancelled the ${describeAppointment(appointment)} on ${when}.`,
    );
    return findCustomerAppointmentById(appointmentId);
  }

  if (appointment.customerId) {
    await notify({
      user: { id: appointment.customerId, email: appointment.customerEmail },
      title: 'Appointment cancelled',
      message: `${appointment.branchName} cancelled your ${describeAppointment(appointment)} on ${when}. Reason: ${form.reason}`,
      link: '/my-bookings',
      isEmailNeeded: true,
    });
  }

  return findAppointmentById(appointmentId);
}
