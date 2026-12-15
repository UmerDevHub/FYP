import { APPOINTMENT_TYPE, INSPECTION_STATUS, ROLE } from '@v360/shared/constants';
import { ApiError } from '../../lib/ApiError.js';
import { assertBranchAccess } from '../../lib/assertBranchAccess.js';
import { formatDateForPeople } from '../../lib/formatForPeople.js';
import { findInspectionByAppointmentId, findPhotos } from '../inspections/inspections.service.js';
import { findReportResults } from '../public-cars/publicCars.service.js';
import { findAppointmentById } from './appointments.service.js';

async function loadReleasedReport(user, appointmentId) {
  const appointment = await findAppointmentById(appointmentId);

  if (!appointment || appointment.type !== APPOINTMENT_TYPE.INSPECTION) {
    throw new ApiError(404, 'This booking does not exist.');
  }

  if (user.role === ROLE.CUSTOMER) {
    if (appointment.customerId !== user.id) {
      throw new ApiError(404, 'This booking does not exist.');
    }
  } else {
    assertBranchAccess(user, appointment.branchId);
  }

  const inspection = await findInspectionByAppointmentId(appointmentId);
  if (!inspection || inspection.status !== INSPECTION_STATUS.APPROVED) {
    throw new ApiError(404, 'The report is not ready yet.');
  }

  return { appointment: appointment, inspection: inspection };
}

export async function getOwnCarReport(user, appointmentId) {
  const { appointment, inspection } = await loadReleasedReport(user, appointmentId);
  const results = await findReportResults(inspection.id);
  const photos = await findPhotos(inspection.id);

  return {
    car: `${appointment.carYear} ${appointment.carMake} ${appointment.carModel}`,
    registrationNo: appointment.carRegistrationNo,
    branchName: appointment.branchName,
    inspectedAt: inspection.submittedAt,
    inspectorName: inspection.inspectorName,
    mileageKm: inspection.mileageKm,
    documentsVerified: inspection.documentsVerified,
    damageNotes: inspection.damageNotes,
    results: results,
    photos: photos,
  };
}

export async function getOwnCarReportPdf(user, appointmentId) {
  const report = await getOwnCarReport(user, appointmentId);

  let docsVerifiedText = 'No';
  if (report.documentsVerified) {
    docsVerifiedText = 'Yes';
  }

  return {
    fileName: `inspection-booking-${appointmentId}.pdf`,
    title: report.car,
    inspectedAt: report.inspectedAt,
    facts: [
      ['Registration number', report.registrationNo],
      ['Branch', report.branchName],
      ['Inspector', report.inspectorName],
      ['Inspected on', formatDateForPeople(report.inspectedAt)],
      ['Mileage', `${report.mileageKm.toLocaleString('en-US')} km`],
      ['Documents verified', docsVerifiedText],
    ],
    documentNotes: null,
    damageNotes: report.damageNotes,
    results: report.results,
    photos: report.photos,
  };
}
