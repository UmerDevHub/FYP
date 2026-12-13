import { ROLE } from '@v360/shared/constants';
import { activityListSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { db } from '../../config/db.js';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';

export const activityRouter = Router();
activityRouter.use(authenticate, requireRole(ROLE.ADMIN));

function buildActivityQuery(filters) {
  const query = db('activityLogs').leftJoin('users', 'users.id', 'activityLogs.userId');

  if (filters.user) {
    query.whereILike('users.name', `%${filters.user}%`);
  }

  if (filters.action) {
    query.where('activityLogs.action', filters.action);
  }

  if (filters.entityType) {
    query.where('activityLogs.entityType', filters.entityType);
  }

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

activityRouter.get('/', validate(activityListSchema, 'query'), async (req, res) => {
  const filters = req.valid.query;
  const countRow = await buildActivityQuery(filters).count('activityLogs.id as total').first();
  const total = countRow.total;

  const entries = await buildActivityQuery(filters)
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

  const totalPages = Math.ceil(total / filters.limit);

  res.json({
    data: entries,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total: total,
      totalPages: totalPages,
    },
  });
});

activityRouter.get('/words', async (req, res) => {
  const actionRows = await db('activityLogs').distinct('action').orderBy('action');
  const entityTypeRows = await db('activityLogs').distinct('entityType').orderBy('entityType');

  const actions = [];
  for (const row of actionRows) {
    actions.push(row.action);
  }

  const entityTypes = [];
  for (const row of entityTypeRows) {
    entityTypes.push(row.entityType);
  }

  res.json({
    data: {
      actions: actions,
      entityTypes: entityTypes,
    },
  });
});
