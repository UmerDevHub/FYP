import bcrypt from 'bcryptjs';
import { LIMITS } from '@v360/shared/constants';
import { copyPictures } from '../copyPictures.js';
import { DEMO_NAMES, DEMO_PASSWORD } from './01_demo_data.js';

// The rest of the demo: sell requests and appointments of ten customers (addDemoRequests), two
// repair costs and a returned inspection.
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

  const fileNames = await copyPictures('corolla-gli', 'inspection-returned-toyota-corolla-xli');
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

// ---------------------------------------------------------------------------------------------
// The requests of the customers. Every branch has requests to decide, cars to receive and
// bookings to confirm, so each step of the work can be shown. The phone numbers are made up.
// ---------------------------------------------------------------------------------------------

const CUSTOMERS = [
  { name: 'Hamza Raza', email: 'hamza.raza@vehicle360.test', phone: '03015550142' },
  { name: 'Sana Farooq', email: 'sana.farooq@vehicle360.test', phone: '03125550177' },
  { name: 'Bilal Chaudhry', email: 'bilal.chaudhry@vehicle360.test', phone: '03335550163' },
  { name: 'Zainab Hussain', email: 'zainab.hussain@vehicle360.test', phone: '03455550118' },
  { name: 'Usman Ghani', email: 'usman.ghani@vehicle360.test', phone: '03215550199' },
  { name: 'Maryam Anwar', email: 'maryam.anwar@vehicle360.test', phone: '03005550126' },
  { name: 'Talha Mehmood', email: 'talha.mehmood@vehicle360.test', phone: '03025550184' },
  { name: 'Nimra Yousaf', email: 'nimra.yousaf@vehicle360.test', phone: '03155550137' },
  { name: 'Rizwan Akhtar', email: 'rizwan.akhtar@vehicle360.test', phone: '03345550171' },
];

