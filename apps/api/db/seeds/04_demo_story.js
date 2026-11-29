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
  await trx('inspections').insert({
    vehicle_id: vehicle.id,
    inspector_id: staff.id,
    mileage_km: vehicle.mileage_km,
    status: 'returned',
    submitted_at: daysAgo(2),
    reviewed_by: manager.id,
    reviewed_at: daysAgo(1),
    review_remarks: 'Check the CNG kit again and add a clear photo of the engine.',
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
    await insertRepairCosts(trx, manager);
    await insertReturnedInspection(trx, staff, manager);
  });
}
