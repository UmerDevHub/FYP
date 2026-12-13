import knex from 'knex';
import pg from 'pg';
import { env } from './env.js';

// Parse PostgreSQL bigint IDs as numbers instead of strings
const BIGINT_TYPE_ID = 20;
pg.types.setTypeParser(BIGINT_TYPE_ID, (value) => {
  return Number(value);
});

function toCamelCase(name) {
  return name.replace(/_([a-z0-9])/g, (_match, letter) => {
    return letter.toUpperCase();
  });
}

function toSnakeCase(name) {
  return name.replace(/[A-Z]/g, (letter) => {
    return `_${letter.toLowerCase()}`;
  });
}

function convertRowToCamelCase(row) {
  if (row === null || typeof row !== 'object' || Array.isArray(row)) {
    return row;
  }

  const converted = {};
  for (const key of Object.keys(row)) {
    const camelKey = toCamelCase(key);
    converted[camelKey] = row[key];
  }
  return converted;
}

let connectionUrl = env.databaseUrl;
if (env.nodeEnv === 'test') {
  connectionUrl = env.testDatabaseUrl;
}

export const db = knex({
  client: 'pg',
  connection: connectionUrl,
  wrapIdentifier: (value, wrapOriginal) => {
    return wrapOriginal(toSnakeCase(value));
  },
  postProcessResponse: (result) => {
    if (Array.isArray(result)) {
      const rows = [];
      for (const row of result) {
        rows.push(convertRowToCamelCase(row));
      }
      return rows;
    } else {
      return convertRowToCamelCase(result);
    }
  },
});