// branch: 1, 2 or 3 (the order of the branches). daysAgo: when the customer sent it.
// A pending request waits for the manager, an accepted one waits for the car to arrive.
const SELL_REQUESTS = [
  {
    customer: 'hamza.raza',
    branch: 2,
    make: 'Suzuki',
    model: 'Swift DLX',
    year: 2019,
    mileageKm: 41000,
    price: 3950000,
    description:
      'First owner, bought new from the dealer. Full service history at Suzuki. Original paint, no accident. Alloy rims and a new battery.',
    status: 'pending',
    daysAgo: 0,
  },
  {
    customer: 'sana.farooq',
    branch: 3,
    make: 'Honda',
    model: 'City 1.3 i-VTEC',
    year: 2016,
    mileageKm: 88000,
    price: 3300000,
    description:
      'Single owner, family used. Manual, petrol. All parts genuine, tyres have about 70% life left. Token tax is paid.',
    status: 'pending',
    daysAgo: 1,
  },
  {
    customer: 'bilal.chaudhry',
    branch: 3,
    make: 'Toyota',
    model: 'Yaris ATIV X CVT',
    year: 2021,
    mileageKm: 29000,
    price: 4850000,
    description:
      'Bumper to bumper original, maintained by the company workshop. Push start and reverse camera. Selling because I am moving abroad.',
    status: 'pending',
    daysAgo: 1,
  },
  {
    customer: 'zainab.hussain',
    branch: 2,
    make: 'Kia',
    model: 'Sportage Alpha',
    year: 2020,
    mileageKm: 52000,
    price: 7500000,
    description:
      'Bought from the dealer, all papers available. Sunroof and leather seats. No repaint, one small scratch on the rear bumper.',
    status: 'pending',
    daysAgo: 2,
  },
  {
    customer: 'usman.ghani',
    branch: 1,
    make: 'Suzuki',
    model: 'Cultus VXL',
    year: 2018,
    mileageKm: 63000,
    price: 2450000,
    description: 'Second owner. AC and heater work well. New tyres were fitted last month.',
    status: 'pending',
    daysAgo: 2,
  },
  {
    customer: 'maryam.anwar',
    branch: 1,
    make: 'Toyota',
    model: 'Corolla Altis 1.6',
    year: 2017,
    mileageKm: 76000,
    price: 4550000,
    description:
      'Well kept, serviced every 5,000 km. Original radio and cruise control. Accident free.',
    status: 'pending',
    daysAgo: 3,
  },
  {
    customer: 'talha.mehmood',
    branch: 2,
    make: 'Suzuki',
    model: 'Wagon R VXL',
    year: 2017,
    mileageKm: 58000,
    price: 2250000,
    description: 'Used by my wife for the city only. Genuine paint, service book available.',
    status: 'pending',
    daysAgo: 3,
  },
  {
    customer: 'nimra.yousaf',
    branch: 3,
    make: 'Hyundai',
    model: 'Tucson GLS',
    year: 2019,
    mileageKm: 47000,
    price: 6950000,
    description: 'Single owner, always parked in the garage. Panoramic roof, no accident.',
    status: 'accepted',
    daysAgo: 6,
    decidedDaysAgo: 4,
  },
  {
    customer: 'rizwan.akhtar',
    branch: 2,
    make: 'Toyota',
    model: 'Corolla XLi',
    year: 2014,
    mileageKm: 98000,
    price: 3150000,
    description: 'Petrol, manual. Engine and gearbox are good, only small dents on the doors.',
    status: 'accepted',
    daysAgo: 5,
    decidedDaysAgo: 3,
  },
  {
    customer: 'rizwan.akhtar',
    branch: 1,
    make: 'Suzuki',
    model: 'Alto VX',
    year: 2009,
    mileageKm: 168000,
    price: 1050000,
    description: 'Running condition, new battery. Price is a little negotiable.',
    status: 'rejected',
    reason: 'We do not take cars older than 15 years at the moment.',
    daysAgo: 12,
    decidedDaysAgo: 10,
  },
  {
    customer: 'talha.mehmood',
    branch: 3,
    make: 'Honda',
    model: 'Civic Oriel',
    year: 2011,
    mileageKm: 210000,
    price: 2600000,
    description: 'Automatic, petrol. Engine was overhauled two years ago.',
    status: 'rejected',
    reason:
      'The mileage is too high for the price you asked. You are welcome to send a new request with a price closer to the market.',
    daysAgo: 9,
    decidedDaysAgo: 8,
  },
  {
    customer: 'sana.farooq',
    branch: 1,
    make: 'Toyota',
    model: 'Passo X',
    year: 2016,
    mileageKm: 71000,
    price: 2350000,
    description: 'Imported, auction sheet available. Fresh import documents are complete.',
    status: 'rejected',
    reason: 'We already have enough cars of this model in stock at this branch.',
    daysAgo: 7,
    decidedDaysAgo: 6,
  },
];

// vehicle: which ready-for-sale car of the branch (0 is the first). The test drive of a car in
// the stock needs one. An inspection is for the own car of the customer. staffBooked: it was
// booked by phone, so the customer has no account.
const APPOINTMENTS = [
  {
    customer: 'hamza.raza',
    branch: 2,
    type: 'test_drive',
    status: 'requested',
    vehicle: 0,
    days: 1,
    time: '15:00',
  },
  {
    customer: 'sana.farooq',
    branch: 3,
    type: 'inspection',
    status: 'requested',
    car: { make: 'Honda', model: 'City', year: 2016, registrationNo: 'LEB-16-3321' },
    days: 1,
    time: '11:00',
  },
  {
    customer: 'bilal.chaudhry',
    branch: 3,
    type: 'test_drive',
    status: 'confirmed',
    vehicle: 1,
    days: 2,
    time: '17:00',
  },
  {
    customer: 'zainab.hussain',
    branch: 2,
    type: 'inspection',
    status: 'confirmed',
    car: { make: 'Kia', model: 'Sportage', year: 2020, registrationNo: 'LEC-20-1175' },
    days: 2,
    time: '12:00',
  },
  {
    customer: 'usman.ghani',
    branch: 1,
    type: 'test_drive',
    status: 'requested',
    vehicle: 1,
    days: 4,
    time: '16:00',
  },
  {
    staffBooked: { name: 'Tariq Mehmood', phone: '03125550190' },
    branch: 1,
    type: 'test_drive',
    status: 'confirmed',
    vehicle: 0,
    days: 3,
    time: '10:00',
  },
  {
    customer: 'maryam.anwar',
    branch: 1,
    type: 'test_drive',
    status: 'completed',
    vehicle: 0,
    days: -3,
    time: '12:00',
  },
  {
    customer: 'nimra.yousaf',
    branch: 3,
    type: 'test_drive',
    status: 'cancelled',
    vehicle: 0,
    days: 6,
    time: '13:00',
    cancelReason: 'My plans changed. I will visit the branch next week.',
  },
];

