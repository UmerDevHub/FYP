import { CAR_SORT, INSPECTION_STATUS, VEHICLE_STATUS } from '@v360/shared/constants';
import { db } from '../../config/db.js';

// SQL only. Every column is named here, so a private column can never reach a public answer
// (no registration or chassis number, no acquisition, no manager remarks).
const LIST_COLUMNS = [
  'vehicles.id',
  'vehicles.make',
  'vehicles.model',
  'vehicles.variant',
  'vehicles.year',
  'vehicles.mileageKm',
  'vehicles.fuelType',
  'vehicles.transmission',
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

// FR-CU-01: only Ready for sale and not deleted.
function selectListedCars() {
  return db('vehicles')
    .join('branches', 'branches.id', 'vehicles.branchId')
    .where({ 'vehicles.status': VEHICLE_STATUS.READY_FOR_SALE, 'vehicles.isDeleted': false });
}

// FR-CU-02: every chosen filter makes the list shorter.
function addFilters(query, filters) {
  if (filters.keyword) {
    // "toyota corolla" matches, because the words of the car are read as one text.
    query.whereRaw(
      "concat_ws(' ', vehicles.make, vehicles.model, vehicles.variant, vehicles.description) ILIKE ?",
      [`%${filters.keyword}%`],
    );
  }
  if (filters.make) query.whereILike('vehicles.make', `%${filters.make}%`);
  if (filters.model) query.whereILike('vehicles.model', `%${filters.model}%`);
  if (filters.yearFrom) query.where('vehicles.year', '>=', filters.yearFrom);
  if (filters.yearTo) query.where('vehicles.year', '<=', filters.yearTo);
  if (filters.minPrice) query.where('vehicles.sellingPrice', '>=', filters.minPrice);
  if (filters.maxPrice) query.where('vehicles.sellingPrice', '<=', filters.maxPrice);
  if (filters.fuel) query.where('vehicles.fuelType', filters.fuel);
  if (filters.variant) query.whereILike('vehicles.variant', `%${filters.variant}%`);
  if (filters.transmission) query.where('vehicles.transmission', filters.transmission);
  if (filters.bodyType) query.where('vehicles.bodyType', filters.bodyType);
  if (filters.minMileage) query.where('vehicles.mileageKm', '>=', filters.minMileage);
  if (filters.maxMileage) query.where('vehicles.mileageKm', '<=', filters.maxMileage);
  if (filters.minEngine) query.where('vehicles.engineCc', '>=', filters.minEngine);
  if (filters.maxEngine) query.where('vehicles.engineCc', '<=', filters.maxEngine);
  if (filters.colour) query.whereILike('vehicles.colour', `%${filters.colour}%`);
  if (filters.city) query.where('branches.city', filters.city);
  if (filters.branchId) query.where('vehicles.branchId', filters.branchId);
  return query;
}

export async function countListedCars(filters) {
  const query = addFilters(selectListedCars(), filters);
  const row = await query.count('vehicles.id as total').first();
  return row.total;
}

export function findListedCars(filters) {
  const sort = SORTS[filters.sort];
  return addFilters(selectListedCars(), filters)
    .leftJoin('vehiclePhotos', (join) => {
      join.on('vehiclePhotos.vehicleId', 'vehicles.id').andOnVal('vehiclePhotos.isCover', true);
    })
    .select([...LIST_COLUMNS, 'vehiclePhotos.filePath as coverPhoto'])
    .orderBy(sort.column, sort.order)
    .orderBy('vehicles.id', 'desc')
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);
}

export function findListedCar(vehicleId) {
  return selectListedCars()
    .where('vehicles.id', vehicleId)
    .select([
      ...LIST_COLUMNS,
      'vehicles.colour',
      'vehicles.bodyType',
      'vehicles.engineCc',
      'vehicles.description',
    ])
    .first();
}

// FR-CU-05: only the approved inspection.
export function findApprovedInspection(vehicleId) {
  return db('inspections')
    .where({ vehicleId, status: INSPECTION_STATUS.APPROVED })
    .select(['id', 'mileageKm', 'documentsVerified', 'damageNotes', 'submittedAt'])
    .orderBy('id', 'desc')
    .first();
}

export function findReportResults(inspectionId) {
  return db('inspectionResults')
    .join('checklistItems', 'checklistItems.id', 'inspectionResults.checklistItemId')
    .where({ inspectionId })
    .select([
      'checklistItems.id',
      'checklistItems.category',
      'checklistItems.name',
      'inspectionResults.result',
      'inspectionResults.remarks',
    ])
    .orderBy('checklistItems.sortOrder');
}
