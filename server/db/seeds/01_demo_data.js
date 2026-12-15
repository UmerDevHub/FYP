import bcrypt from 'bcryptjs';
import { LIMITS } from '@v360/shared/constants';

// Development only. Every demo account has this same password. It is written in the README on
// purpose, because it protects nothing real.
export const DEMO_PASSWORD = 'Vehicle360demo';

// The names of the demo logins. The e-mail stays the same, so the login buttons keep working.
export const DEMO_NAMES = {
  'admin@vehicle360.test': 'Usman Tariq',
  'manager1@vehicle360.test': 'Imran Qureshi',
  'staff1@vehicle360.test': 'Bilal Ahmed',
  'manager2@vehicle360.test': 'Farhan Siddiqui',
  'staff2@vehicle360.test': 'Hira Nadeem',
  'manager3@vehicle360.test': 'Kamran Javed',
  'staff3@vehicle360.test': 'Sana Iqbal',
  'customer@vehicle360.test': 'Ayesha Malik',
};

// Does not let the demo data run on a real or a test database
async function checkDatabaseIsForDemo(knex) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The demo seed never runs in production.');
  }

  const result = await knex.raw('SELECT current_database() AS name');
  const databaseName = result.rows[0].name;

  if (databaseName.endsWith('_test')) {
    throw new Error('The demo seed never runs on a test database: the tests make their own data.');
  }
}

export async function seed(knex) {
  await checkDatabaseIsForDemo(knex);

  // Start from empty tables, so the seed can run twice in a row.
  await knex.raw('TRUNCATE branches, users RESTART IDENTITY CASCADE');

  // Three branches. The names are placeholders.
  const branches = await knex('branches')
    .insert([
      {
        name: 'Branch 1',
        city: 'Wah Cantt',
        address: 'Placeholder address 1',
        phone: '03000000001',
      },
      {
        name: 'Branch 2',
        city: 'Rawalpindi',
        address: 'Placeholder address 2',
        phone: '03000000002',
      },
      {
        name: 'Branch 3',
        city: 'Islamabad',
        address: 'Placeholder address 3',
        phone: '03000000003',
      },
    ])
    .returning('id');

  const branch1 = branches[0].id;
  const branch2 = branches[1].id;
  const branch3 = branches[2].id;

  // The demo logins. Email and password are all you need to log in.
  const users = [
    { name: DEMO_NAMES['admin@vehicle360.test'], email: 'admin@vehicle360.test', role: 'admin' },
    {
      name: DEMO_NAMES['manager1@vehicle360.test'],
      email: 'manager1@vehicle360.test',
      role: 'branch_manager',
      branch_id: branch1,
    },
    {
      name: DEMO_NAMES['staff1@vehicle360.test'],
      email: 'staff1@vehicle360.test',
      role: 'sales_staff',
      branch_id: branch1,
    },
    {
      name: DEMO_NAMES['manager2@vehicle360.test'],
      email: 'manager2@vehicle360.test',
      role: 'branch_manager',
      branch_id: branch2,
    },
    {
      name: DEMO_NAMES['staff2@vehicle360.test'],
      email: 'staff2@vehicle360.test',
      role: 'sales_staff',
      branch_id: branch2,
    },
    {
      name: DEMO_NAMES['manager3@vehicle360.test'],
      email: 'manager3@vehicle360.test',
      role: 'branch_manager',
      branch_id: branch3,
    },
    {
      name: DEMO_NAMES['staff3@vehicle360.test'],
      email: 'staff3@vehicle360.test',
      role: 'sales_staff',
      branch_id: branch3,
    },
    {
      name: DEMO_NAMES['customer@vehicle360.test'],
      email: 'customer@vehicle360.test',
      role: 'customer',
      phone: '03001234567',
    },
  ];

  // The password is saved as a hash, never as plain text.
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, LIMITS.BCRYPT_COST);
  for (const user of users) {
    user.password_hash = passwordHash;
  }

  await knex('users').insert(users);
}
