// The words and numbers the whole system uses. Import them; never type them again elsewhere.

// Use ROLE.SALES_STAFF in code, so a role word is never typed twice.
export const ROLE = {
  CUSTOMER: 'customer',
  SALES_STAFF: 'sales_staff',
  BRANCH_MANAGER: 'branch_manager',
  ADMIN: 'admin',
};
// FR-AD-02: these roles belong to one branch.
export const BRANCH_ROLES = [ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER];
export const ROLES = Object.values(ROLE);

// A-03 and Table 5.6. Use SELL_REQUEST_STATUS.PENDING in code.
export const SELL_REQUEST_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
};
export const SELL_REQUEST_STATUSES = Object.values(SELL_REQUEST_STATUS);

// FR-AC-01, plus rejected (A-02). booked, sold and delivered are built later.
export const VEHICLE_STATUS = {
  RECEIVED: 'received',
  UNDER_INSPECTION: 'under_inspection',
  RECONDITIONING: 'reconditioning',
  READY_FOR_SALE: 'ready_for_sale',
  BOOKED: 'booked',
  SOLD: 'sold',
  DELIVERED: 'delivered',
  REJECTED: 'rejected',
};
export const VEHICLE_STATUSES = Object.values(VEHICLE_STATUS);

// Table 5.7.
export const INSPECTION_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  RETURNED: 'returned',
  REJECTED: 'rejected',
};
export const INSPECTION_STATUSES = Object.values(INSPECTION_STATUS);

// FR-IN-02: the answer for each checklist item.
export const INSPECTION_RESULT = {
  GOOD: 'good',
  FAIR: 'fair',
  POOR: 'poor',
  NOT_APPLICABLE: 'not_applicable',
};
export const INSPECTION_RESULTS = Object.values(INSPECTION_RESULT);

// FR-BM-03: how AK Motors gets the car. Purchase needs a purchase price; consignment needs a
// commission percentage.
export const ACQUISITION_TYPE = {
  PURCHASE: 'purchase',
  CONSIGNMENT: 'consignment',
};
export const ACQUISITION_TYPES = Object.values(ACQUISITION_TYPE);

// Assumption: the SRDS does not list fuel or transmission types.
export const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric', 'cng'];
export const TRANSMISSIONS = ['manual', 'automatic'];
// FR-CU-02 asks for a body type filter but lists no types (Assumption).
export const BODY_TYPES = ['hatchback', 'sedan', 'suv', 'van', 'pickup'];

// FR-SS-02 names the registration book and the token tax as examples (Assumption: one more type).
export const DOCUMENT_TYPES = ['registration_book', 'token_tax', 'other'];

// FR-CU-03: how a buyer sorts the public car list.
export const CAR_SORT = {
  NEWEST: 'newest',
  PRICE_LOW: 'price_asc',
  PRICE_HIGH: 'price_desc',
  MILEAGE_LOW: 'mileage_asc',
  YEAR_NEW: 'year_desc',
};
export const CAR_SORTS = Object.values(CAR_SORT);

// UC-11, UC-12 and section 5.5.5: the two kinds of appointment and the states of an appointment.
export const APPOINTMENT_TYPE = {
  TEST_DRIVE: 'test_drive',
  INSPECTION: 'inspection',
};
export const APPOINTMENT_TYPES = Object.values(APPOINTMENT_TYPE);

export const APPOINTMENT_STATUS = {
  REQUESTED: 'requested',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};
export const APPOINTMENT_STATUSES = Object.values(APPOINTMENT_STATUS);

// Assumption: the SRDS lets the Admin set the slot length (FR-ADM-04), which is not built yet.
// Until then a slot is one hour and the day has seven slots. Times are Pakistan time.
export const APPOINTMENT_SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

export const LIMITS = {
  APPOINTMENT_SLOT_MINUTES: 60,
  // A-06: at least 4 inspection photos are needed to submit an inspection.
  MIN_INSPECTION_PHOTOS: 4,
  // A-18: a user is locked for a short time after five failed logins.
  FAILED_LOGINS_BEFORE_LOCK: 5,
  // FR-IN-05: only JPG and PNG files up to 5 MB.
  MAX_PHOTO_SIZE_MB: 5,
  // Proposal (FR-IV-05): ageing groups 0 to 30, 31 to 60, 61 to 90 and over 90 days.
  AGEING_DAYS: [30, 60, 90],

  // Login (S2). All Proposals: the SRDS says "short-lived", "a short time" and "a fixed time".
  ACCESS_TOKEN_MINUTES: 15,
  REFRESH_TOKEN_DAYS: 7,
  BCRYPT_COST: 12,
  // A-18 says "a short time"; 15 minutes is the Proposal.
  LOCK_MINUTES: 15,
  // The code that is sent by e-mail to reset a password
  RESET_CODE_MINUTES: 10,
  RESET_CODE_TRIES: 5,
  RESET_CODE_RESEND_SECONDS: 60,
  PASSWORD_MIN_LENGTH: 8,
  // bcrypt reads only the first 72 bytes of a password.
  PASSWORD_MAX_LENGTH: 72,
  // NFR-SC-06 asks for a rate limit; 20 requests per 15 minutes per address is the Proposal.
  AUTH_RATE_LIMIT_REQUESTS: 20,
  AUTH_RATE_LIMIT_MINUTES: 15,
  // NFR-SC-06 also names uploads. 100 photos per 15 minutes per address is the Proposal, because
  // all staff of a branch may share one address.
  UPLOAD_RATE_LIMIT_REQUESTS: 100,
  UPLOAD_RATE_LIMIT_MINUTES: 15,
};
