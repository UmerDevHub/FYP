import { db } from '../../config/db.js';

// SQL only, and only reading: nobody changes the log from the application (NFR-SC-10).
function filterLog(filters) {
  const query = db('activityLogs').leftJoin('users', 'users.id', 'activityLogs.userId');
  if (filters.user) query.whereILike('users.name', `%${filters.user}%`);
  if (filters.action) query.where('activityLogs.action', filters.action);
  if (filters.entityType) query.where('activityLogs.entityType', filters.entityType);
  // The chosen days are days in Pakistan (A-04). The last day counts until its end.
  if (filters.from) {
    query.whereRaw("activity_logs.created_at >= (?::date)::timestamp AT TIME ZONE 'Asia/Karachi'", [
      filters.from,
    ]);
  }
  if (filters.to) {
    query.whereRaw(
      "activity_logs.created_at < (?::date + 1)::timestamp AT TIME ZONE 'Asia/Karachi'",
      [filters.to],
    );
  }
  return query;
}

export async function countLog(filters) {
  const row = await filterLog(filters).count('activityLogs.id as total').first();
  return row.total;
}

export function findLog(filters) {
  return filterLog(filters)
    .select([
      'activityLogs.id',
      'activityLogs.action',
      'activityLogs.entityType',
      'activityLogs.entityId',
      'activityLogs.oldValue',
      'activityLogs.newValue',
      'activityLogs.createdAt',
      'users.name as userName',
    ])
    .orderBy('activityLogs.id', 'desc')
    .limit(filters.limit)
    .offset((filters.page - 1) * filters.limit);
}

// The words for the two filters: only actions and records that really happened.
export async function findLogWords() {
  const actions = await db('activityLogs').distinct('action').orderBy('action');
  const entityTypes = await db('activityLogs').distinct('entityType').orderBy('entityType');
  return {
    actions: actions.map((row) => row.action),
    entityTypes: entityTypes.map((row) => row.entityType),
  };
}