// The customers of the demo, with their names. A name that exists is not changed twice.
async function addCustomers(trx) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, LIMITS.BCRYPT_COST);
  const byName = {};

  for (const customer of CUSTOMERS) {
    let user = await trx('users').where({ email: customer.email }).first();
    if (!user) {
      const rows = await trx('users')
        .insert({
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          role: 'customer',
          password_hash: passwordHash,
        })
        .returning('*');
      user = rows[0];
    }
    byName[customer.email.split('@')[0]] = user;
  }

  // The staff and the first customer get their real names. The e-mail of a login never changes.
  for (const [email, name] of Object.entries(DEMO_NAMES)) {
    await trx('users').where({ email: email }).update({ name: name });
  }
  return byName;
}

// A request that came in: it is in the activity log, and the managers of the branch are told.
async function addSellRequests(trx, customers, branches) {
  const managers = await trx('users').where({ role: 'branch_manager' });
  let added = 0;

  for (const demo of SELL_REQUESTS) {
    const customer = customers[demo.customer];
    const branch = branches[demo.branch - 1];
    const car = `${demo.year} ${demo.make} ${demo.model}`;

    const exists = await trx('sell_requests')
      .where({ customer_id: customer.id, make: demo.make, model: demo.model, year: demo.year })
      .first();
    if (exists) continue;

    const manager = managers.find((one) => one.branch_id === branch.id);
    const isDecided = demo.status !== 'pending';

    const rows = await trx('sell_requests')
      .insert({
        customer_id: customer.id,
        branch_id: branch.id,
        make: demo.make,
        model: demo.model,
        year: demo.year,
        mileage_km: demo.mileageKm,
        expected_price: demo.price,
        description: demo.description,
        status: demo.status,
        decision_reason: demo.reason,
        decided_by: isDecided ? manager.id : null,
        decided_at: isDecided ? daysAgo(demo.decidedDaysAgo) : null,
        created_at: daysAgo(demo.daysAgo),
      })
      .returning('id');
    const requestId = rows[0].id;

    await trx('activity_logs').insert({
      user_id: customer.id,
      action: 'sell_request_sent',
      entity_type: 'sellRequest',
      entity_id: requestId,
      created_at: daysAgo(demo.daysAgo),
    });

    if (!isDecided) {
      // Only the newest ones are still unread
      await trx('notifications').insert({
        user_id: manager.id,
        title: 'New sell request',
        message: `${customer.name} wants to sell a ${car} at ${branch.name}.`,
        link: '/staff/sell-requests',
        is_read: demo.daysAgo > 1,
        created_at: daysAgo(demo.daysAgo),
      });
    }

    if (isDecided) {
      await trx('activity_logs').insert({
        user_id: manager.id,
        action: 'status_change',
        entity_type: 'sellRequest',
        entity_id: requestId,
        old_value: JSON.stringify({ status: 'pending' }),
        new_value: JSON.stringify({ status: demo.status }),
        created_at: daysAgo(demo.decidedDaysAgo),
      });

      let title = 'Sell request not accepted';
      let message = `${branch.name} could not accept your request for the ${car}. Reason: ${demo.reason}`;
      if (demo.status === 'accepted') {
        title = 'Sell request accepted';
        message = `${branch.name} accepted your request for the ${car}. Please bring the car to the branch.`;
      }
      await trx('notifications').insert({
        user_id: customer.id,
        title: title,
        message: message,
        link: '/my-requests',
        is_read: demo.decidedDaysAgo > 5,
        created_at: daysAgo(demo.decidedDaysAgo),
      });
    }
    added += 1;
  }
  return added;
}

