// Schemas of the appointments: test drives and inspections of the own car (FR-CUS-08, FR-CUS-09,
// FR-SS-05).
import { z } from 'zod';
import {
  APPOINTMENT_SLOTS,
  APPOINTMENT_STATUSES,
  APPOINTMENT_TYPE,
  APPOINTMENT_TYPES,
} from './constants.js';
import {
  carMakeSchema,
  carModelSchema,
  carYearSchema,
  nameSchema,
  optionalFilter,
  phoneSchema,
  upperCaseText,
  wholeNumber,
} from './schemaParts.js';

const idSchema = (message) => wholeNumber(message, 1, Number.MAX_SAFE_INTEGER);

const slotFields = {
  date: z.iso.date('Choose the date.'),
  slot: z.enum(APPOINTMENT_SLOTS, { error: 'Choose a time slot.' }),
};

const ownCarFields = {
  make: carMakeSchema,
  model: carModelSchema,
  year: carYearSchema,
  registrationNo: upperCaseText(2, 15, 'Enter the registration number, for example LEA-1234.'),
};

const contactFields = { contactName: nameSchema, contactPhone: phoneSchema };

// UC-11: a customer asks for a test drive of a car.
export const testDriveSchema = z.object({
  vehicleId: idSchema('Choose a car.'),
  ...slotFields,
});

// UC-12: a customer books the inspection of their own car at a branch.
export const ownCarInspectionSchema = z.object({
  branchId: idSchema('Choose a branch from the list.'),
  ...ownCarFields,
  ...slotFields,
});

// UC-18 step 3c: staff enter an appointment for a customer who asked by phone or in person. It
// is in the branch of the staff member.
export const walkInAppointmentSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal(APPOINTMENT_TYPE.TEST_DRIVE),
    vehicleId: idSchema('Choose a car.'),
    ...slotFields,
    ...contactFields,
  }),
  z.object({
    type: z.literal(APPOINTMENT_TYPE.INSPECTION),
    ...ownCarFields,
    ...slotFields,
    ...contactFields,
  }),
]);

export const appointmentListSchema = z.object({
  status: optionalFilter(z.enum(APPOINTMENT_STATUSES, { error: 'Choose a status from the list.' })),
  type: optionalFilter(z.enum(APPOINTMENT_TYPES, { error: 'Choose a type from the list.' })),
});

// The free slots of one day, for one car (test drive) or one branch (inspection).
export const slotQuerySchema = z
  .object({
    date: z.iso.date('Choose the date.'),
    vehicleId: optionalFilter(idSchema('Choose a car.')),
    branchId: optionalFilter(idSchema('Choose a branch from the list.')),
  })
  .refine((query) => (query.vehicleId === undefined) !== (query.branchId === undefined), {
    message: 'Choose a car or a branch.',
  });

// Sales staff must give a reason; the service checks that. A customer does not need one.
export const cancelAppointmentSchema = z.object({
  reason: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().trim().max(300, 'Use at most 300 characters.').optional(),
  ),
});
