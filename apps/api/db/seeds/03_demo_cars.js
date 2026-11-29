import { copyPictures } from '../copyPictures.js';
import { DEMO_CARS, DEMO_FINDINGS } from '../demoCars.js';

// The rows are written directly, with their history, acquisition and inspection, so that they
// agree with each other. Seed 01 empties the tables first.
const ONE_DAY = 24 * 60 * 60 * 1000;

// The steps a car went through before its status. Each step is one history row, a day apart.
const STEPS = {
  received: ['received'],
  under_inspection: ['received', 'under_inspection'],
  rejected: ['received', 'under_inspection', 'rejected'],
  reconditioning: ['received', 'under_inspection', 'reconditioning'],
  ready_for_sale: ['received', 'under_inspection', 'ready_for_sale'],
};

function addDays(date, days) {
  return new Date(date.getTime() + days * ONE_DAY);
}

async function insertCar(knex, demo, branchId, chassisNumber, receivedAt) {
  const [make, model, year, mileageKm, fuelType, transmission, colour] = demo.car;
  const [variant, bodyType, engineCc] = demo.details;
  const isListed = demo.status === 'ready_for_sale';
  const [vehicle] = await knex('vehicles')
    .insert({
      branch_id: branchId,
      make,
      model,
      year,
      mileage_km: mileageKm,
      fuel_type: fuelType,
      transmission,
      colour,
      variant,
      body_type: bodyType,
      engine_cc: engineCc,
      registration_no: demo.plate,
      chassis_no: chassisNumber,
      description: demo.description ?? null,
      status: demo.status,
      selling_price: demo.price ?? null,
      received_at: receivedAt,
      listed_at: isListed ? addDays(receivedAt, 2) : null,
    })
    .returning(['id', 'mileage_km']);
  return vehicle;
}

async function insertHistory(knex, vehicleId, status, receivedAt, staffId) {
  let fromStatus = null;
  let day = 0;
  for (const toStatus of STEPS[status]) {
    await knex('vehicle_status_history').insert({
      vehicle_id: vehicleId,
      from_status: fromStatus,
      to_status: toStatus,
      changed_by: staffId,
      note: 'Demo data',
      created_at: addDays(receivedAt, day),
    });
    fromStatus = toStatus;
    day = day + 1;
  }
}

// An approved inspection with an answer for every checklist item.
async function insertInspection(knex, { vehicle, people, template, checklist, receivedAt }) {
  const [inspection] = await knex('inspections')
    .insert({
      vehicle_id: vehicle.id,
      inspector_id: people.staffId,
      mileage_km: vehicle.mileage_km,
      documents_verified: true,
      damage_notes: template.damageNotes,
      status: 'approved',
      submitted_at: addDays(receivedAt, 1),
      reviewed_by: people.managerId,
      reviewed_at: addDays(receivedAt, 2),
    })
    .returning('id');

  const results = checklist.map((item, place) => {
    const [result, remarks] = template.findings[place] ?? ['good', null];
    return { inspection_id: inspection.id, checklist_item_id: item.id, result, remarks };
  });
  await knex('inspection_results').insert(results);
  return inspection;
}

// The listing and the inspection get their own copies: removing a listing photo deletes its file.
async function insertPhotos(knex, vehicleId, inspectionId, picture) {
  const captions = ['Left side', 'Front', 'Rear', 'Front wheel and tyre'];
  for (const [place, fileName] of (await copyPictures(picture)).entries()) {
    await knex('vehicle_photos').insert({
      vehicle_id: vehicleId,
      file_path: fileName,
      sort_order: place,
      is_cover: place === 0,
    });
  }
  for (const [place, fileName] of (await copyPictures(picture)).entries()) {
    await knex('inspection_photos').insert({
      inspection_id: inspectionId,
      file_path: fileName,
      caption: captions[place],
    });
  }
}

// The staff member and the manager of one branch.
async function findPeople(knex, branchNumber) {
  const staff = await knex('users')
    .where({ email: `staff${branchNumber}@vehicle360.test` })
    .first();
  const manager = await knex('users')
    .where({ email: `manager${branchNumber}@vehicle360.test` })
    .first();
  return { staffId: staff.id, managerId: manager.id };
}

async function addDemoCar(trx, demo, place, shared) {
  // The newest demo car arrived 3 days ago; the others spread back over about 100 days.
  const receivedAt = addDays(new Date(), -3 - place * 7);
  const chassisNumber = `DEMO${String(place + 1).padStart(6, '0')}`;
  const branchId = shared.branches[demo.branch - 1].id;
  const { checklist } = shared;
  const people = await findPeople(trx, demo.branch);

  const vehicle = await insertCar(trx, demo, branchId, chassisNumber, receivedAt);
  await insertHistory(trx, vehicle.id, demo.status, receivedAt, people.staffId);
  if (!demo.price) return;

  const template = DEMO_FINDINGS[place % DEMO_FINDINGS.length];
  const details = { vehicle, people, template, checklist, receivedAt };
  const inspection = await insertInspection(trx, details);
  const steps = ['started', 'submitted', 'approved'];
  const doers = [people.staffId, people.staffId, people.managerId];
  for (const [day, action] of steps.entries()) {
    await trx('inspection_events').insert({
      inspection_id: inspection.id,
      action,
      user_id: doers[day],
      created_at: addDays(receivedAt, day),
    });
  }
  await trx('acquisitions').insert({
    vehicle_id: vehicle.id,
    type: 'purchase',
    purchase_price: Math.round(demo.price * 0.9),
    approved_by: people.managerId,
  });
  await trx('price_changes').insert({
    vehicle_id: vehicle.id,
    new_price: demo.price,
    reason: 'Price set at the approval',
    changed_by: people.managerId,
    created_at: addDays(receivedAt, 2),
  });
  if (demo.picture) {
    await insertPhotos(trx, vehicle.id, inspection.id, demo.picture);
  }
}

// One transaction: either every demo car is saved or none is.
export async function seed(knex) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The demo seed never runs in production.');
  }
  await knex.transaction(async (trx) => {
    const shared = {
      branches: await trx('branches').orderBy('id'),
      checklist: await trx('checklist_items').orderBy('sort_order'),
    };
    for (const [place, demo] of DEMO_CARS.entries()) {
      await addDemoCar(trx, demo, place, shared);
    }
  });
}
