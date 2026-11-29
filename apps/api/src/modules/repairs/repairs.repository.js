import { db } from '../../config/db.js';

// SQL only.
export function findRepairCosts(vehicleId) {
  return db('repairCosts')
    .select([
      'id',
      'description',
      'vendor',
      'amount',
      // As text: a JavaScript Date would add a time zone and could show the day before.
      db.raw('incurred_on::text AS incurred_on'),
    ])
    .where({ vehicleId })
    .orderBy('id', 'desc');
}

// The database adds the money, so nothing is rounded in JavaScript. The answer is text.
export async function sumRepairCosts(vehicleId) {
  const row = await db('repairCosts').where({ vehicleId }).sum('amount as total').first();
  return row.total ?? '0.00';
}

export async function countRepairCosts(trx, vehicleId) {
  const row = await trx('repairCosts').where({ vehicleId }).count('id as total').first();
  return row.total;
}

export function insertRepairCost(trx, repairCost) {
  return trx('repairCosts').insert(repairCost);
}

// Locks the car until the transaction ends, so an item cannot be added while another
// manager marks the work complete.
export function lockVehicle(trx, vehicleId) {
  return trx('vehicles').where({ id: vehicleId, isDeleted: false }).forUpdate().first();
}
