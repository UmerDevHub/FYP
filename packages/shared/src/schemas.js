// Zod schemas for request bodies, query strings and forms, shared by the server and the screens.
import { z } from 'zod';
import {
  ACQUISITION_TYPES,
  FUEL_TYPES,
  INSPECTION_RESULTS,
  INSPECTION_STATUSES,
  LIMITS,
  SELL_REQUEST_STATUSES,
  TRANSMISSIONS,
  VEHICLE_STATUSES,
} from './constants.js';
import {
  carMakeSchema,
  carModelSchema,
  carYearSchema,
  descriptionSchema,
  emailSchema,
  emptyToUndefined,
  mileageSchema,
  nameSchema,
  optionalCarDetails,
  phoneSchema,
  upperCaseText,
  wholeNumber,
} from './schemaParts.js';
import {
  commissionPercentField,
  purchasePriceField,
  withAcquisitionTermRules,
} from './vehicleSchemas.js';

export { emailSchema, nameSchema, pagingSchema, phoneSchema } from './schemaParts.js';
export * from './adminSchemas.js';
export * from './appointmentSchemas.js';
export * from './publicSchemas.js';
export * from './vehicleSchemas.js';

// Proposal: 8 to 72 characters with a letter and a number.
export const passwordSchema = z
  .string()
  .min(LIMITS.PASSWORD_MIN_LENGTH, `Use at least ${LIMITS.PASSWORD_MIN_LENGTH} characters.`)
  .max(LIMITS.PASSWORD_MAX_LENGTH, `Use at most ${LIMITS.PASSWORD_MAX_LENGTH} characters.`)
  .regex(/[A-Za-z]/, 'Use at least one letter.')
  .regex(/[0-9]/, 'Use at least one number.');

// FR-AU-01: name, e-mail, phone and password. A role is not part of the form: anything else sent is dropped.
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

// Login checks only that something was typed: the password rules are for new passwords, not old ones.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

// The code comes from the e-mail. The new password follows the same rules as at register.
export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6 digit code from the e-mail.'),
  password: passwordSchema,
});

// FR-AU-05: a user may change only their name and phone. Anything else sent is dropped.
export const updateMeSchema = z.object({ name: nameSchema, phone: phoneSchema });

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Enter your old password.'),
  newPassword: passwordSchema,
});

// An id in the address, such as /api/notifications/12/read.
export const idParamSchema = z.object({
  id: z.coerce.number().int().min(1, 'This address has no valid number.'),
});

// ---------- S3: sell requests and arrival ----------

// FR-CU-11: branch, make, model, year, mileage, expected price and description.
export const sellRequestSchema = z.object({
  branchId: wholeNumber('Choose a branch.', 1, Number.MAX_SAFE_INTEGER),
  make: carMakeSchema,
  model: carModelSchema,
  year: carYearSchema,
  mileageKm: mileageSchema,
  expectedPrice: wholeNumber(
    'Enter the price you expect in rupees, for example 2500000.',
    1,
    1000000000,
  ),
  description: descriptionSchema,
});

// FR-BM-01: a rejection needs a reason, which the customer sees.
export const rejectSellRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, 'Write the reason for the customer.')
    .max(500, 'Use at most 500 characters.'),
});

// ?status=pending on the staff list. No status means every status.
export const sellRequestListSchema = z.object({
  status: z.enum(SELL_REQUEST_STATUSES, { error: 'Choose a status from the list.' }).optional(),
});

// FR-SS-01: the arrival of a car, from an accepted sell request or as a walk-in (no request).
export const arrivalSchema = z.object({
  sellRequestId: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  make: carMakeSchema,
  model: carModelSchema,
  year: carYearSchema,
  mileageKm: mileageSchema,
  fuelType: z.enum(FUEL_TYPES, { error: 'Choose the fuel type.' }),
  transmission: z.enum(TRANSMISSIONS, { error: 'Choose the transmission.' }),
  colour: z.string().trim().min(1, 'Enter the colour.').max(30),
  ...optionalCarDetails,
  registrationNo: upperCaseText(2, 15, 'Enter the registration number, for example LEA-1234.'),
  chassisNo: upperCaseText(5, 30, 'Enter the chassis number from the car documents.'),
  description: descriptionSchema,
});

// FR-SS-01: a car that was in the showroom before the system. It has an arrival date and its
// acquisition terms, and it skips the inspection. It never comes from a sell request.
export const existingStockSchema = withAcquisitionTermRules(
  arrivalSchema.omit({ sellRequestId: true }).extend({
    arrivedOn: z.iso
      .date('Choose the date the car arrived.')
      .refine(
        (date) => new Date(`${date}T00:00:00`) <= new Date(),
        'The date cannot be in the future.',
      ),
    acquisitionType: z.enum(ACQUISITION_TYPES, { error: 'Choose purchase or consignment.' }),
    purchasePrice: purchasePriceField,
    commissionPercent: commissionPercentField,
  }),
);

// ---------- S4: inspections ----------

// POST /api/inspections: start the inspection of a received car, or of the own car of a customer
// who booked it (FR-INS-01). Exactly one of the two.
export const startInspectionSchema = z
  .object({
    vehicleId: z.preprocess(
      emptyToUndefined,
      wholeNumber('Choose a car.', 1, Number.MAX_SAFE_INTEGER).optional(),
    ),
    appointmentId: z.preprocess(
      emptyToUndefined,
      wholeNumber('Choose a booking.', 1, Number.MAX_SAFE_INTEGER).optional(),
    ),
  })
  .refine((form) => (form.vehicleId === undefined) !== (form.appointmentId === undefined), {
    message: 'Choose a car or a booking.',
  });

// ?status=submitted on the inspection queue. No status means every status.
export const inspectionListSchema = z.object({
  status: z.enum(INSPECTION_STATUSES, { error: 'Choose a status from the list.' }).optional(),
});

// FR-IN-06: a draft can be saved half done, so every part is optional here. Submit checks that
// everything is there.
export const inspectionDraftSchema = z.object({
  mileageKm: z.preprocess(emptyToUndefined, mileageSchema.optional()),
  documentsVerified: z.boolean().default(false),
  documentNotes: descriptionSchema,
  damageNotes: descriptionSchema,
  results: z
    .array(
      z.object({
        checklistItemId: z.number().int().min(1),
        result: z.enum(INSPECTION_RESULTS, { error: 'Choose Good, Fair, Poor or Not applicable.' }),
        remarks: z.string().trim().max(300, 'Use at most 300 characters.').optional(),
      }),
    )
    .default([]),
});

// One photo with its caption (FR-IN-05). The file itself is checked on the server.
export const photoCaptionSchema = z.object({
  caption: z.string().trim().max(120, 'Use at most 120 characters.').optional(),
});

// ?status=received on the staff list of cars. No status means every status.
export const vehicleListSchema = z.object({
  status: z.enum(VEHICLE_STATUSES, { error: 'Choose a status from the list.' }).optional(),
});