// Bookings of the customers: test drives of cars in the stock, and inspections of their own car.
async function addAppointments(trx, customers, branches) {
  const staffList = await trx('users').where({ role: 'sales_staff' });
  let added = 0;

  for (const demo of APPOINTMENTS) {
    const branch = branches[demo.branch - 1];
    const customer = customers[demo.customer];
    const staff = staffList.find((one) => one.branch_id === branch.id);

    let vehicleId = null;
    if (demo.type === 'test_drive') {
      const readyCars = await trx('vehicles')
        .where({ status: 'ready_for_sale', branch_id: branch.id })
        .orderBy('id');
      if (readyCars.length === 0) continue;
      vehicleId = readyCars[demo.vehicle % readyCars.length].id;
    }

    const slot = makeSlot(demo.days, demo.time);
    const who = {};
    if (customer) {
      who.customer_id = customer.id;
    } else {
      who.contact_name = demo.staffBooked.name;
      who.contact_phone = demo.staffBooked.phone;
    }

    // Do not book the same thing twice
    const sameBooking = trx('appointments').where({ type: demo.type, branch_id: branch.id });
    if (customer) sameBooking.where({ customer_id: customer.id });
    else sameBooking.where({ contact_phone: demo.staffBooked.phone });
    if (vehicleId) sameBooking.where({ vehicle_id: vehicleId });
    else sameBooking.where({ car_registration_no: demo.car.registrationNo });
    if (await sameBooking.first()) continue;

    const row = {
      ...who,
      branch_id: branch.id,
      created_by: customer ? customer.id : staff.id,
      type: demo.type,
      status: demo.status,
      vehicle_id: vehicleId,
      cancel_reason: demo.cancelReason,
      slot_start: slot.slotStart,
      slot_end: slot.slotEnd,
    };
    if (demo.car) {
      row.car_make = demo.car.make;
      row.car_model = demo.car.model;
      row.car_year = demo.car.year;
      row.car_registration_no = demo.car.registrationNo;
    }
    await trx('appointments').insert(row);
    added += 1;
  }
  return added;
}

// Brings the requests and bookings up to date. Nothing is deleted, and what is there is not added
// again, so it also runs on a database that is already in use (db/addDemoCars.js).
export async function addDemoRequests(trx) {
  const branches = await trx('branches').orderBy('id');
  const customers = await addCustomers(trx);
  customers['customer'] = await trx('users').where({ email: 'customer@vehicle360.test' }).first();

  // The first three requests of the demo customer get a description like all the others.
  const oldRequests = [
    [
      'Vitz',
      'Imported, single owner. The rear bumper was painted once, everything else is original.',
    ],
    ['Mehran VXR', 'Petrol, manual. Used every day, the engine and the AC work well.'],
    ['Civic', 'An old model, but in good running condition.'],
  ];
  for (const [model, description] of oldRequests) {
    await trx('sell_requests')
      .where({ customer_id: customers['customer'].id, model: model })
      .whereNull('description')
      .update({ description: description });
  }

  const requests = await addSellRequests(trx, customers, branches);
  const appointments = await addAppointments(trx, customers, branches);
  return { requests: requests, appointments: appointments };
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
    await addDemoRequests(trx);
  });
}
