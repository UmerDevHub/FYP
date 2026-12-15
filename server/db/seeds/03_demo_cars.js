import { copyPictures, makeSlug } from '../copyPictures.js';
import { DEMO_CARS, DEMO_FINDINGS } from '../demoCars.js';

// Every demo car is saved with its history, acquisition and inspection, so that they agree with
// each other. Seed 01 and 02 run first and make the branches, users and checklist.
const ONE_DAY = 24 * 60 * 60 * 1000;

// The steps a car went through before its status. Each step is one history row, a day apart.
const STEPS = {
  received: ['received'],
  under_inspection: ['received', 'under_inspection'],
  rejected: ['received', 'under_inspection', 'rejected'],
  reconditioning: ['received', 'under_inspection', 'reconditioning'],
  ready_for_sale: ['received', 'under_inspection', 'ready_for_sale'],
};

// The report shows a photo beside a check when the name of the check is in the caption.
const PHOTO_CAPTIONS = [
  'Left side: Front Left Door, Rear Left Door',
  'Front: Front Bumper, Bonnet',
  'Rear: Rear Bumper, Boot Lid',
  'Front wheel: Front Left Tyre',
];

function addDays(date, days) {
  return new Date(date.getTime() + days * ONE_DAY);
}

// The staff member and the manager of one branch
async function findPeople(trx, branchNumber) {
  const staff = await trx('users')
    .where({ email: `staff${branchNumber}@vehicle360.test` })
    .first();
  const manager = await trx('users')
    .where({ email: `manager${branchNumber}@vehicle360.test` })
    .first();

  return { staffId: staff.id, managerId: manager.id };
}

async function insertVehicle(trx, demo, branchId, chassisNumber, receivedAt) {
  let description = null;
  if (demo.description) {
    description = demo.description;
  }

  let sellingPrice = null;
  if (demo.price) {
    sellingPrice = demo.price;
  }

  let listedAt = null;
  if (demo.status === 'ready_for_sale') {
    listedAt = addDays(receivedAt, 2);
  }

  const vehicles = await trx('vehicles')
    .insert({
      branch_id: branchId,
      make: demo.make,
      model: demo.model,
      variant: demo.variant,
      year: demo.year,
      mileage_km: demo.mileageKm,
      fuel_type: demo.fuelType,
      transmission: demo.transmission,
      body_type: demo.bodyType,
      engine_cc: demo.engineCc,
      colour: demo.colour,
      registration_no: demo.plate,
      chassis_no: chassisNumber,
      description: description,
      status: demo.status,
      selling_price: sellingPrice,
      received_at: receivedAt,
      listed_at: listedAt,
    })
    .returning(['id', 'mileage_km']);

  return vehicles[0];
}

// One history row for each step of the car, a day apart
async function insertHistory(trx, vehicleId, status, receivedAt, staffId) {
  let fromStatus = null;
  let day = 0;

  for (const toStatus of STEPS[status]) {
    await trx('vehicle_status_history').insert({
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

// An answer for every check: good, except the ones the template lists
function makeResults(inspectionId, template, checklist) {
  const rows = [];

  for (const item of checklist) {
    let result = 'good';
    let remarks = null;

    if (template.findings[item.name]) {
      [result, remarks] = template.findings[item.name];
    }

    rows.push({
      inspection_id: inspectionId,
      checklist_item_id: item.id,
      result: result,
      remarks: remarks,
    });
  }

  return rows;
}

// An approved inspection with an answer for every check
async function insertInspection(trx, vehicle, people, template, checklist, receivedAt) {
  const inspections = await trx('inspections')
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
  const inspection = inspections[0];

  await trx('inspection_results').insert(makeResults(inspection.id, template, checklist));

  return inspection;
}

// The listing and the inspection each get their own copies of the pictures:
// removing a listing photo deletes its file.
async function insertPhotos(trx, vehicleId, inspectionId, demo) {
  // For example: car-01-toyota-corolla-gli
  const carName = `${String(vehicleId).padStart(2, '0')}-${makeSlug(demo.make)}-${makeSlug(demo.model)}`;

  const listingFiles = await copyPictures(demo.picture, `car-${carName}`);
  let place = 0;
  for (const fileName of listingFiles) {
    await trx('vehicle_photos').insert({
      vehicle_id: vehicleId,
      file_path: fileName,
      sort_order: place,
      is_cover: place === 0,
    });
    place = place + 1;
  }

  const inspectionFiles = await copyPictures(demo.picture, `inspection-${carName}`);
  place = 0;
  for (const fileName of inspectionFiles) {
    await trx('inspection_photos').insert({
      inspection_id: inspectionId,
      file_path: fileName,
      caption: PHOTO_CAPTIONS[place],
    });
    place = place + 1;
  }
}

async function insertInspectionEvents(trx, inspectionId, people, receivedAt) {
  const events = [
    { action: 'started', userId: people.staffId },
    { action: 'submitted', userId: people.staffId },
    { action: 'approved', userId: people.managerId },
  ];

  let day = 0;
  for (const event of events) {
    await trx('inspection_events').insert({
      inspection_id: inspectionId,
      action: event.action,
      user_id: event.userId,
      created_at: addDays(receivedAt, day),
    });
    day = day + 1;
  }
}

// Also used by db/addDemoCars.js, which adds the cars that are missing to a database in use.
export async function addDemoCar(trx, demo, place, branches, checklist) {
  // The newest demo car arrived 3 days ago. The others are spread back over about 100 days.
  // A car can name its own day (daysAgo), so cars added later can still be the newest.
  const receivedAt = addDays(new Date(), -(demo.daysAgo ?? 3 + place * 7));
  const chassisNumber = `DEMO${String(place + 1).padStart(6, '0')}`;
  const branchId = branches[demo.branch - 1].id;
  const people = await findPeople(trx, demo.branch);

  const vehicle = await insertVehicle(trx, demo, branchId, chassisNumber, receivedAt);
  await insertHistory(trx, vehicle.id, demo.status, receivedAt, people.staffId);

  // A car without a price has not been approved yet, so it has no inspection and no acquisition.
  if (!demo.price) {
    return;
  }

  const template = DEMO_FINDINGS[place % DEMO_FINDINGS.length];
  const inspection = await insertInspection(trx, vehicle, people, template, checklist, receivedAt);
  await insertInspectionEvents(trx, inspection.id, people, receivedAt);

  // The company bought the car for 90 percent of the selling price.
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
    await insertPhotos(trx, vehicle.id, inspection.id, demo);
  }
}

// One transaction: either every demo car is saved or none is.
export async function seed(knex) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The demo seed never runs in production.');
  }

  await knex.transaction(async (trx) => {
    const branches = await trx('branches').orderBy('id');
    const checklist = await trx('checklist_items').where({ is_active: true }).orderBy('sort_order');

    let place = 0;
    for (const demo of DEMO_CARS) {
      await addDemoCar(trx, demo, place, branches, checklist);
      place = place + 1;
    }
  });
}
