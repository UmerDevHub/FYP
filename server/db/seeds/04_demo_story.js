import { copyPictures } from '../copyPictures.js';

// The rest of the demo: sell requests in three statuses, two repair costs, a returned inspection
// and three appointments.
const ONE_DAY = 24 * 60 * 60 * 1000;

function daysAgo(days) {
  return new Date(Date.now() - days * ONE_DAY);
}

// A pending request, an accepted one (the car has not arrived yet) and a rejected one
async function insertSellRequests(trx, customer, manager, branch) {
  await trx('sell_requests').insert({
    customer_id: customer.id,
    branch_id: branch.id,
    make: 'Toyota',
    model: 'Vitz',
    year: 2015,
    mileage_km: 98000,
    expected_price: 2900000,
    status: 'pending',
    created_at: daysAgo(1),
  });

  await trx('sell_requests').insert({
    customer_id: customer.id,
    branch_id: branch.id,
    decided_by: manager.id,
    make: 'Suzuki',
    model: 'Mehran VXR',
    year: 2017,
    mileage_km: 74000,
    expected_price: 1350000,
    status: 'accepted',
    decided_at: daysAgo(8),
    created_at: daysAgo(9),
  });

  await trx('sell_requests').insert({
    customer_id: customer.id,
    branch_id: branch.id,
    decided_by: manager.id,
    make: 'Honda',
    model: 'Civic',
    year: 2004,
    mileage_km: 265000,
    expected_price: 1900000,
    status: 'rejected',
    decision_reason: 'We do not take cars older than 15 years at the moment.',
    decided_at: daysAgo(18),
    created_at: daysAgo(20),
  });
}

// The timeline of a request is read from the activity log.
async function insertRequestLog(trx, manager) {
  const requests = await trx('sell_requests').whereNotNull('decided_at');

  for (const request of requests) {
    await trx('activity_logs').insert({
      user_id: manager.id,
      action: 'status_change',
      entity_type: 'sellRequest',
      entity_id: request.id,
      old_value: JSON.stringify({ status: 'pending' }),
      new_value: JSON.stringify({ status: request.status }),
      created_at: request.decided_at,
    });
  }
}

async function insertRepairCosts(trx, manager) {
  const vehicle = await trx('vehicles').where({ registration_no: 'LEC-20-872' }).first();

  await trx('repair_costs').insert({
    vehicle_id: vehicle.id,
    recorded_by: manager.id,
    description: 'Front brake pads changed',
    vendor: 'Wah Auto Workshop',
    amount: '14500.00',
    incurred_on: daysAgo(6),
  });

  await trx('repair_costs').insert({
    vehicle_id: vehicle.id,
    recorded_by: manager.id,
    description: 'Rear bumper painted',
    vendor: 'City Paint',
    amount: '22000.00',
    incurred_on: daysAgo(4),
  });
}

// An inspection that the manager sent back to the staff
async function insertReturnedInspection(trx, staff, manager) {
  const vehicle = await trx('vehicles').where({ registration_no: 'LEG-16-5518' }).first();
  const remarks = 'Check the CNG kit again and write what you saw.';

  const inspections = await trx('inspections')
    .insert({
      vehicle_id: vehicle.id,
      inspector_id: staff.id,
      mileage_km: vehicle.mileage_km,
      status: 'returned',
      submitted_at: daysAgo(2),
      reviewed_by: manager.id,
      reviewed_at: daysAgo(1),
      review_remarks: remarks,
    })
    .returning('id');
  const inspection = inspections[0];

  // It was submitted once, so it has every answer, four photos and its history.
  const checklist = await trx('checklist_items').orderBy('sort_order');
  const results = [];
  for (const item of checklist) {
    results.push({ inspection_id: inspection.id, checklist_item_id: item.id, result: 'good' });
  }
  await trx('inspection_results').insert(results);

  const fileNames = await copyPictures('sedan-white', 'inspection-returned-toyota-corolla-xli');
  for (const fileName of fileNames) {
    await trx('inspection_photos').insert({
      inspection_id: inspection.id,
      file_path: fileName,
    });
  }

  await trx('inspection_events').insert({
    inspection_id: inspection.id,
    action: 'started',
    user_id: staff.id,
    created_at: daysAgo(3),
  });
  await trx('inspection_events').insert({
    inspection_id: inspection.id,
    action: 'submitted',
    user_id: staff.id,
    created_at: daysAgo(2),
  });
  await trx('inspection_events').insert({
    inspection_id: inspection.id,
    action: 'returned',
    user_id: manager.id,
    remarks: remarks,
    created_at: daysAgo(1),
  });
}

// One slot of a day in Pakistan time, a number of days from now. The start is always in the future.
function makeSlot(days, time) {
  const day = new Date(Date.now() + days * ONE_DAY);
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(day);
  const slotStart = new Date(`${date}T${time}:00+05:00`);
  const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000);

  return { slotStart: slotStart, slotEnd: slotEnd };
}

// Three appointments of the customer: a requested test drive, a confirmed inspection of the own
// car that waits for the inspector, and a cancelled test drive.
async function insertAppointments(trx, customer, branch) {
  const car = await trx('vehicles')
    .where({ status: 'ready_for_sale', branch_id: branch.id })
    .first();

  const firstSlot = makeSlot(2, '11:00');
  await trx('appointments').insert({
    branch_id: branch.id,
    customer_id: customer.id,
    created_by: customer.id,
    type: 'test_drive',
    status: 'requested',
    vehicle_id: car.id,
    slot_start: firstSlot.slotStart,
    slot_end: firstSlot.slotEnd,
  });

  const secondSlot = makeSlot(3, '10:00');
  await trx('appointments').insert({
    branch_id: branch.id,
    customer_id: customer.id,
    created_by: customer.id,
    type: 'inspection',
    status: 'confirmed',
    car_make: 'Toyota',
    car_model: 'Passo',
    car_year: 2016,
    car_registration_no: 'LEB-16-7788',
    slot_start: secondSlot.slotStart,
    slot_end: secondSlot.slotEnd,
  });

  const thirdSlot = makeSlot(5, '14:00');
  await trx('appointments').insert({
    branch_id: branch.id,
    customer_id: customer.id,
    created_by: customer.id,
    type: 'test_drive',
    status: 'cancelled',
    vehicle_id: car.id,
    cancel_reason: 'I found another car.',
    slot_start: thirdSlot.slotStart,
    slot_end: thirdSlot.slotEnd,
  });
}

export async function seed(knex) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The demo seed never runs in production.');
  }

  await knex.transaction(async (trx) => {
    const customer = await trx('users').where({ email: 'customer@vehicle360.test' }).first();
    const manager = await trx('users').where({ email: 'manager1@vehicle360.test' }).first();
    const staff = await trx('users').where({ email: 'staff1@vehicle360.test' }).first();
    const branch = await trx('branches').orderBy('id').first();

    await insertSellRequests(trx, customer, manager, branch);
    await insertRequestLog(trx, manager);
    await insertRepairCosts(trx, manager);
    await insertReturnedInspection(trx, staff, manager);
    await insertAppointments(trx, customer, branch);
  });
}
