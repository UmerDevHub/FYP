import { copyPictures } from '../copyPictures.js';

// The rest of the demo: sell requests in three statuses, two repair costs and a returned inspection.
const ONE_DAY = 24 * 60 * 60 * 1000;

function daysAgo(days) {
  return new Date(Date.now() - days * ONE_DAY);
}

async function insertSellRequests(trx, customer, manager, branch) {
  const shared = { customer_id: customer.id, branch_id: branch.id };
  const decision = { decided_by: manager.id };
  await trx('sell_requests').insert({
    ...shared,
    make: 'Toyota',
    model: 'Vitz',
    year: 2015,
    mileage_km: 98000,
    expected_price: 2900000,
    status: 'pending',
    created_at: daysAgo(1),
  });
  // Accepted 8 days ago, so the expiry job finds it.
  await trx('sell_requests').insert({
    ...shared,
    ...decision,
    make: 'Suzuki',
    model: 'Mehran VXR',
    year: 2017,
    mileage_km: 74000,
    expected_price: 1350000,
    status: 'accepted',
    decided_at: daysAgo(8),
    expires_at: daysAgo(1),
    created_at: daysAgo(9),
  });
  await trx('sell_requests').insert({
    ...shared,
    ...decision,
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
  const shared = { vehicle_id: vehicle.id, recorded_by: manager.id };
  await trx('repair_costs').insert([
    {
      ...shared,
      description: 'Front brake pads changed',
      vendor: 'Wah Auto Workshop',
      amount: '14500.00',
      incurred_on: daysAgo(6),
    },
    {
      ...shared,
      description: 'Rear bumper painted',
      vendor: 'City Paint',
      amount: '22000.00',
      incurred_on: daysAgo(4),
    },
  ]);
}

async function insertReturnedInspection(trx, staff, manager) {
  const vehicle = await trx('vehicles').where({ registration_no: 'LEG-16-5518' }).first();
  const [inspection] = await trx('inspections')
    .insert({
      vehicle_id: vehicle.id,
      inspector_id: staff.id,
      mileage_km: vehicle.mileage_km,
      status: 'returned',
      submitted_at: daysAgo(2),
      reviewed_by: manager.id,
      reviewed_at: daysAgo(1),
      review_remarks: 'Check the CNG kit again and write what you saw.',
    })
    .returning('id');

  // It was submitted once, so it has every answer, four photos and its history.
  for (const item of await trx('checklist_items')) {
    await trx('inspection_results').insert({
      inspection_id: inspection.id,
      checklist_item_id: item.id,
      result: 'good',
    });
  }
  for (const fileName of await copyPictures('sedan-white')) {
    await trx('inspection_photos').insert({ inspection_id: inspection.id, file_path: fileName });
  }
  await trx('inspection_events').insert([
    { inspection_id: inspection.id, action: 'started', user_id: staff.id, created_at: daysAgo(3) },
    {
      inspection_id: inspection.id,
      action: 'submitted',
      user_id: staff.id,
      created_at: daysAgo(2),
    },
    {
      inspection_id: inspection.id,
      action: 'returned',
      user_id: manager.id,
      remarks: 'Check the CNG kit again and write what you saw.',
      created_at: daysAgo(1),
    },
  ]);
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
  });
}
