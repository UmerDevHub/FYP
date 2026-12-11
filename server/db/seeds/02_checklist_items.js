// The 24 checklist items of an inspection, in 6 categories.
// AK Motors may change them later.
const CHECKLIST = [
  { category: 'Exterior', name: 'Body panels and dents' },
  { category: 'Exterior', name: 'Paint and repaint' },
  { category: 'Exterior', name: 'Windscreen and glass' },
  { category: 'Exterior', name: 'Lights and indicators' },
  { category: 'Exterior', name: 'Tyres and wheels' },
  { category: 'Exterior', name: 'Doors, boot and locks' },

  { category: 'Engine', name: 'Engine start and idle' },
  { category: 'Engine', name: 'Oil leaks' },
  { category: 'Engine', name: 'Coolant and radiator' },
  { category: 'Engine', name: 'Belts and hoses' },
  { category: 'Engine', name: 'Exhaust smoke' },

  { category: 'Transmission and brakes', name: 'Gear change' },
  { category: 'Transmission and brakes', name: 'Clutch or automatic shifting' },
  { category: 'Transmission and brakes', name: 'Brakes' },

  { category: 'Suspension and steering', name: 'Suspension and shocks' },
  { category: 'Suspension and steering', name: 'Steering' },
  { category: 'Suspension and steering', name: 'Wheel alignment' },

  { category: 'Interior', name: 'Seats and upholstery' },
  { category: 'Interior', name: 'Dashboard and gauges' },
  { category: 'Interior', name: 'Air conditioning' },
  { category: 'Interior', name: 'Windows and mirrors' },
  { category: 'Interior', name: 'Odometer working' },

  { category: 'Electrical', name: 'Battery' },
  { category: 'Electrical', name: 'Electrical accessories' },
];

export async function seed(knex) {
  // Start from an empty list, so the seed can run twice in a row.
  await knex.raw('TRUNCATE checklist_items RESTART IDENTITY CASCADE');

  // The first item gets sort_order 1, the second 2, and so on.
  const rows = [];
  let sortOrder = 1;
  for (const item of CHECKLIST) {
    rows.push({ category: item.category, name: item.name, sort_order: sortOrder });
    sortOrder = sortOrder + 1;
  }

  await knex('checklist_items').insert(rows);
}
