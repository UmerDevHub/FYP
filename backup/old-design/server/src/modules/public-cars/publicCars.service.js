import { CAR_SORT, INSPECTION_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { formatDateForPeople } from '../../lib/formatForPeople.js';
import { findPhotos } from '../inspections/inspections.service.js';
import { findVehiclePhotos } from '../vehicles/vehicles.service.js';

// Only public columns are selected so private details never reach public endpoints
const LIST_COLUMNS = [
  'vehicles.id',
  'vehicles.make',
  'vehicles.model',
  'vehicles.variant',
  'vehicles.year',
  'vehicles.mileageKm',
  'vehicles.fuelType',
  'vehicles.transmission',
  'vehicles.colour',
  'vehicles.sellingPrice',
  'vehicles.listedAt',
  'branches.name as branchName',
  'branches.city as branchCity',
];

const SORTS = {
  [CAR_SORT.NEWEST]: { column: 'vehicles.listedAt', order: 'desc' },
  [CAR_SORT.PRICE_LOW]: { column: 'vehicles.sellingPrice', order: 'asc' },
  [CAR_SORT.PRICE_HIGH]: { column: 'vehicles.sellingPrice', order: 'desc' },
  [CAR_SORT.MILEAGE_LOW]: { column: 'vehicles.mileageKm', order: 'asc' },
  [CAR_SORT.YEAR_NEW]: { column: 'vehicles.year', order: 'desc' },
};

function selectListedCars() {
  return db('vehicles')
    .join('branches', 'branches.id', 'vehicles.branchId')
    .where({ 'vehicles.status': VEHICLE_STATUS.READY_FOR_SALE, 'vehicles.isDeleted': false });
}

function addFilters(query, filters) {
  if (filters.keyword) {
    query.whereRaw(
      "concat_ws(' ', vehicles.make, vehicles.model, vehicles.variant, vehicles.description) ILIKE ?",
      [`%${filters.keyword}%`],
    );
  }

  if (filters.make) {
    query.whereILike('vehicles.make', `%${filters.make}%`);
  }

  if (filters.model) {
    query.whereILike('vehicles.model', `%${filters.model}%`);
  }

  if (filters.yearFrom) {
    query.where('vehicles.year', '>=', filters.yearFrom);
  }

  if (filters.yearTo) {
    query.where('vehicles.year', '<=', filters.yearTo);
  }

  if (filters.minPrice) {
    query.where('vehicles.sellingPrice', '>=', filters.minPrice);
  }

  if (filters.maxPrice) {
    query.where('vehicles.sellingPrice', '<=', filters.maxPrice);
  }

  if (filters.fuel) {
    query.where('vehicles.fuelType', filters.fuel);
  }

  if (filters.variant) {
    query.whereILike('vehicles.variant', `%${filters.variant}%`);
  }

  if (filters.transmission) {
    query.where('vehicles.transmission', filters.transmission);
  }

  if (filters.bodyType) {
    query.where('vehicles.bodyType', filters.bodyType);
  }

  if (filters.minMileage) {
    query.where('vehicles.mileageKm', '>=', filters.minMileage);
  }

  if (filters.maxMileage) {
    query.where('vehicles.mileageKm', '<=', filters.maxMileage);
  }

  if (filters.minEngine) {
    query.where('vehicles.engineCc', '>=', filters.minEngine);
  }

  if (filters.maxEngine) {
    query.where('vehicles.engineCc', '<=', filters.maxEngine);
  }

  if (filters.colour) {
    query.whereILike('vehicles.colour', `%${filters.colour}%`);
  }

  if (filters.city) {
    query.where('branches.city', filters.city);
  }

  if (filters.branchId) {
    query.where('vehicles.branchId', filters.branchId);
  }

  return query;
}

export function findReportResults(inspectionId) {
  return db('inspectionResults')
    .join('checklistItems', 'checklistItems.id', 'inspectionResults.checklistItemId')
    .where({ inspectionId: inspectionId })
    .select([
      'checklistItems.id',
      'checklistItems.category',
      'checklistItems.name',
      'inspectionResults.result',
      'inspectionResults.remarks',
    ])
    .orderBy('checklistItems.sortOrder');
}

export async function listCars(filters) {
  const countRow = await addFilters(selectListedCars(), filters)
    .count('vehicles.id as total')
    .first();
  const total = countRow.total;

  const sort = SORTS[filters.sort];
  const cars = await addFilters(selectListedCars(), filters)
    .leftJoin('vehiclePhotos', (join) => {
      join.on('vehiclePhotos.vehicleId', 'vehicles.id').andOnVal('vehiclePhotos.isCover', true);
    })
    .select([...LIST_COLUMNS, 'vehiclePhotos.filePath as coverPhoto'])
    .orderBy(sort.column, sort.order)
    .orderBy('vehicles.id', 'desc')
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);

  const totalPages = Math.ceil(total / filters.limit);

  return {
    data: cars,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: total,
      totalPages: totalPages,
    },
  };
}

export async function loadListedCar(vehicleId) {
  const car = await selectListedCars()
    .where('vehicles.id', vehicleId)
    .select([
      ...LIST_COLUMNS,
      'vehicles.bodyType',
      'vehicles.engineCc',
      'vehicles.description',
    ])
    .first();

  if (!car) {
    throw new ApiError(404, 'This car is not for sale.');
  }

  return car;
}

export async function getCar(vehicleId) {
  const car = await loadListedCar(vehicleId);
  const photos = await findVehiclePhotos(vehicleId);
  return { ...car, photos: photos };
}

export async function getCarReport(vehicleId) {
  await loadListedCar(vehicleId);

  const inspection = await db('inspections')
    .where({ vehicleId: vehicleId, status: INSPECTION_STATUS.APPROVED })
    .select(['id', 'mileageKm', 'documentsVerified', 'damageNotes', 'submittedAt'])
    .orderBy('id', 'desc')
    .first();

  if (!inspection) {
    throw new ApiError(404, 'No inspection report yet.');
  }

  const results = await findReportResults(inspection.id);
  const photos = await findPhotos(inspection.id);

  return {
    inspectedAt: inspection.submittedAt,
    mileageKm: inspection.mileageKm,
    documentsVerified: inspection.documentsVerified,
    damageNotes: inspection.damageNotes,
    results: results,
    photos: photos,
  };
}

export async function getCarReportPdf(vehicleId) {
  const car = await loadListedCar(vehicleId);
  const report = await getCarReport(vehicleId);

  let docsVerifiedText = 'No';
  if (report.documentsVerified) {
    docsVerifiedText = 'Yes';
  }

  return {
    fileName: `inspection-report-${vehicleId}.pdf`,
    title: `${car.year} ${car.make} ${car.model}`,
    facts: [
      ['Branch', `${car.branchName}, ${car.branchCity}`],
      ['Inspected on', formatDateForPeople(report.inspectedAt)],
      ['Mileage', `${report.mileageKm} km`],
      ['Documents verified', docsVerifiedText],
    ],
    documentNotes: null,
    damageNotes: report.damageNotes,
    results: report.results,
    photos: report.photos,
  };
}
