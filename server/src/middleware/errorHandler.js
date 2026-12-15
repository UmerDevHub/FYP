import { ApiError } from '../lib/ApiError.js';

export function notFound(req, res, next) {
  next(new ApiError(404, 'This address does not exist.'));
}

// Friendly messages for PostgreSQL unique constraint errors
const CONSTRAINT_ERRORS = {
  users_email_unique: [
    409,
    'An account with this e-mail already exists. Log in, or use another e-mail.',
  ],
  vehicles_registration_unique: [
    409,
    'This registration number is already used by another vehicle.',
  ],
  vehicles_chassis_unique: [409, 'This chassis number is already used by another vehicle.'],
  vehicles_sell_request_id_key: [409, 'A car has already arrived for this sell request.'],
  inspections_one_open_per_vehicle: [409, 'This car already has an open inspection.'],
  branches_name_key: [409, 'A branch with this name already exists.'],
  appointments_test_drive_slot: [
    409,
    'This time slot is already taken for this car. Choose another slot.',
  ],
  appointments_inspection_slot: [
    409,
    'This time slot is already taken at this branch. Choose another slot.',
  ],
  inspections_appointment_id_key: [409, 'This booking already has an inspection.'],
  acquisitions_vehicle_id_key: [409, 'This car is already approved.'],
};

function toApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  if (CONSTRAINT_ERRORS[error.constraint]) {
    const statusCode = CONSTRAINT_ERRORS[error.constraint][0];
    const message = CONSTRAINT_ERRORS[error.constraint][1];
    return new ApiError(statusCode, message);
  }

  if (error.type === 'entity.parse.failed') {
    return new ApiError(400, 'The request body is not valid JSON.');
  }

  console.error(error);
  return new ApiError(500, 'The server could not finish this request. Try again in a minute.');
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const apiError = toApiError(error);

  res.status(apiError.statusCode).json({
    error: {
      message: apiError.message,
      details: apiError.details,
    },
  });
}
