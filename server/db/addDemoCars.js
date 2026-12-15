// Brings a database in use up to date with db/demoCars.js, without deleting anything:
// - a demo car that is missing is added, the same way seed 03 adds it;
// - a demo car that is there gets the new pictures (the files are replaced, the rows stay) and the
//   colour of those pictures.
// - the customers with their sell requests and bookings are added, as in seed 04.
// It also refreshes the copies in db/demo-uploads that a new server starts with.
//
// Run from the server folder: node --env-file-if-exists=.env db/addDemoCars.js
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import knex from 'knex';
import config from '../knexfile.js';
import { UPLOADS_DIR } from '../src/lib/files.js';
import { copyPictures, makeSlug } from './copyPictures.js';
import { DEMO_CARS } from './demoCars.js';
import { addDemoCar } from './seeds/03_demo_cars.js';
import { addDemoRequests } from './seeds/04_demo_story.js';

const DEMO_UPLOADS_DIR = path.resolve(import.meta.dirname, 'demo-uploads');
const VIEWS = ['side', 'front', 'rear', 'wheel'];

// The same plain connection as the seeds: snake_case names, no camelCase conversion.
const db = knex(config.development);

// For example "01-toyota-corolla-gli", as seed 03 names the files of a car
function makeCarName(vehicleId, demo) {
  return `${String(vehicleId).padStart(2, '0')}-${makeSlug(demo.make)}-${makeSlug(demo.model)}`;
}

// The pictures of a car that is there: only files the car still uses are replaced.
async function refreshPictures(trx, vehicle, demo) {
  const carName = makeCarName(vehicle.id, demo);
  const listed = await trx('vehicle_photos')
    .where({ vehicle_id: vehicle.id })
    .whereLike('file_path', `car-${carName}-%`)
    .first();
  if (listed) {
    await copyPictures(demo.picture, `car-${carName}`);
  }

  const inspected = await trx('inspection_photos')
    .join('inspections', 'inspections.id', 'inspection_photos.inspection_id')
    .where('inspections.vehicle_id', vehicle.id)
    .whereLike('inspection_photos.file_path', `inspection-${carName}-%`)
    .first();
  if (inspected) {
    await copyPictures(demo.picture, `inspection-${carName}`);
  }
}

// db/demo-uploads holds the files a fresh seed makes, named after the car's place in the list.
async function refreshDemoUploads() {
  await mkdir(DEMO_UPLOADS_DIR, { recursive: true });
  let place = 0;
  for (const demo of DEMO_CARS) {
    place = place + 1;
    if (!demo.picture || !demo.price) continue;
    const carName = makeCarName(place, demo);
    for (const view of VIEWS) {
      for (const prefix of ['car', 'inspection']) {
        await copyFile(
          path.join(import.meta.dirname, 'pictures', demo.picture, `${view}.jpg`),
          path.join(DEMO_UPLOADS_DIR, `${prefix}-${carName}-${view}.jpg`),
        );
      }
    }
  }
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The demo cars are never added in production.');
  }

  const added = [];
  const refreshed = [];
  let requests = { requests: 0, appointments: 0 };

  await db.transaction(async (trx) => {
    const branches = await trx('branches').orderBy('id');
    const checklist = await trx('checklist_items').where({ is_active: true }).orderBy('sort_order');

    let place = 0;
    for (const demo of DEMO_CARS) {
      const chassisNo = `DEMO${String(place + 1).padStart(6, '0')}`;
      const vehicle = await trx('vehicles').where({ chassis_no: chassisNo }).first();

      if (!vehicle) {
        await addDemoCar(trx, demo, place, branches, checklist);
        added.push(`${demo.make} ${demo.model}`);
      } else if (demo.picture) {
        await refreshPictures(trx, vehicle, demo);
        if (vehicle.colour !== demo.colour) {
          await trx('vehicles').where({ id: vehicle.id }).update({ colour: demo.colour });
        }
        refreshed.push(`${vehicle.id} ${demo.make} ${demo.model}`);
      }
      place = place + 1;
    }

    // The customers, their sell requests and their bookings
    requests = await addDemoRequests(trx);
  });

  await refreshDemoUploads();
  console.log(`Uploads folder: ${UPLOADS_DIR}`);
  console.log(`Added ${added.length} cars: ${added.join(', ') || 'none'}`);
  console.log(`New pictures for ${refreshed.length} cars: ${refreshed.join(', ') || 'none'}`);
  console.log(`Added ${requests.requests} sell requests and ${requests.appointments} appointments`);
}

try {
  await main();
} finally {
  await db.destroy();
}
