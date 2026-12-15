// Schemas of a car after its inspection: approval, listing and repairs.
import { z } from 'zod';
import {
  ACQUISITION_TYPE,
  ACQUISITION_TYPES,
  DOCUMENT_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  VEHICLE_STATUSES,
} from './constants.js';
import {
  carMakeSchema,
  carModelSchema,
  carYearSchema,
  descriptionSchema,
  emptyToUndefined,
  mileageSchema,
  optionalCarDetails,
  optionalFilter,
  wholeNumber,
} from './schemaParts.js';

// ---------- S5: approval and listing ----------

const rupeesSchema = (message) => wholeNumber(message, 1, 1000000000);

// Zod skips a refine when another field is wrong. With this it also runs then, so the manager
// sees every missing price at once.
function hasForm(payload) {
  return payload.value !== null && typeof payload.value === 'object';
}

export const purchasePriceField = z.preprocess(
  emptyToUndefined,
  rupeesSchema('Enter the purchase price in rupees.').optional(),
);

export const commissionPercentField = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: 'Enter the commission, for example 5.' })
    .min(0.01, 'Enter a commission above 0.')
    .max(100, 'Enter a commission of at most 100.')
    .optional(),
);

// A purchase needs the purchase price; a consignment needs the commission percentage.
export function withAcquisitionTermRules(schema) {
  return schema
    .refine(
      (form) =>
        form.acquisitionType !== ACQUISITION_TYPE.PURCHASE || form.purchasePrice !== undefined,
      {
        path: ['purchasePrice'],
        when: hasForm,
        message: 'Enter the purchase price in rupees.',
      },
    )
    .refine(
      (form) =>
        form.acquisitionType !== ACQUISITION_TYPE.CONSIGNMENT ||
        form.commissionPercent !== undefined,
      {
        path: ['commissionPercent'],
        when: hasForm,
        message: 'Enter the commission, for example 5.',
      },
    );
}

// FR-BM-02, FR-BM-03 and A-20: the manager approves with the acquisition terms, the selling price,
// and whether the car needs repairs first.
export const approveInspectionSchema = withAcquisitionTermRules(
  z.object({
    acquisitionType: z.enum(ACQUISITION_TYPES, { error: 'Choose purchase or consignment.' }),
    purchasePrice: purchasePriceField,
    commissionPercent: commissionPercentField,
    sellingPrice: rupeesSchema('Enter the selling price in rupees, for example 2650000.'),
    needsRepairs: z.boolean().default(false),
  }),
);

// The manager approves the inspection of existing stock. The acquisition was written when the car
// was recorded, so only the selling price and the repairs are asked.
export const approveExistingStockInspectionSchema = z.object({
  sellingPrice: rupeesSchema('Enter the selling price in rupees, for example 2650000.'),
  needsRepairs: z.boolean().default(false),
});

// FR-SS-01 and UC-26: the manager confirms existing stock and sets its price.
export const confirmExistingStockSchema = z.object({
  sellingPrice: rupeesSchema('Enter the selling price in rupees, for example 2650000.'),
});

// FR-BM-02: returning needs remarks; rejecting needs a reason. Both are kept (FR-IN-08).
export const decisionRemarksSchema = z.object({
  remarks: z
    .string()
    .trim()
    .min(5, 'Write the remarks for the inspector.')
    .max(500, 'Use at most 500 characters.'),
});

// FR-SS-03: sales staff change the description and the car details, never the price.
// strictObject refuses any other field, so a price sent here is an error, not ignored.
export const vehicleEditSchema = z
  .strictObject(
    {
      make: carMakeSchema,
      model: carModelSchema,
      year: carYearSchema,
      mileageKm: mileageSchema,
      fuelType: z.enum(FUEL_TYPES, { error: 'Choose the fuel type.' }),
      transmission: z.enum(TRANSMISSIONS, { error: 'Choose the transmission.' }),
      colour: z.string().trim().min(1, 'Enter the colour.').max(30),
      ...optionalCarDetails,
      description: descriptionSchema,
    },
    {
      error:
        'Only the car details and the description can be changed here. The manager sets the price.',
    },
  )
  .partial();

// ---------- S6: repairs ----------

// FR-AC-07: one repair expense. The amount stays text with at most two decimals, so it is never
// turned into a number that JavaScript could round.
const amountSchema = z
  .string('Enter the amount in rupees, for example 15000.')
  .trim()
  .regex(/^\d{1,9}(\.\d{1,2})?$/, 'Enter the amount in rupees, for example 15000.')
  .refine((amount) => Number(amount) > 0, 'Enter an amount above 0.');

export const repairCostSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Write what was repaired.')
    .max(200, 'Use at most 200 characters.'),
  vendor: z
    .string()
    .trim()
    .min(1, 'Enter who did the work.')
    .max(100, 'Use at most 100 characters.'),
  amount: amountSchema,
  incurredOn: z.iso.date('Choose the date of the work.'),
});

// With no repair cost saved, the manager confirms that no work was needed.
export const completeRepairsSchema = z.object({ confirmNoWork: z.boolean().default(false) });

// ---------- S8: stock ----------

// The filters of the stock list. An empty filter is the same as no filter.
export const stockListSchema = z.object({
  branchId: optionalFilter(
    wholeNumber('Choose a branch from the list.', 1, Number.MAX_SAFE_INTEGER),
  ),
  status: optionalFilter(z.enum(VEHICLE_STATUSES, { error: 'Choose a status from the list.' })),
  make: z.string().trim().max(50, 'Use at most 50 characters.').optional(),
});

// ---------- S10: price change and listing photos ----------

// UC-30: the manager changes the price of a listed car.
export const priceChangeSchema = z.object({
  newPrice: rupeesSchema('Enter the new price in rupees, above 0.'),
  reason: z
    .string()
    .trim()
    .min(5, 'Write the reason for the new price.')
    .max(300, 'Use at most 300 characters.'),
});

// One photo of one car: /api/vehicles/12/photos/5.
export const photoParamSchema = z.object({
  id: z.coerce.number().int().min(1, 'This address has no valid number.'),
  photoId: z.coerce.number().int().min(1, 'This address has no valid number.'),
});

// ---------- S11: documents of a car ----------

export const documentUploadSchema = z.object({
  docType: z.enum(DOCUMENT_TYPES, { error: 'Choose the type of the document.' }),
});

export const documentMarkSchema = z.object({
  isVerified: z.boolean({ error: 'Choose checked or not checked.' }),
});

export const documentParamSchema = z.object({
  id: z.coerce.number().int().min(1, 'This address has no valid number.'),
  documentId: z.coerce.number().int().min(1, 'This address has no valid number.'),
});
