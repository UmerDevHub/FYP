import { CAR_SORT, INSPECTION_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { getRating } from '@v360/shared/inspectionScore';
import { db } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';
import { carWord, formatDateForPeople, maskNumber } from '../../lib/formatForPeople.js';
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
  'vehicles.engineCc',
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
      'checklistItems.groupName',
      'checklistItems.name',
      'checklistItems.goodLabel',
      'checklistItems.fairLabel',
      'checklistItems.poorLabel',
      'inspectionResults.result',
      'inspectionResults.remarks',
    ])
    .orderBy('checklistItems.sortOrder');
}

// The rating of each car, by car id. A car without an approved inspection is not in the answer.
export async function findRatings(vehicleIds) {
  const answers = await db('inspections')
    .join('inspectionResults', 'inspectionResults.inspectionId', 'inspections.id')
    .join('checklistItems', 'checklistItems.id', 'inspectionResults.checklistItemId')
    .whereIn('inspections.vehicleId', vehicleIds)
    .where('inspections.status', INSPECTION_STATUS.APPROVED)
    .select([
      'inspections.vehicleId',
      'inspections.id as inspectionId',
      'checklistItems.category',
      'inspectionResults.result',
    ])
    .orderBy('inspections.id', 'desc');

  // The newest inspection of a car comes first; answers of an older one are left out.
  const reports = {};
  for (const answer of answers) {
    const report = (reports[answer.vehicleId] ??= {
      inspectionId: answer.inspectionId,
      results: [],
    });
    if (report.inspectionId === answer.inspectionId) {
      report.results.push(answer);
    }
  }

  const ratings = {};
  for (const [vehicleId, report] of Object.entries(reports)) {
    ratings[vehicleId] = getRating(report.results);
  }
  return ratings;
}

export async function countPhotos(vehicleIds) {
  const rows = await db('vehiclePhotos')
    .whereIn('vehicleId', vehicleIds)
    .groupBy('vehicleId')
    .select('vehicleId')
    .count('id as total');

  const counts = {};
  for (const row of rows) {
    counts[row.vehicleId] = Number(row.total);
  }
  return counts;
}

const FACETS = ['make', 'model', 'city', 'fuelType', 'transmission', 'bodyType', 'colour'];

// How many cars are for sale per make, city and so on, for the filter list. Biggest first.
export async function getCarFacets() {
  const cars = await selectListedCars().select([
    'vehicles.make',
    'vehicles.model',
    'vehicles.fuelType',
    'vehicles.transmission',
    'vehicles.bodyType',
    'vehicles.colour',
    'vehicles.year',
    'branches.city',
  ]);

  const facets = { total: cars.length };
  for (const name of FACETS) {
    const counts = new Map();
    for (const car of cars) {
      if (!car[name]) continue;
      const entry = counts.get(car[name]) ?? { value: car[name], count: 0 };
      // A model is only useful together with its make.
      if (name === 'model') entry.make = car.make;
      entry.count += 1;
      counts.set(car[name], entry);
    }
    facets[name] = [...counts.values()].sort(
      (a, b) => b.count - a.count || a.value.localeCompare(b.value),
    );
  }
  facets.year = [...new Set(cars.map((car) => car.year))].sort((a, b) => b - a);
  return facets;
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

  const vehicleIds = cars.map((car) => car.id);
  const ratings = await findRatings(vehicleIds);
  const photoCounts = await countPhotos(vehicleIds);

  return {
    data: cars.map((car) => ({
      ...car,
      rating: ratings[car.id] ?? null,
      photoCount: photoCounts[car.id] ?? 0,
    })),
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
      'vehicles.description',
      'branches.phone as branchPhone',
      'branches.address as branchAddress',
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

// The numbers that identify a car are masked here, so the full ones never leave the server.
async function findMaskedNumbers(vehicleId) {
  const car = await db('vehicles')
    .where({ id: vehicleId })
    .select(['chassisNo', 'registrationNo'])
    .first();

  return {
    chassisNo: maskNumber(car.chassisNo),
    registrationNo: maskNumber(car.registrationNo),
  };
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
  const numbers = await findMaskedNumbers(vehicleId);

  return {
    ...numbers,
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
    title: `${car.make} ${car.model} ${car.year}`,
    inspectedAt: report.inspectedAt,
    facts: [
      ['Dealer', `AK Motors ${car.branchName}`],
      ['Engine capacity', car.engineCc ? `${car.engineCc} cc` : 'Not recorded'],
      ['Mileage', `${report.mileageKm.toLocaleString('en-US')} km`],
      ['Transmission', carWord(car.transmission)],
      ['Inspection date', formatDateForPeople(report.inspectedAt)],
      ['Chassis no', report.chassisNo],
      ['Registration no', report.registrationNo],
      ['Fuel type', carWord(car.fuelType)],
      ['Colour', car.colour],
      ['Location', car.branchCity],
      ['Documents verified', docsVerifiedText],
    ],
    documentNotes: null,
    damageNotes: report.damageNotes,
    results: report.results,
    photos: report.photos,
  };
}
